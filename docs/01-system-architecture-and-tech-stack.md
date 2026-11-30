# 01. Kiến trúc Hệ thống Tổng thể & Đặc tả Tech Stack — HAMI

> **Phạm vi & Nguồn căn cứ**: Tài liệu đặc tả kiến trúc mục tiêu (R2) cho dự án **HAMI** — Trợ lý AI tiêu dùng cho gia đình Việt. Toàn bộ thành phần, màn hình, luồng nghiệp vụ và ràng buộc bảo mật được đối chiếu trực tiếp từ:
> 1. `c:\Project\HAMI\Tài liệu mô tả dự án  (1).pdf` (4 trang: Bảng màu & `Xe của gia đình`, `Dữ liệu HAMI đã học`, `Dự báo tháng tới`, `HAMI nhận thấy một thay đổi`).
> 2. 33 màn hình thiết kế mẫu trong 4 thư mục Sprint (`assets/mascot/01 – Sprint 1 – Gia đình & Trang chủ` đến `04 – Sprint 4 – Tài chính & Mục tiêu`).
> 3. Mã nguồn ứng dụng hiện tại tại `c:\Project\HAMI`: cấu hình gốc (`package.json`, `app.json`, `tsconfig.json`), **59 tệp `.tsx` trong `app/`** và **28 tệp `.ts/.tsx` trong `src/`**.

---

## 1. Kiến trúc Hệ thống Tổng thể (System Architecture)

### 1.1. Mô hình triển khai & Topology đầu-cuối

Hiện tại, mã nguồn `c:\Project\HAMI` là một ứng dụng di động prototype chạy thuần client-side trên `Expo ~58.0.26` và `React Native 0.88.1`, sử dụng 7 React Context (`app/_layout.tsx:15-49`) để lưu trữ dữ liệu giả lập (mock data) trong RAM và chưa có lớp mạng, xác thực hay lưu trữ bền vững.

Để vận hành thực tế cho các hộ gia đình Việt Nam, kiến trúc hệ thống mục tiêu của HAMI áp dụng mô hình:

**Mobile Client (Expo / React Native) $\rightarrow$ API Gateway / BFF $\rightarrow$ Backend Modular Monolith (9 Bounded Modules) $\rightarrow$ Data & Async Worker Tier (PostgreSQL 16 + Redis 7 / BullMQ 5 + Object Storage 2 vùng) $\rightarrow$ AI Gateway & External Cloud Services (OAuth2/OTP, FCM/APNs, Apple/Google IAP).**

#### Lý do chọn Backend Modular Monolith thay vì Microservices
1. **Tương tác ACID xuyên miền dày đặc trong cùng `household_id`**:
   - Quét hóa đơn ở **Kho nhà** (`Sprint 2/03-04`) vừa tạo bản ghi tồn kho vừa tùy chọn sinh giao dịch chi tiêu ở **Tài chính** (`Sprint 4/02`).
   - Ghi nhận đổ xăng ở **Xe của gia đình** (`PDF p.1`, `src/context/AssetContext.tsx:59`) vừa cập nhật Odo/timeline xe vừa phát sinh giao dịch tài chính.
   - Phê duyệt kế hoạch ở **Hỏi HAMI** (`Sprint 3/09`, `app/ask-hami/action-approval.tsx`) vừa tạo mục tiêu chung ở **Mục tiêu chung** vừa tạo lịch nhắc ở **Thông báo**.
   - Kiểm soát quyền truy cập ở mọi phân hệ phụ thuộc trực tiếp vào 3 vai trò và 3 công tắc quyền riêng tư (`PDF p.2`) do **Gia đình & Phân quyền** quản lý.
2. **Đảm bảo tính nhất quán dữ liệu tuyệt đối và giảm độ phức tạp vận hành**: Thực thi giao dịch ACID trên một PostgreSQL instance duy nhất, tránh hoàn toàn giao dịch phân tán (Saga / 2PC), giảm độ trễ gọi chéo mạng nội bộ, đồng thời vẫn giữ ranh giới 9 domain module tách biệt qua Ports/Events để sẵn sàng tách service độc lập (ví dụ AI Gateway hoặc Notification Worker) khi quy mô tăng.

```mermaid
flowchart TB
    subgraph ClientTier["Client Tier - Thiet bi nguoi dung"]
        Mobile["HAMI Mobile App<br/>Expo SDK 58 / React Native 0.88.1<br/>Expo Router + TanStack Query + Zustand + SecureStore"]
        NativeCap["Native Hardware & Store SDK<br/>Camera OCR/Barcode, Audio STT, Push, StoreKit 2 / Play Billing"]
        Mobile <--> NativeCap
    end

    subgraph EdgeTier["Edge & API Gateway / BFF"]
        Gateway["API Gateway / Reverse Proxy<br/>TLS 1.3, Rate Limiting, WAF, CORS, Request ID"]
    end

    subgraph CoreTier["Backend Modular Monolith - NestJS / TypeScript - /api/v1"]
        GuardPipe["5-Stage Cross-Cutting Guard Pipeline<br/>Auth -> HouseholdMembership -> Role -> PrivacyPolicy -> SubscriptionEntitlement"]
        Mod1["1. auth-onboarding"]
        Mod2["2. home-anomaly"]
        Mod3["3. family-privacy"]
        Mod4["4. inventory"]
        Mod5["5. assets-vehicle"]
        Mod6["6. ask-hami"]
        Mod7["7. finance-forecast"]
        Mod8["8. goals-impact"]
        Mod9["9. notifications-billing"]
        GuardPipe --> Mod1
        GuardPipe --> Mod2
        GuardPipe --> Mod3
        GuardPipe --> Mod4
        GuardPipe --> Mod5
        GuardPipe --> Mod6
        GuardPipe --> Mod7
        GuardPipe --> Mod8
        GuardPipe --> Mod9
    end

    subgraph DataAsyncTier["Data & Async Processing Tier - Private VPC"]
        PG["PostgreSQL 16<br/>Multi-tenant household_id, UUID PK, BIGINT VND, TIMESTAMPTZ, JSONB"]
        Redis["Redis 7<br/>Session/Token Blacklist, Role Cache, Rate Limit, Quota Counters"]
        BullMQ["BullMQ 5 Workers<br/>OCR + Hard Purge, AI Async Jobs, Cron Reminders, ZIP Export"]
        S3Ephemeral["Object Storage - Vung 1 Ephemeral<br/>ephemeral-ocr/ - Hard Delete ngay sau OCR + Lifecycle 1h"]
        S3Durable["Object Storage - Vung 2 Durable<br/>durable-assets/ - Anh tai san, Bao hanh, ZIP Export - AES-256"]
    end

    subgraph AIGatewayTier["AI Gateway & Intelligence Layer"]
        AIGW["AI Gateway Service<br/>PII Stripper, household_id Scoper, Zero-Retention Policy"]
        OCR["Receipt OCR & Vision Engine"]
        Barcode["Barcode Lookup Engine"]
        STT["Vietnamese STT Engine"]
        LLM["LLM Reasoning, Forecast & Anomaly"]
        AIGW --> OCR
        AIGW --> Barcode
        AIGW --> STT
        AIGW --> LLM
    end

    subgraph ExternalTier["External Cloud & 3rd-Party Services"]
        IdP["OAuth2 Google/Apple & SMS/ZNS/Email OTP"]
        Push["FCM Android & APNs iOS Push"]
        IAP["Apple App Store Server API v2 & Google Play Developer API v3"]
    end

    Mobile -->|"HTTPS REST /api/v1 + Bearer JWT + X-Household-Id"| Gateway
    Mobile -.->|"Presigned PUT anh hoa don TTL 5m"| S3Ephemeral
    Mobile -.->|"Presigned PUT/GET anh tai san & ZIP export"| S3Durable
    Gateway --> GuardPipe
    CoreTier --> PG
    CoreTier --> Redis
    CoreTier --> BullMQ
    BullMQ --> PG
    BullMQ --> S3Ephemeral
    BullMQ --> S3Durable
    CoreTier --> AIGW
    BullMQ --> AIGW
    Mod1 --> IdP
    BullMQ --> Push
    Mod9 --> IAP
    Push -.->|"Remote Push Notifications"| NativeCap
```

---

### 1.2. Ranh giới tin cậy (Trust Boundaries), Cô lập đa hộ gia đình & Cam kết bảo mật

Mọi luồng dữ liệu trong HAMI phải đi qua **5 ranh giới tin cậy (Trust Boundaries)** bắt buộc, gắn trực tiếp với các cam kết hiển thị trên UI và văn bản pháp lý:

| Ranh giới tin cậy | Giao thức & Cơ chế kiểm soát | Căn cứ nguồn & Cam kết bảo mật HAMI |
|---|---|---|
| **TB1: Mobile Client $\leftrightarrow$ API Gateway** | Bắt buộc HTTPS/TLS 1.3; Access Token JWT ngắn hạn (15 phút) + Refresh Token rotation lưu trong `expo-secure-store` (Keychain/Keystore); Header `X-Household-Id` (`UUID`) hoặc path `/households/:householdId`; Rate limiting theo IP, `user_id` và endpoint. | `"Chỉ thành viên được cấp quyền mới xem được dữ liệu."` (`Sprint 1/03`, `app/(onboarding)/create-or-join.tsx:140`). Mọi request thiếu hoặc sai membership đều bị chặn tại Guard tầng 2. |
| **TB2: Backend Core $\leftrightarrow$ PostgreSQL 16 & Redis 7** | Triển khai trong Private VPC subnet không mở public IP; kết nối TLS nội bộ; truy vấn tham số hóa qua Prisma ORM (chống SQL injection); mọi bảng nghiệp vụ đều mang cột `household_id UUID NOT NULL` và chỉ mục kết hợp `(household_id, created_at)`; toàn bộ tiền tệ lưu kiểu `BIGINT` VND (số nguyên $\ge 0$); dữ liệu nghỉ mã hóa AES-256. | `"Mỗi gia đình dùng chung một không gian dữ liệu riêng."` (`Sprint 1/03`, `create-or-join.tsx`); `"Mã hóa chuẩn cao cấp AES-256"` (`app/legal/privacy.tsx:36`). |
| **TB3: Mobile / Worker $\leftrightarrow$ Object Storage (Tách biệt 2 vùng)** | **Vùng 1 (`ephemeral-ocr/`)**: Mobile upload ảnh hóa đơn qua Presigned PUT URL (TTL 5 phút). BullMQ OCR Worker tải ảnh vào RAM để bóc tách JSON, **gọi lệnh xóa cứng (hard delete) object ngay lập tức** sau khi hoàn tất (kể cả khi OCR lỗi) và cài S3 Lifecycle rule xóa dự phòng sau 1 giờ.<br/>**Vùng 2 (`durable-assets/`)**: Chỉ lưu ảnh thiết bị/tài sản (`assets/add`), tài liệu bảo hành (`assets/detail`), ảnh đại diện hộ và tệp ZIP xuất dữ liệu cá nhân (`PDF p.2`, TTL tự xóa sau 24 giờ), mã hóa SSE-AES256/KMS. | **Giải quyết xung đột nội bộ giữa `Sprint 2/03` và `app/legal/privacy.tsx:57`**: Màn quét hóa đơn (`app/inventory/receipt-scanner.tsx:210`) cam kết `"Ảnh sẽ được xóa sau khi xử lý."`, trong khi `app/legal/privacy.tsx:57` ghi `"sau đó được lưu trữ an toàn chỉ cho gia đình bạn xem."`. **Quyết định chuẩn hóa kiến trúc**: Tuân theo cam kết nghiêm ngặt hơn tại `Sprint 2/03` — **ảnh chụp hóa đơn gốc luôn bị xóa cứng ngay sau OCR**, hệ thống chỉ lưu dữ liệu văn bản/line-items có cấu trúc sau khi người dùng xác nhận; riêng ảnh thiết bị/tài sản cố định mới lưu dài hạn tại `durable-assets/`. Copy tại `app/legal/privacy.tsx:57` phải được cập nhật đồng bộ. |
| **TB4: Backend / Worker $\leftrightarrow$ AI Gateway & External AI** | Middleware **PII Stripper** loại bỏ họ tên thật đầy đủ, SĐT, email, số tài khoản trước khi gửi prompt; **Household Context Scoper** chỉ nạp dữ liệu thuộc duy nhất `household_id` hiện tại; ký Enterprise DPA **Zero Data Retention / No Model Training** với nhà cung cấp AI; **Deterministic Arithmetic Rule**: mọi phép tính số dư, dự báo, ngưỡng cảnh báo, tỷ lệ % và khoảng cách km (`Odo`) được tính bằng code Backend (TypeScript `bigint`/`number`), LLM chỉ nhận số đã tính để sinh giải thích ngôn ngữ tự nhiên. | - `"HAMI chỉ dùng dữ liệu gia đình bạn cho câu trả lời này"` (`Sprint 3/01`).<br/>- `"HAMI chỉ lưu sau khi bạn xác nhận"` (`Sprint 2/02`).<br/>- `"HAMI sẽ không tự ghi nhớ nếu bạn chưa đồng ý"` (`Sprint 3/07`).<br/>- `"HAMI không tự mua hoặc thanh toán"` (`Sprint 3/05`, `Sprint 3/09`).<br/>- `"Đây là mô phỏng, không tự thay đổi ngân sách"` (`Sprint 4/07`). |
| **TB5: Backend $\leftrightarrow$ IdP / Push / IAP** | OAuth2 PKCE + server-side token verification (Google Sign-In / Sign in with Apple); SMS/ZNS & Email OTP có TTL 5 phút, giới hạn tối đa 5 lần nhập sai; IAP verify biên lai server-to-server qua App Store Server API v2 & Google Play Developer API v3 (kèm webhook gia hạn/hủy/hoàn tiền); Push notification payload không chứa số tiền chi tiết khi người dùng bật ẩn chi tiết. | `"Toàn bộ thanh toán do Apple/Google xử lý. HAMI tuyệt đối không lưu trữ thông tin thẻ tín dụng hay tài khoản ngân hàng của bạn."` (`app/legal/privacy.tsx:42`, `app/legal/terms.tsx:37`). |

---

### 1.3. Cơ chế Cô lập Đa hộ gia đình (Multi-Tenant `household_id` Isolation) & Tính toán Deterministic

1. **Cô lập tuyệt đối theo `household_id` & Cơ chế Gắn kết Gói cước 2 lớp**:
   - Mọi thực thể nghiệp vụ (ngoại trừ `users`, `auth_sessions`, `legal_documents`, `barcode_catalog`, và `user_subscriptions` cấp tài khoản) đều có `household_id UUID NOT NULL` trỏ khóa ngoại tới `households(id)`.
   - **Kiến trúc Gắn kết Gói cước 2 lớp (Account Billing vs. Household Entitlement Binding)**:
     - **`user_subscriptions` (cấp tài khoản, không có `household_id`)**: Lưu giao dịch/trạng thái IAP (`apple` / `google`) của chủ tài khoản (`user_id`), quyết định hạn mức `max_households` (`free`: 1, `pro`: 3, `family`: không giới hạn) mà user đó được phép tạo/sở hữu với vai trò `primary_owner` và cấp Plan Entitlement đi kèm tài khoản đó.
     - **Liên kết tới hộ gia đình (`households.primary_owner_user_id`)**: Mỗi `household` cho phép có đồng `owner` phụ trách quản trị nghiệp vụ, nhưng **chỉ có đúng 1 `primary_owner_user_id` (billing owner)** chịu trách nhiệm gói cước cho hộ đó. Toàn bộ 5 hạn mức cấp hộ (`max_members`, `receipt_scans_per_month`, `ai_forecast_enabled`, `purchase_advice_per_month`, `max_shared_goals`) được thực thi độc lập theo từng `household_id` dựa trên gói cước hiệu lực của `primary_owner_user_id` của hộ đó (tức 1 user gói `pro` làm `primary_owner` của 3 hộ thì cả 3 hộ đều hưởng quota `pro` độc lập theo tháng/hộ; khi chuyển giao `primary_owner` hoặc hạ cấp vượt trần `max_households`, hộ kế thừa gói mới và áp dụng quy tắc chuyển trạng thái `read_only_plan_limit` / `suspended_plan_limit` theo `docs/02-rbac-permission-matrix.md`).
   - Mọi truy vấn tầng Repository bắt buộc nhận `householdId` từ `HouseholdContext` đã được `HouseholdMembershipGuard` xác thực (từ header `X-Household-Id` hoặc path `/households/:householdId`), tuyệt đối không đọc `household_id` từ request body chưa kiểm chứng.
   - Có thể kích hoạt thêm PostgreSQL Row-Level Security (RLS) làm lớp phòng thủ thứ hai (`defense-in-depth`) trên các bảng chứa dữ liệu tài chính và AI memory.
2. **Tính toán Deterministic tại Backend (Zero AI Math Hallucination)**:
   - LLM không bao giờ tự cộng trừ số tiền hay tính phần trăm ngân sách.
   - Mọi công thức nghiệp vụ được thực thi xác định bằng code Domain Service trên `BIGINT` VND:
     - **Số dư thực tế & Khả dụng (`Sprint 4/01`, `FinanceContext.tsx:50-52`)**: `remaining_actual = total_income - total_expense`; `usable_amount = max(0, remaining_actual - essential_remaining)`.
     - **Dự báo tháng tới (`PDF p.3`)**: Cộng tổng các `committed_items` (`Khoản chắc chắn`) + trung bình có trọng số/mẫu lịch sử của `predicted_items` (`Khoản dự báo`) + tác động `special_events` trong tháng mục tiêu.
     - **Khoảng cách bảo dưỡng xe (`PDF p.1`, `AssetContext.tsx:79`)**: `remaining_km = max(0, next_service_km - odo_km)`.
     - **Phát hiện mua lặp bất thường (`PDF p.4`)**: So sánh số lần mua cùng `normalized_item_name` / `category` trong cửa sổ thời gian (ví dụ 7–14 ngày) so với tần suất trung vị lịch sử của chính `household_id`.

---

## 2. Clean Architecture cho Mobile App (Ánh xạ toàn bộ Mã nguồn hiện tại)

### 2.1. Cấu trúc phân tầng Clean Architecture mục tiêu (`app/` + `src/`)

Mã nguồn prototype hiện tại đặt lẫn logic tính toán, mảng mock data và điều hướng trực tiếp trong `app/**/*.tsx` và 7 Context (`src/context/*.tsx`). Để triển khai production mà **không phải viết lại 48 màn hình UI đã hoàn thiện**, kiến trúc Mobile được tổ chức thành **4 tầng phụ thuộc một chiều (`Presentation -> Domain <- Data`, mọi tầng dùng `Core`)**:

1. **Presentation Layer (`app/` + `src/components/` + `src/presentation/`)**:
   - **Expo Router Screens (`app/`)**: Chỉ quản lý điều hướng, layout, binding UI, validate form đầu vào sơ bộ (`zod`), và gọi React Query hooks (`useQuery` / `useMutation`) hoặc Zustand UI Store. Loại bỏ toàn bộ phép tính tài chính và mảng mock khỏi component.
   - **Shared UI & Mascot (`src/components/`)**: Giữ nguyên bộ component thiết kế chuẩn (`HamiButton`, `HamiCard`, `HamiHeader`, `HamiInput`, `HamiBadge`, `HamiLogo`, `HamiAiOrb`, `MascotRegistry`, `CustomTabBar`).
   - **Thin Client State (Zustand)**: Chỉ giữ trạng thái phiên (`activeHouseholdId`, `currentUser`) và trạng thái giao diện tạm thời (bản nháp đang quét, bộ lọc tab đang chọn, bước onboarding dở dang).
2. **Domain Layer (`src/domain/`)**:
   - **Entities & Value Objects**: TypeScript interfaces thuần tách từ `src/data/*.ts` (`Household`, `HouseholdMember`, `InventoryItem`, `AssetItem`, `VehicleRecord`, `Transaction`, `SharedGoal`, `SpecialEvent`, `AdviceSession`, `LearnedMemory`, `AnomalyAlert`, `NotificationItem`, `SubscriptionState`).
   - **Client UseCases & Policies**: Các hàm thuần không phụ thuộc UI hay thư viện mạng — kiểm tra quyền hiển thị UI (`canAccessFeature(role, privacyToggles, plan)`), format tiền VND (`formatVndCompact`), tính tổng tạm các món đang chọn trên màn hình `receipt-review`.
   - **Repository Ports (Interfaces)**: Hợp đồng trừu tượng (`IAuthRepository`, `IHouseholdRepository`, `IInventoryRepository`, `IAssetRepository`, `IAskHamiRepository`, `IFinanceRepository`, `IGoalRepository`, `INotificationRepository`, `ISubscriptionRepository`).
3. **Data Layer (`src/data/`)**:
   - **DTOs & Mappers**: Ánh xạ JSON chuẩn API `/api/v1` (tiền tệ `number`/`string` từ `BIGINT` VND, timestamp ISO-8601 UTC) sang Domain Entities.
   - **Remote Data Sources**: Triển khai Repository Ports thông qua `axios` và tích hợp khóa cache `@tanstack/react-query` theo `['household', householdId, module, resourceId]`.
   - **Local Data Sources**: Cache dữ liệu đọc nhanh ngoại tuyến (`react-native-mmkv` hoặc `@react-native-async-storage/async-storage`) và lưu token nhạy cảm qua `expo-secure-store`.
   - **Mock Data Archive (`src/data/mocks/`)**: Chuyển 6 tệp mock hiện tại vào `src/data/mocks/` chỉ phục vụ unit test, Storybook hoặc chế độ demo offline.
4. **Core Layer (`src/core/` + `src/theme/`)**:
   - **Design Tokens (`src/theme/tokens.ts`, `src/theme/index.ts`)**: Nguồn chân lý duy nhất cho màu sắc, typography, spacing, radius, shadows.
   - **Network Client (`src/core/http/`)**: Instance `axios` với Request Interceptor (đính kèm `Authorization: Bearer` và `X-Household-Id`) và Response Interceptor (tự động xoay vòng Refresh Token có mutex queue khi gặp `401`, chuẩn hóa `ApiError` cho `403`/`402`/`409`).
   - **Native Capability Adapters (`src/core/native/`)**: Lớp bọc an toàn cho `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-audio`, `expo-clipboard`, `expo-notifications`, `react-native-iap`, `expo-secure-store`.

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer - app/ & src/components/"]
        Screens["Expo Router Screens - app/<br/>59 tep hien co + man hinh Auth, Join, LearnedData, Anomaly"]
        UI["Shared Components - src/components/<br/>13 tep: Common, AI Orb, MascotRegistry, CustomTabBar"]
        StateHooks["TanStack React Query Hooks & Zustand UI Store"]
        Screens --> UI
        Screens --> StateHooks
    end

    subgraph Domain["Domain Layer - src/domain/"]
        Entities["Domain Entities & Enums<br/>Household, Inventory, Asset, Vehicle, Finance, Goal, Advice, Memory"]
        Policies["Client Policies & Formatters<br/>UI RBAC Policy, Quota Gate, VND Formatter"]
        Ports["Repository Interfaces - Ports"]
        StateHooks --> Policies
        StateHooks --> Ports
        Policies --> Entities
        Ports --> Entities
    end

    subgraph Data["Data Layer - src/data/"]
        RepoImpl["Repository Implementations & DTO Mappers"]
        RemoteDS["Remote REST Data Sources"]
        LocalDS["Local Cache & Secure Token Adapter<br/>MMKV / AsyncStorage + SecureStore"]
        RepoImpl -.->|"implements"| Ports
        RepoImpl --> RemoteDS
        RepoImpl --> LocalDS
    end

    subgraph Core["Core Layer - src/core/ & src/theme/"]
        Axios["Axios HTTP Client<br/>JWT Interceptor, Refresh Mutex, X-Household-Id"]
        NativeBridge["Native Adapters<br/>Camera, Picker, Audio STT, Clipboard, Push, IAP"]
        Theme["Design System - src/theme/tokens.ts<br/>Colors, Typography, Spacing, Radius, Shadows"]
        RemoteDS --> Axios
        Screens --> Theme
        UI --> Theme
        Screens --> NativeBridge
    end
```

---

### 2.2. Ánh xạ toàn bộ 59 tệp trong `app/` và 28 tệp trong `src/`

> **Đối chiếu kiểm kê chính xác cây tệp `app/` (xác minh trực tiếp trên đĩa)**:
> Toàn bộ thư mục `c:\Project\HAMI\app/` gồm đúng **59 tệp `.tsx`**:
> - **10 tệp `_layout.tsx`** (`app/_layout.tsx` + 9 layout thư mục con).
> - **1 tệp `app/index.tsx`** (redirect ngay vào `/(onboarding)/splash`).
> - **48 màn hình (screen routes)**: `(onboarding)` 5 + `(tabs)` 5 + `inventory` 7 + `ask-hami` 8 + `finance` 9 + `assets` 6 + `notifications` 2 + `legal` 2 + `subscription` 4 = **48**.
> *(Hiệu chỉnh ghi nhận từ `survey_2/handoff.md` và `PROJECT.md:9`: báo cáo khảo sát sơ bộ trước đó cộng nhầm 1 tệp `_layout.tsx` sang nhóm route nên ghi `9 _layout.tsx + 49 routes`; kiểm đếm trực tiếp từng tệp xác nhận chính xác là **10 `_layout.tsx` + 1 `index.tsx` + 48 screen routes = 59 tệp `.tsx`**).*

#### A. Bảng ánh xạ toàn bộ 59 tệp trong `app/` $\rightarrow$ Presentation Layer

| Nhóm Route (`app/`) | Số tệp | Liệt kê đầy đủ 100% tên tệp trên đĩa | Vai trò trong Clean Architecture & Điều chỉnh sang Production |
|---|---|---|---|
| **Root (`app/`)** | **2** | `_layout.tsx`, `index.tsx` | **App Shell & Bootstrap**: Thay 7 Context Providers trong `app/_layout.tsx:16-48` bằng `QueryClientProvider` + `AuthProvider` + `HouseholdScopeProvider` + `AuthGate` điều hướng dựa trên session trong `SecureStore`. `index.tsx` kiểm tra token trước khi vào `/(onboarding)/splash` hoặc `/(tabs)`. |
| **`app/(onboarding)/`** | **6** | `_layout.tsx`, `splash.tsx`, `welcome.tsx`, `create-or-join.tsx`, `household-profile.tsx`, `invite-roles.tsx` | **Onboarding Presentation**: Gắn `AuthRepository` & `HouseholdRepository`. Sửa `"Tôi đã có tài khoản"` (`welcome.tsx:104`) điều hướng sang màn Auth mới; sửa nhánh `'join'` (`create-or-join.tsx:150`) sang màn nhập mã mời mới; thống nhất bước `Bước 3/4` ở `invite-roles.tsx:140` (thêm màn hoàn tất `Bước 4/4` hoặc chỉnh thành `3/3`). |
| **`app/(tabs)/`** | **6** | `_layout.tsx`, `index.tsx`, `inventory.tsx`, `ask-hami.tsx`, `finance.tsx`, `family.tsx` | **5 Main Tabs Presentation**: Gỡ toàn bộ mock static (`todayTasks`, `monthlySpendingSummary` trong `index.tsx`; 3 danh mục cứng trong `finance.tsx`); kết nối React Query; bổ sung lối vào tới `/assets`, `/subscription/upgrade`, `/legal/*`, và màn `Dữ liệu HAMI đã học` (`PDF p.2`). |
| **`app/inventory/`** | **8** | `_layout.tsx`, `add-methods.tsx`, `receipt-scanner.tsx`, `receipt-review.tsx`, `barcode-scanner.tsx`, `image-recognition.tsx`, `voice-input.tsx`, `manual-entry.tsx` | **Inventory & 5 Inputs Presentation**: Kết nối `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-audio`; upload ảnh hóa đơn qua Presigned PUT vào `ephemeral-ocr/`, polling/nhận kết quả OCR từ `InventoryRepository`, giữ đầy đủ `brand`, `condition`, `notes` khi xác nhận lưu. |
| **`app/ask-hami/`** | **9** | `_layout.tsx`, `voice-listening.tsx`, `text-chat.tsx`, `purchase-advice-input.tsx`, `ai-analyzing.tsx`, `advice-result.tsx`, `clarification.tsx`, `evidence-confidence.tsx`, `action-approval.tsx` | **Ask HAMI AI Presentation**: Kết nối `expo-audio` STT & `AskHamiRepository`; bind đúng giá trị nhập từ `TextInput` & dropdown ở `purchase-advice-input.tsx`; kết nối atomic mutation `approveActionPlan` ở `action-approval.tsx` để tạo thật `SharedGoal` + `Reminder`. |
| **`app/finance/`** | **10** | `_layout.tsx`, `transactions.tsx`, `spending-categories.tsx`, `next-month-forecast.tsx`, `overspending-alert.tsx`, `special-event.tsx`, `savings-scenarios.tsx`, `shared-goals.tsx`, `goal-detail.tsx`, `advice-impact.tsx` | **Finance & Goals Presentation**: Kết nối `FinanceRepository` & `GoalRepository`; chuyển `goal-detail.tsx` sang nhận route param `[goalId]`; sửa `transactions.tsx` để hiển thị đủ nhóm `'Trước đó'`; kết nối API thật cho biểu đồ Tháng/Quý, Dự báo (`PDF p.3`), Sự kiện, What-If & Hiệu quả lời khuyên. |
| **`app/assets/`** | **7** | `_layout.tsx`, `index.tsx`, `add.tsx`, `detail.tsx`, `vehicle.tsx`, `maintenance.tsx`, `repair-or-replace.tsx` | **Assets & Vehicle Presentation**: Mở lối vào từ tab `Kho nhà` (`inventory.tsx`); chuyển `detail.tsx` sang nhận `[assetId]`; đồng bộ thống kê `totalAssetsCount` & `totalValue` từ Backend; gắn AI `repair-or-replace` thật; tùy chọn đồng bộ `logFuel` sang module `finance-forecast`. |
| **`app/notifications/`** | **3** | `_layout.tsx`, `index.tsx`, `settings.tsx` | **Notifications Presentation**: Kết nối `NotificationRepository` & `expo-notifications` để đồng bộ push token và 6 cài đặt (`overspendingAlert`, `sharedGoalUpdate`, `foodExpiryReminder`, `deviceMaintenance`, `aiInsights`, `quietHours`). |
| **`app/legal/`** | **3** | `_layout.tsx`, `terms.tsx`, `privacy.tsx` | **Legal Presentation**: Gắn liên kết từ tab `Gia đình` (`family.tsx`) và `subscription/checkout.tsx`. Cập nhật nội dung `privacy.tsx:57` (xóa ảnh hóa đơn sau OCR) & `privacy.tsx:61` / `terms.tsx:27` (ánh xạ rõ 3 vai trò chuẩn). |
| **`app/subscription/`** | **5** | `_layout.tsx`, `upgrade.tsx`, `checkout.tsx`, `success.tsx`, `manage.tsx` | **Subscription Presentation**: Gắn liên kết từ tab `Gia đình` và các điểm paywall; truyền route param `plan` (`pro` hoặc `family`) từ `upgrade.tsx` sang `checkout.tsx` và `success.tsx`; tích hợp `react-native-iap` xác thực biên lai server-side. |
| **Màn hình cần bổ sung mới** | **+4** | `app/auth/login.tsx`, `app/(onboarding)/join-family.tsx`, `app/family/learned-data.tsx` (`PDF p.2`), `app/home/anomaly-check.tsx` (`PDF p.4`) | **Lấp đầy các luồng thiếu từ nguồn**: Đăng nhập OAuth2/OTP từ `"Tôi đã có tài khoản"`; nhập mã mời `HAMI26` từ `"Tham gia gia đình"`; màn `Dữ liệu HAMI đã học` + 3 công tắc quyền truy cập (`PDF p.2`); màn `HAMI nhận thấy một thay đổi` (`PDF p.4`). |
| **Tổng hiện hữu (`app/`)** | **59** | **10 `_layout.tsx` + 1 `index.tsx` + 48 screen routes** | **100% ánh xạ vào Presentation Layer**. |

#### B. Bảng ánh xạ toàn bộ 28 tệp trong `src/` $\rightarrow$ Presentation / Domain / Data / Core

| Thư mục (`src/`) | Số tệp | Liệt kê đầy đủ 100% tên tệp trên đĩa | Tầng đích & Hướng tái cấu trúc chi tiết |
|---|---|---|---|
| **`src/theme/`** | **2** | `index.ts`, `tokens.ts` | **Core Layer (`src/theme/`)**: Giữ nguyên làm nguồn Design Tokens duy nhất toàn ứng dụng (xem chuẩn hóa ở Mục 2.4). |
| **`src/components/ai/`** | **2** | `index.ts`, `HamiAiOrb.tsx` | **Presentation Layer**: Giữ nguyên animation quả cầu AI Reanimated 4 cho `ask-hami.tsx`, `voice-listening.tsx`, `ai-analyzing.tsx`, `purchase-advice-input.tsx`. |
| **`src/components/common/`** | **7** | `index.ts`, `HamiBadge.tsx`, `HamiButton.tsx`, `HamiCard.tsx`, `HamiHeader.tsx`, `HamiInput.tsx`, `HamiLogo.tsx` | **Presentation Layer**: Tái sử dụng 100%; `HamiHeader.tsx` (`src/components/common/HamiHeader.tsx:62-68`) đã hỗ trợ mặc định `router.push('/notifications')` khi bấm chuông, nhưng cần bổ sung nút Hồ sơ/Gia đình (tới `/(tabs)/family`, khớp `PDF p.1, 3, 4` và `finance.tsx`) và áp dụng `HamiHeader` (hoặc gắn handler điều hướng `/notifications`) cho 5 màn hình hiện đang dùng `<Bell>` stub (`image-recognition.tsx:89`, `voice-input.tsx:205`, `purchase-advice-input.tsx:63`, `transactions.tsx:114`, `spending-categories.tsx:43`). |
| **`src/components/mascot/`** | **2** | `index.ts`, `MascotRegistry.tsx` | **Presentation Layer**: Giữ nguyên hệ thống ánh xạ 75 ảnh linh vật HAMI trong `assets/mascot/`. |
| **`src/components/navigation/`** | **2** | `index.ts`, `CustomTabBar.tsx` | **Presentation Layer**: Giữ nguyên thanh điều hướng 5 tab (`Trang chủ`, `Kho nhà`, `Hỏi HAMI` ở giữa, `Tài chính`, `Gia đình`). |
| **`src/context/`** | **7** | `HouseholdContext.tsx`, `InventoryContext.tsx`, `AskHamiContext.tsx`, `FinanceContext.tsx`, `AssetContext.tsx`, `NotificationContext.tsx`, `SubscriptionContext.tsx` | **Tách bỏ sang Data + Domain + Zustand**:<br/>- Trạng thái dữ liệu server chuyển sang **TanStack Query hooks** (`src/presentation/hooks/queries/`).<br/>- Logic tính toán & kiểm tra RBAC/Quota chuyển sang **Domain Layer** (`src/domain/policies/`).<br/>- Trạng thái phiên/UI cục bộ (`activeHouseholdId`, `currentUser`, `selectedScenario`) chuyển sang **Zustand Store** (`src/presentation/stores/`). |
| **`src/data/`** | **6** | `household.ts`, `inventory.ts`, `askHami.ts`, `finance.ts`, `assets.ts`, `notifications.ts` | **Tách đôi Domain vs Data**:<br/>- Toàn bộ TypeScript interfaces & types chuyển sang `src/domain/entities/`.<br/>- Các mảng dữ liệu tĩnh (`initialInventoryItems`, `initialTransactions`, `initialAssets`, `initialGoals`, `initialNotifications`) chuyển vào `src/data/mocks/` chỉ dùng cho kiểm thử tự động / chế độ preview offline. |
| **Tổng hiện hữu (`src/`)** | **28** | **2 theme + 13 components + 7 contexts + 6 data** | **100% mã nguồn `src/` được phân tầng rõ ràng theo Clean Architecture**. |

---

### 2.3. Danh mục Lỗi & Lỗ hổng Prototype cần khắc phục khi Tái cấu trúc

| # | Vị trí tệp & dòng | Lỗi / Lỗ hổng trong Prototype | Giải pháp trong Clean Architecture |
|---|---|---|---|
| **1** | `src/context/FinanceContext.tsx:46-49, 59` | **Prepend Slice Bug**: `addTransaction` chèn giao dịch mới (`newTx`) vào đầu mảng `prev` (dùng phép trải mảng prepend tại dòng 59), nhưng `extraSpend` lại cắt `transactions.slice(initialTransactions.length)`, khiến giao dịch mới thêm bị bỏ sót khỏi `totalExpense`. | Loại bỏ phép tính cộng cắt mảng ở client; toàn bộ `totalIncome`, `totalExpense`, `remainingActual`, `usableAmount` do Backend Finance Domain Service tổng hợp bằng SQL `SUM` trên `BIGINT` VND. |
| **2** | `src/context/FinanceContext.tsx:62-82`, `app/finance/shared-goals.tsx:43-52`, `app/finance/goal-detail.tsx:36` | `handleCreateGoal` chỉ đóng modal & hiện Alert (không lưu vào state); `goal-detail.tsx` hardcode `goals[0]` cho mọi thẻ mục tiêu; `contributeToGoal` không cập nhật mảng `contributions[]` theo thành viên. | Dùng `POST /api/v1/goals`, dynamic route `/finance/goals/[goalId]`, và `POST /api/v1/goals/:goalId/contributions` tính lại `contributions[]` nguyên tử trên PostgreSQL. |
| **3** | `app/assets/detail.tsx:33`, `src/context/AssetContext.tsx:28-29, 59-85`, `app/assets/repair-or-replace.tsx` | `detail.tsx` hardcode `asset-2`; `AssetContext` hardcode `totalAssetsCount = 24` và `totalValue = 186000000` (trong khi mock chỉ có 8 item); `repair-or-replace.tsx` hoàn toàn tĩnh; `logFuel` không tạo giao dịch tài chính. | Dùng dynamic route `/assets/[assetId]`, backend aggregate `COUNT(*)` & `SUM(purchase_price)`, API phân tích `POST /api/v1/assets/:id/repair-or-replace`, và cho phép `logFuel` phát domain event tạo `Transaction`. |
| **4** | `src/data/inventory.ts:601-610` vs `src/data/assets.ts:138-181` & `PDF p.1` | **Xung đột dữ liệu Xe gia đình**: `inventory.ts` khai báo `Xe ô tô Toyota Corolla Cross 1.8V` (`860 triệu`), trong khi `assets.ts` và `PDF p.1` khai báo `Toyota Vios 2021` (`30H-868.99`, `580 triệu`). | Hợp nhất phương tiện về module **Assets & Vehicle** làm Single Source of Truth; nhóm `Xe` trong Kho nhà truy vấn đồng bộ từ bảng `assets`/`vehicles`. |
| **5** | `app/inventory/manual-entry.tsx:83-94`, `app/inventory/image-recognition.tsx` | `manual-entry.tsx` thu thập `brand` và `notes` từ người dùng nhưng bỏ quên không truyền vào `addItem()`; `image-recognition.tsx` bỏ rơi `brand` và `condition`. | Chuẩn hóa DTO `CreateInventoryItemDto` gửi đầy đủ `brand`, `condition_status`, `notes`, `purchase_price`, `expiry_date`, `low_stock_reminder`. |
| **6** | `app/ask-hami/purchase-advice-input.tsx:45`, `app/ask-hami/action-approval.tsx:42` | `handleAnalyze` hardcode `price: 15000000` bỏ qua `TextInput` người dùng sửa; các dropdown không mở picker; `approvePlan()` chỉ bật cờ boolean `isPlanApproved`, không tạo mục tiêu hay lịch nhắc thật. | Bind state nhập liệu vào `CreateAdviceSessionDto`; endpoint `POST /api/v1/ask-hami/advice-sessions/:id/approve` thực thi DB transaction tạo `shared_goals` + `notifications/reminders`. |
| **7** | `src/context/SubscriptionContext.tsx:16`, `app/subscription/checkout.tsx:37`, `app/subscription/upgrade.tsx:217` | `SubscriptionContext` mặc định `currentPlan = 'pro'` (giới hạn 1 người theo `upgrade.tsx:41`) nhưng `HouseholdContext.tsx:61-86` có sẵn 3 thành viên; `upgrade.tsx` không truyền `selectedPlan` sang `checkout.tsx`; `checkout.tsx:37` hardcode `upgradePlan('pro')` kể cả khi người dùng chọn `'family'`. | Mặc định tài khoản mới là `'free'`; truyền route param `?plan=pro\|family` từ `upgrade.tsx` sang `checkout.tsx` và `success.tsx`; xác thực gói qua Apple/Google IAP server-side. |
| **8** | `app/(onboarding)/welcome.tsx:104`, `create-or-join.tsx:150`, `invite-roles.tsx:140, 287` | `"Tôi đã có tài khoản"` vào thẳng `/(tabs)` không qua đăng nhập; chọn `'join'` vẫn đi tới `household-profile` (tạo nhà); `invite-roles.tsx` ghi `Bước 3/4` nhưng nhảy thẳng `/(tabs)`; `handleCopy` không sao chép vào clipboard OS. | Bổ sung `app/auth/login.tsx`, `app/(onboarding)/join-family.tsx`, hoàn chỉnh bước cuối onboarding, và dùng `expo-clipboard`. |
| **9** | `app/assets/*`, `app/subscription/*`, `app/legal/*`, 5 nút Bell bị stub | 3 cụm route `/assets`, `/subscription`, `/legal` không có nút điều hướng từ 5 tab chính; 5 màn (`image-recognition`, `voice-input`, `purchase-advice-input`, `transactions`, `spending-categories`) tự dựng `<Bell>` chỉ hiện Alert hoặc thiếu `onPress`. | Gắn lối vào `/assets` từ `inventory.tsx`; gắn `/subscription/*` & `/legal/*` từ `family.tsx`; thay thế 5 nút `<Bell>` tự dựng bằng `HamiHeader` (vốn đã mặc định điều hướng `/notifications`). |
| **10** | Thiếu màn hình từ `PDF p.2` & `PDF p.4`, `app/(tabs)/index.tsx:95-150` | `index.tsx` hardcode 3 thẻ `"Hôm nay"` trong JSX; thiếu màn hình `Dữ liệu HAMI đã học` + 3 công tắc quyền truy cập (`PDF p.2`) và màn hình `HAMI nhận thấy một thay đổi` (`PDF p.4`). | Cung cấp dữ liệu `"Hôm nay"` qua `GET /api/v1/home/dashboard`; bổ sung `app/family/learned-data.tsx` và `app/home/anomaly-check.tsx`. |

---

### 2.4. Đối chiếu & Chuẩn hóa Design Tokens (`PDF p.1` vs `src/theme/tokens.ts`)

| Thành phần màu | `Tài liệu mô tả dự án (1).pdf` (Trang 1) | `src/theme/tokens.ts`, `app.json` & `app/_layout.tsx` | Quyết định Chuẩn hóa Canonical Token & Lý do |
|---|---|---|---|
| **Màu chủ đạo (Navy Primary)** | `#062b56` (*Màu chủ đạo*) | `#0F2942` (`colors.navy[900]`, `colors.bg.cardDark`, `colors.text.primary` tại `tokens.ts:21,35,49,96`) | **Chọn `#0F2942` làm Canonical Token (`navy.900`)**, ghi nhận `#062b56` là mã PDF ban đầu. Lý do: `#0F2942` đang áp dụng đồng nhất trên toàn bộ 48 màn hình, đạt độ tương phản WCAG AAA trên nền sáng và phối hợp hài hòa với `#163A5F` (`navy.800`) trong gradient thẻ tài chính. |
| **Màu nền sáng (Canvas Cream)** | `#fdfcf7` (*Nền màu kem sáng*) | `#FAF9F6` (`colors.bg.canvas` tại `tokens.ts:32,97`, `app.json:12,19`, `app/_layout.tsx:27`) | **Chọn `#FAF9F6` làm Canonical Token (`bg.canvas`)**, ghi nhận `#fdfcf7` từ PDF p.1. Lý do: `#FAF9F6` đã cấu hình ở native splash (`app.json`) và Root Stack (`_layout.tsx:27`); giữ đồng bộ giúp tránh chớp màu (splash flicker) khi khởi động app. |
| **Màu nổi bật (Brand Orange)** | `#fa7f28` (*Màu nổi bật*) | `#FF7A1A` (`colors.primary.DEFAULT`, `colors.border.active`, `colors.orb.radiantAmber` tại `tokens.ts:9,44,53,86,95`) | **Chọn `#FF7A1A` làm Canonical Token (`primary.DEFAULT`)**, ghi nhận `#fa7f28` từ PDF p.1. Lý do: `#FF7A1A` khớp đồng bộ với bộ 75 ảnh linh vật HAMI (`assets/mascot/mascot-*.png`), quả cầu `HamiAiOrb`, `CustomTabBar` và bóng đổ `primaryGlow`. |

> **Quy chuẩn lập trình UI**: Mọi màn hình mới (`app/auth/*`, `app/family/learned-data.tsx`, `app/home/anomaly-check.tsx`, `app/(onboarding)/join-family.tsx`) bắt buộc import màu sắc, `spacing` (`4..48`), `radius` (`6..28`, `card: 22`), `typography` (`h1..caption`) và `shadows` (`sm..orbGlow`) từ `@src/theme/tokens`.

---

### 2.5. Danh sách Client Packages cần bổ sung cho Expo SDK ~58

Hiện `c:\Project\HAMI\package.json:12-28` chỉ cài đặt 15 gói giao diện và điều hướng cơ bản. Để hiện thực hóa đầy đủ luồng nghiệp vụ thật từ mã nguồn và ảnh Sprint, cần bổ sung các gói sau:

| Nhóm chức năng | Package đề xuất | Căn cứ màn hình / nghiệp vụ HAMI |
|---|---|---|
| **Mạng & Server State** | `axios`, `@tanstack/react-query` | Gắn interceptors JWT + `X-Household-Id` + refresh token mutex; quản lý cache/invalidation cho toàn bộ API thay thế 7 Context in-memory. |
| **Client Session State & Validation** | `zustand`, `zod` | Lưu `currentUser`, `activeHouseholdId`, UI draft state (giảm re-render Provider ở `app/_layout.tsx`); validate form và API DTO đồng bộ kiểu với Backend. |
| **Lưu trữ an toàn & Ngoại tuyến** | `expo-secure-store`, `react-native-mmkv` *(hoặc `@react-native-async-storage/async-storage`)* | `expo-secure-store` lưu Access/Refresh Token trong Keychain/Keystore cho luồng Auth (`welcome.tsx:100`); `MMKV` cache nhanh cấu hình và bản nháp ngoại tuyến. |
| **Camera, Ảnh & Nén ảnh** | `expo-camera`, `expo-image-picker`, `expo-image-manipulator` | Chụp hóa đơn (`receipt-scanner.tsx`), quét mã vạch EAN-13/QR (`barcode-scanner.tsx`), nhận diện đồ dùng (`image-recognition.tsx`), chọn ảnh từ thư viện (`manual-entry.tsx`, `assets/add.tsx`, `purchase-advice-input.tsx`), nén ảnh trước khi PUT vào `ephemeral-ocr/`. |
| **Ghi âm Giọng nói** | `expo-audio` *(chuẩn chính thức của Expo SDK 58 thay `expo-av`)* | Ghi âm giọng nói tiếng Việt cho `inventory/voice-input.tsx`, `ask-hami/voice-listening.tsx`, thanh voice trong `assets/add.tsx`. |
| **Clipboard & Chia sẻ** | `expo-clipboard` | Sao chép mã mời `HAMI26` và link mời gia đình (`invite-roles.tsx`, `family.tsx`). |
| **Thông báo đẩy** | `expo-notifications` | Đăng ký FCM/APNs device token, xử lý deep-link thông báo vào màn hình chi tiết, đồng bộ 6 công tắc + `quietHours` (`notifications/settings.tsx`). |
| **Thanh toán trong ứng dụng** | `react-native-iap` | Kết nối StoreKit 2 (iOS) và Google Play Billing (Android) cho `subscription/upgrade.tsx`, `checkout.tsx`, `manage.tsx` theo cam kết `legal/privacy.tsx:42`. |

---

## 3. Clean Architecture cho Backend (9 Bounded Modules)

### 3.1. Phân tầng Backend Clean Architecture (NestJS Modular Monolith)

Backend HAMI triển khai theo mô hình **Clean Architecture 4 tầng** cho mỗi bounded module, thống nhất chuẩn hợp đồng dữ liệu từ `PROJECT.md`:
- **Base Path**: `/api/v1`
- **Primary Keys**: `UUID` (`id`)
- **Multi-tenant Scoping**: `household_id` (`UUID`, truyền qua header `X-Household-Id` hoặc path `/households/:householdId`)
- **Currency**: `BIGINT` (VND, đơn vị đồng, số nguyên $\ge 0$)
- **Timestamps**: `TIMESTAMPTZ` (ISO-8601 UTC trong JSON payload)

Các tầng từ ngoài vào trong (nguyên tắc phụ thuộc hướng vào Domain):
1. **Presentation Layer (Interface Adapters)**:
   - **REST Controllers**: Tiếp nhận HTTP request tại `/api/v1`, chuyển đổi sang Command/Query DTO, không chứa nghiệp vụ.
   - **5-Stage Guard Pipeline** (thực thi tuần tự cố định):
     1. `AuthGuard` (JWT signature + kiểm tra revocation blacklist trên Redis).
     2. `HouseholdMembershipGuard` (xác thực `user_id` là thành viên `active` của `household_id`, nạp `role` thực tế từ Redis/DB).
     3. `RoleGuard` (đối chiếu `@RequireRoles` / `@RequireOwnership` theo ma trận RBAC `docs/02`).
     4. `PrivacyPolicyGuard` (kiểm tra 3 công tắc `PDF p.2`: `owner_view_all`, `member_view_detailed_expense`, `use_receipts_for_recommendations`).
     5. `SubscriptionEntitlementGuard` (kiểm tra tính năng & quota gói `free` / `pro` / `family`).
   - **Pipes, Interceptors & Filters**: `ZodValidationPipe` kiểm tra schema đầu vào (`UUID`, `BIGINT >= 0`, ISO-8601), `GlobalExceptionFilter` chuẩn hóa JSON mã lỗi (`401`/`403`/`402`/`409`/`422`).
2. **Application Layer**:
   - **UseCases / Command & Query Handlers**: Điều phối giao dịch ACID trên PostgreSQL, gọi Domain Policies, phát Domain Events nội bộ (`ReceiptConfirmedEvent`, `FuelLoggedEvent`, `AdviceApprovedEvent`) và đẩy job nền vào **BullMQ Producers**.
3. **Domain Layer (Zero Framework Dependencies)**:
   - **Pure Entities & Value Objects**: `VndAmount` (`bigint >= 0`), `HouseholdRole`, `PrivacySettings`, `OdoReading`.
   - **Deterministic Domain Services & Policies**: Tính số dư khả dụng, dự báo tháng tới, cảnh báo vượt dự báo (`> 10%`), `remaining_km` bảo dưỡng xe, quy tắc bảo vệ `owner` cuối cùng, kiểm tra quota gói cước.
   - **Repository & External Gateway Interfaces (Ports)**: Chỉ khai báo TypeScript interfaces, không phụ thuộc Prisma, Redis hay SDK AI.
4. **Infrastructure Layer**:
   - **Prisma ORM Repositories (PostgreSQL 16)**: Thực thi SQL an toàn, bắt buộc lọc theo `household_id`.
   - **Redis 7 Adapter**: Cache dashboard/member role, đếm quota tháng (`receipt_scans`, `purchase_advice`), lưu OTP TTL và JWT blacklist.
   - **BullMQ 5 Async Workers**:
     - `ocr-processing.worker`: Tải ảnh từ `ephemeral-ocr/`, gọi AI Gateway OCR, lưu bản nháp `PENDING_REVIEW`, **xóa cứng ngay lập tức ảnh gốc**.
     - `ai-analysis.worker`: Chạy phân tích mua sắm 4 bước (`Sprint 3/05`), phát hiện bất thường mua lặp (`PDF p.4`), đề xuất candidate `ai_learned_facts` khi `use_receipts_for_recommendations = true`.
     - `notification-scheduler.worker`: Cron quét thực phẩm sắp hết hạn, đồ sắp hết, nhắc bảo dưỡng thiết bị/xe, hóa đơn sắp đến hạn, lịch nhắc Action Approval; tôn trọng `quietHours`.
     - `data-export.worker`: Tổng hợp JSON/CSV đóng gói ZIP mã hóa lưu tại `durable-assets/` (TTL 24h) cho tính năng `"Xem và tải dữ liệu của tôi"` (`PDF p.2`).
   - **External Adapters**: AI Gateway Adapter, S3 Object Storage Adapter, FCM/APNs Push Adapter, Apple/Google IAP Verifier Adapter, OAuth2/OTP Adapter.

```mermaid
flowchart TB
    Req["Incoming HTTPS Request<br/>/api/v1 + Bearer JWT + X-Household-Id"]

    subgraph BackendPres["Presentation Layer"]
        Guards["5-Stage Guard Pipeline<br/>1. AuthGuard -> 2. HouseholdMembershipGuard<br/>3. RoleGuard -> 4. PrivacyPolicyGuard -> 5. SubscriptionEntitlementGuard"]
        Ctrl["REST Controllers & Zod Validation Pipes<br/>DTO Parsing, Response Serialization, GlobalExceptionFilter"]
        Guards --> Ctrl
    end

    subgraph BackendApp["Application Layer"]
        UseCases["UseCases / Command & Query Handlers<br/>ACID DB Transaction Orchestration"]
        EventBus["Internal Domain Event Bus<br/>Cross-Module Side Effects"]
        QueueProd["BullMQ 5 Job Producers"]
        Ctrl --> UseCases
        UseCases --> EventBus
        UseCases --> QueueProd
    end

    subgraph BackendDom["Domain Layer - Zero Framework Dependencies"]
        DomEnt["Entities & Value Objects<br/>VndAmount BIGINT, UUID, Roles, PrivacySettings"]
        DomPolicy["Domain Services & Deterministic Formulas<br/>RBAC Policy, Plan Quota, Finance & Forecast Math"]
        Ports["Repository & Gateway Interfaces - Ports"]
        UseCases --> DomEnt
        UseCases --> DomPolicy
        UseCases --> Ports
    end

    subgraph BackendInfra["Infrastructure Layer"]
        PrismaRepo["Prisma 6 ORM Repositories<br/>PostgreSQL 16 - household_id Scoped"]
        RedisInfra["Redis 7 Adapter<br/>Role Cache, Rate Limit, Quota Counters, OTP"]
        Workers["BullMQ 5 Async Workers<br/>OCR + Hard Purge, AI Analysis, Cron Push, ZIP Export"]
        Adapters["External Adapters<br/>AI Gateway, S3 Ephemeral/Durable, FCM/APNs, IAP, OAuth2/OTP"]
        PrismaRepo -.->|"implements"| Ports
        Adapters -.->|"implements"| Ports
        QueueProd --> RedisInfra
        RedisInfra --> Workers
        Workers --> Adapters
        Workers --> PrismaRepo
    end

    Req --> Guards
```

---

### 3.2. Ánh xạ 9 Bounded Modules của Backend khớp `PROJECT.md`

| # | Tên Bounded Module | Phạm vi nghiệp vụ & Nguồn ánh xạ | Liên kết liên module & Dữ liệu cốt lõi |
|---|---|---|---|
| **1** | **`auth-onboarding`** | Đăng ký/Đăng nhập OAuth2 (Google/Apple) & OTP (SĐT/Email), JWT & Refresh Token rotation, tạo hồ sơ nhà mới hoặc tham gia bằng mã mời (`HAMI26`), hồ sơ ngôi nhà (`house_type`, `floors`, `location`, `areas`). *(Nguồn: `(onboarding)/*`, `welcome.tsx`, `create-or-join.tsx`)* | Khởi tạo `users`, `auth_sessions`, phát event tạo `households` + gán creator thành `owner`. |
| **2** | **`home-anomaly`** | Tổng hợp thẻ `"Hôm nay"` (bảo dưỡng, sắp hết hàng, hóa đơn đến hạn), tóm tắt chi tiêu `"Tháng này"`, nhận định AI, và phát hiện thay đổi bất thường mua lặp (`PDF p.4`: câu hỏi, 4 lựa chọn, `"Vì sao HAMI hỏi?"`, ghi nhớ câu trả lời). *(Nguồn: `(tabs)/index.tsx`, `PDF p.4`)* | Đọc tổng hợp từ `inventory`, `assets-vehicle`, `finance-forecast`; lưu quyết định `"Ghi nhớ cho lần sau"` sang `family-privacy`. |
| **3** | **`family-privacy`** | Quản lý thành viên, mã mời (`rotate`/`revoke`), gán 3 vai trò (`owner`, `finance`, `member`), CRUD `"Những điều HAMI đã học về bạn"` (`PDF p.2`), 3 công tắc `"Quyền truy cập"`, xuất dữ liệu ZIP & xóa dữ liệu đã học / xóa hồ sơ nhà (`Right to be Forgotten`). *(Nguồn: `(tabs)/family.tsx`, `invite-roles.tsx`, `PDF p.2`, `legal/terms.tsx:45-48`)* | Nguồn chân lý (Source of Truth) cho `HouseholdMembershipGuard`, `RoleGuard` và `PrivacyPolicyGuard` trên toàn hệ thống. |
| **4** | **`inventory`** | Quản lý 4 nhóm kho (`food`, `supplies`, `devices`, `vehicles` view), tìm kiếm, cảnh báo sắp hết/hết hạn/bảo dưỡng, `% cập nhật`, và 5 phương thức nhập liệu (Receipt OCR + xóa ảnh gốc, Barcode, Image Recognition, Voice STT, Manual Entry). *(Nguồn: `(tabs)/inventory.tsx`, `inventory/*`, `Sprint 2/01-08`)* | Khi xác nhận hóa đơn OCR có giá tiền, tùy chọn phát event sang `finance-forecast` tạo `Transaction` (`source_type = 'receipt'`). |
| **5** | **`assets-vehicle`** | Quản lý tài sản cố định (`assets/index`, `add`, `detail`), lịch bảo trì (`maintenance`), đánh giá AI sửa hay thay (`repair-or-replace`), và theo dõi `"Xe của gia đình"` (`vehicle`: Odo, đăng kiểm, bảo hiểm, lịch sử đổ xăng/thay dầu, nhắc km). *(Nguồn: `assets/*`, `PDF p.1`)* | Là Single Source of Truth cho phương tiện; `logFuel` cập nhật `odo_km`, tính lại `remaining_km`, và tùy chọn phát event tạo `Transaction` ở `finance-forecast`. |
| **6** | **`ask-hami`** | Chat Text & Voice với HAMI, lưu lịch sử hội thoại, quy trình Tư vấn mua sắm 4 bước (`purchase-advice-input` $\rightarrow$ `ai-analyzing` $\rightarrow$ `advice-result`), làm rõ (`clarification`), bằng chứng & độ tin cậy (`evidence-confidence`), phê duyệt kế hoạch (`action-approval`). *(Nguồn: `(tabs)/ask-hami.tsx`, `ask-hami/*`, `Sprint 3/01-09`)* | Đọc snapshot từ `inventory`, `assets-vehicle`, `finance-forecast`, `family-privacy` (chỉ cùng `household_id`); khi `approvePlan` chạy transaction tạo `SharedGoal` (`goals-impact`) + lịch nhắc (`notifications-billing`). |
| **7** | **`finance-forecast`** | Tổng quan thu chi, giao dịch 3 trạng thái (`Thực chi`, `Đã cam kết`, `Dự kiến`), danh mục Tháng/Quý, dự báo tháng tới (`Khoản chắc chắn` vs `Khoản dự báo`, `PDF p.3`), cảnh báo vượt dự báo (`overspending-alert`), sự kiện đặc biệt (`special-event`), kịch bản tiết kiệm What-If (`savings-scenarios`). *(Nguồn: `(tabs)/finance.tsx`, `finance/*` trừ goals/impact, `PDF p.3`)* | Lưu tiền tệ `BIGINT` VND; toàn bộ công thức kế toán chạy deterministic; bị ràng buộc bởi `member_view_detailed_expense` và `owner_view_all`. |
| **8** | **`goals-impact`** | Quản lý mục tiêu chung (`shared-goals`), chi tiết mục tiêu (`goal-detail`), đóng góp theo thành viên/quỹ chung, lịch sử đóng góp, mô phỏng tăng tốc góp, và báo cáo Hiệu quả lời khuyên (`advice-impact`). *(Nguồn: `finance/shared-goals.tsx`, `goal-detail.tsx`, `advice-impact.tsx`, `Sprint 4/08-10`)* | Kiểm tra quota gói `free` (`0`), `pro` (`3`), `family` (không giới hạn) tại `SubscriptionEntitlementGuard`. |
| **9** | **`notifications-billing`** | Danh sách & bộ lọc thông báo (`all`, `financial`, `inventory`, `family`), 6 cài đặt thông báo + `quietHours`, metadata phiên bản Điều khoản & Chính sách bảo mật, quản lý gói `free`/`pro`/`family` (`user_subscriptions` gắn `primary_owner_user_id` của hộ), xác thực IAP Apple/Google và lịch sử hóa đơn store. *(Nguồn: `notifications/*`, `legal/*`, `subscription/*`)* | Tiếp nhận domain events từ module 4, 5, 6, 7, 8 để lập lịch Push (FCM/APNs); cung cấp Entitlement state cho `SubscriptionEntitlementGuard` theo cơ chế Account Billing + `primary_owner_user_id` Binding. |

---

## 4. Đặc tả Tech Stack & Lý do lựa chọn

| Hạng mục | Công nghệ & Phiên bản đề xuất | Lý do lựa chọn gắn trực tiếp với Nghiệp vụ & Quy mô HAMI |
|---|---|---|
| **1. Hệ quản trị CSDL (DBMS)** | **PostgreSQL 16** *(UUID, `BIGINT`, `TIMESTAMPTZ`, `JSONB`, Composite & Partial Indexes; tùy chọn `pgvector` khi mở rộng semantic memory)* | - **Toàn vẹn ACID đa miền**: Giao dịch xác nhận hóa đơn OCR $\rightarrow$ cập nhật Kho + Tài chính, hay Phê duyệt kế hoạch AI $\rightarrow$ tạo Mục tiêu + Lịch nhắc đòi hỏi ACID tuyệt đối.<br/>- **Tiền tệ VND chính xác**: `BIGINT` (64-bit signed integer) biểu diễn chính xác đến từng đồng (`30.000.000`, `186.000.000`, `580.000.000`), loại bỏ hoàn toàn sai số dấu phẩy động (`FLOAT`).<br/>- **Hiệu năng Multi-tenant**: Chỉ mục kết hợp `(household_id, created_at DESC)` và `(household_id, category)` cho tốc độ truy vấn tức thì ở quy mô hộ gia đình (vài trăm bản ghi/năm/hộ) ngay cả khi hệ thống đạt hàng trăm nghìn hộ.<br/>- **Bán cấu trúc linh hoạt**: `JSONB` lưu gọn bằng chứng AI (`evidence`), bước phân tích, tags sự kiện, timeline xe mà vẫn đánh chỉ mục GIN được. |
| **2. Cache & Hàng đợi Tác vụ** | **Redis 7 + BullMQ 5** | - **Đếm Quota Real-time**: Kiểm soát chính xác `10/100/∞` lượt quét hóa đơn/tháng và `3/∞` lượt tư vấn/tháng (`upgrade.tsx:45-68`) theo `household_id` + tháng.<br/>- **Tác vụ nền thiết yếu**: Xử lý OCR hóa đơn + xóa ảnh ngay (`Sprint 2/03`), phân tích AI 4 bước (`Sprint 3/05`), cron quét hạn thực phẩm/bảo dưỡng/đăng kiểm, và đóng gói ZIP xuất dữ liệu (`PDF p.2`).<br/>- **Thu hồi quyền tức thì & Chống spam**: Cache role thành viên (xóa cache ngay khi đổi vai trò/kick), lưu OTP TTL 5 phút, JWT revocation blacklist, và rate limiting. |
| **3. Backend Framework & ORM** | **NestJS 11 + TypeScript 5.x (`strict`) + Prisma ORM 6** | - **Khớp 1-1 với Modular Monolith**: NestJS cung cấp sẵn Dependency Injection, Module encapsulation, Guards (`Auth`, `Membership`, `Role`, `Privacy`, `Entitlement`), Pipes và Exception Filters — cấu trúc tự nhiên cho 9 bounded modules.<br/>- **Đồng bộ TypeScript với Mobile**: Mobile đang dùng `TypeScript ~6.0.3` (`tsconfig.json` `strict: true`), cho phép chia sẻ DTO contracts và `zod` schemas giữa Client và Backend.<br/>- **Prisma 6 (ưu tiên hơn TypeORM)**: Sinh client type-safe từ `schema.prisma`, hỗ trợ kiểu `BigInt` nguyên bản và migration tường minh (`prisma migrate deploy`), tránh lỗi runtime decorator metadata khi schema mở rộng trên 25 bảng. |
| **4. Mobile Client Stack** | **Nền tảng giữ nguyên (`package.json`)**: `Expo ~58.0.26`, `React Native 0.88.1` (`newArchEnabled: true`), `Expo Router ~58.0.32`, `React 19.3.0`, `TypeScript ~6.0.3`, `react-native-reanimated 4.7.1`, `react-native-svg 15.16.0`, `lucide-react-native ^1.77.0`<br/>**Bổ sung**: `@tanstack/react-query`, `axios`, `zustand`, `zod`, `expo-secure-store`, `react-native-mmkv`, `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-audio`, `expo-clipboard`, `expo-notifications`, `react-native-iap` | - **Bảo toàn 100% tài sản UI đã xây dựng**: Giữ nguyên 48 màn hình Expo Router, `HamiAiOrb` và 75 ảnh linh vật `MascotRegistry`.<br/>- **Tương thích New Architecture (`app.json:10`)**: Dùng `expo-audio` thay `expo-av` (đã ngừng khuyến nghị trên SDK 58), kết hợp `react-native-mmkv` hỗ trợ JSI/TurboModules.<br/>- **Khắc phục triệt để bug state prototype**: React Query loại bỏ bug cache thủ công như `FinanceContext.tsx:46-49`, còn bộ thư viện Expo native lấp đầy toàn bộ nút đang stub Alert. |
| **5. AI Gateway & Các Engine AI** | **AI Gateway nội bộ** điều phối theo tác vụ:<br/>- **OCR & Vision (`Sprint 2/03, 06`, `assets/add`)**: Multimodal Vision/OCR Model (ví dụ **Google Gemini 2.5 Flash** hoặc **Google Cloud Document AI** qua Enterprise Zero-Retention endpoint) trả Structured JSON.<br/>- **Barcode (`Sprint 2/05`)**: Tra cứu **Open Food Facts / GS1 Vietnam API** kết hợp bảng cache nội bộ `barcode_catalog`.<br/>- **Vietnamese STT (`Sprint 2/07`, `Sprint 3/02`)**: **Whisper large-v3 / Google Cloud STT v2 (`vi-VN`)**.<br/>- **LLM Reasoning (`Sprint 3/01-09`, `PDF p.3-4`)**: LLM hỗ trợ Structured Output + Context Grounding; **toàn bộ phép tính tài chính/khoảng cách chạy bằng Deterministic Engine ở Backend**. | - **Zero Hallucination Math**: HAMI hiển thị con số chính xác (`30tr - 15,4tr = 14,6tr`, `Còn 620 km`, `Độ chắc chắn 82%`); tách biệt tính toán số học (Backend code) và diễn giải ngôn ngữ (LLM) đảm bảo không bao giờ tính sai tiền gia đình.<br/>- **Tuân thủ cam kết riêng tư AI**: AI Gateway bắt buộc lọc PII, chỉ truyền context của 1 `household_id`, ký Zero-Retention (không dùng dữ liệu huấn luyện model), và kiểm tra công tắc `use_receipts_for_recommendations` (`PDF p.2`).<br/>- **STT tối ưu tiếng Việt**: Nhận diện chính xác đơn vị và tiền tệ Việt (`"2 hộp sữa"`, `"15 triệu"`). |
| **6. Cloud Storage, Push, Auth & IAP** | - **Object Storage**: **AWS S3 hoặc Cloudflare R2** (chia 2 prefix `ephemeral-ocr/` + `durable-assets/`).<br/>- **Push Notifications**: **FCM (Android) + APNs (iOS)** qua Firebase Admin / APNs HTTP/2 (hoặc Expo Push Service).<br/>- **Auth & OTP**: **OAuth2 (Google Sign-In + Sign in with Apple)** + **SMS/ZNS OTP & Email OTP**.<br/>- **In-App Purchase**: **Apple App Store Server API v2 + Google Play Developer API v3**. | - **Đảm bảo xóa ảnh hóa đơn (`Sprint 2/03`)**: Kết hợp hard delete tại Worker + Lifecycle rule 1h ở `ephemeral-ocr/` đảm bảo ảnh hóa đơn không tồn tại lâu dài.<br/>- **Tuân thủ chính sách App Store / Google Play & Pháp lý**: Hai gói trả phí (`89.000đ/tháng`, `499.000đ/năm`) là nội dung số trong app nên bắt buộc qua IAP, khớp tuyệt đối với tuyên bố không lưu thẻ tại `legal/privacy.tsx:42` và `legal/terms.tsx:37`. |

---

## 5. Danh sách Điểm cần Đồng bộ giữa Mã nguồn & Tài liệu (Cross-Milestone Notes)

1. **Cập nhật văn bản `app/legal/privacy.tsx:57`**: Chỉnh lại nội dung FAQ `"HAMI làm gì với ảnh chụp hóa đơn?"` cho khớp với cam kết `"Ảnh sẽ được xóa sau khi xử lý."` ở `app/inventory/receipt-scanner.tsx:210` (`Sprint 2/03`), nêu rõ ảnh gốc bị xóa ngay sau khi AI bóc tách và chỉ dữ liệu hàng hóa đã xác nhận được lưu trữ cho gia đình.
2. **Thống nhất thuật ngữ vai trò trong `legal/privacy.tsx:61` & `legal/terms.tsx:27,47`**: Chú thích rõ ánh xạ `"Chủ hộ"` $\rightarrow$ `owner` (`Quản lý chính`), `"Bố/Mẹ"` (quản lý chi tiêu) $\rightarrow$ `finance` (`Quản lý chi tiêu`), `"Con cái, Người giúp việc"` $\rightarrow$ `member` (`Thành viên`).
3. **Chốt số bước Onboarding (`invite-roles.tsx:140`)**: Bổ sung màn hình hoàn tất `Bước 4/4` (xác nhận bật thông báo / hoàn tất thiết lập) hoặc cập nhật indicator từ `Bước 3/4` sang `Bước 3/3`.
4. **Thống nhất công thức `Đã cam kết` trong Tài chính (`Sprint 4/02` vs `Sprint 4/03`)**: Milestone M2 (Database Schema) và M3 (API Specification) cần định nghĩa tường minh ranh giới giữa `Thực chi`, `Đã cam kết` và `Dự kiến` để số liệu giữa màn `transactions.tsx` (`8,4tr + 4,5tr + 2,5tr = 15,4tr`) và `spending-categories.tsx` (`15,4tr thực tế + 2,8tr cam kết = 18,2tr`) nhất quán 100% ở Backend.

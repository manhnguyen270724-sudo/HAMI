# 02. Ma trận Phân quyền RBAC, Quyền riêng tư & Giới hạn Gói cước — HAMI

> **Phạm vi & Nguồn căn cứ**: Tài liệu đặc tả kiểm soát truy cập (R3) cho toàn bộ hệ thống **HAMI**, đối chiếu trực tiếp từ:
> 1. `c:\Project\HAMI\Tài liệu mô tả dự án  (1).pdf` (trang 1–4, đặc biệt trang 2 `Dữ liệu HAMI đã học` & `Quyền truy cập`).
> 2. Ảnh thiết kế mẫu Sprint 1 (`03-create-or-join-family.png`, `05-invite-and-roles.png`) đến Sprint 4.
> 3. Mã nguồn ứng dụng tại `c:\Project\HAMI`: `src/context/HouseholdContext.tsx`, `src/context/SubscriptionContext.tsx`, 5 context còn lại, `app/(onboarding)/*`, `app/(tabs)/*`, `app/legal/privacy.tsx`, `app/legal/terms.tsx`, `app/subscription/*`, `app/notifications/*`, `app/finance/*`, `app/assets/*`, `app/ask-hami/*`, `app/inventory/*`.

---

## 1. Mô hình Phân quyền 3 Tầng & Guard Pipeline 5 Bước

Hệ thống kiểm soát truy cập của HAMI vận hành theo mô hình **3-Layer Access Control** kết hợp cùng **Record-Level Ownership**:

1. **Layer 1 — Identity & Role Hierarchy (Định danh & Phân cấp vai trò)**: Phân tách người dùng đã xác thực nhưng chưa vào hộ gia đình (`Non-HH`) với 3 vai trò chính thức trong từng không gian hộ (`household_id`): `owner`, `finance`, `member`.
2. **Layer 2 — Household Privacy & AI Access Toggles (Quyền riêng tư & AI cấp hộ — `PDF p.2`)**: 3 công tắc boolean cấu hình phạm vi quan sát của `owner`, quyền đọc chi tiêu chi tiết của `member`, và quyền dùng hóa đơn để cải thiện gợi ý AI (`owner_view_all`, `member_view_detailed_expense`, `use_receipts_for_recommendations`).
3. **Layer 3 — Subscription Entitlements (Quyền lợi & Hạn mức gói cước — `app/subscription/upgrade.tsx`, `SubscriptionContext.tsx`)**: Kiểm soát tính năng trả phí (AI dự báo, Mục tiêu chung) và hạn mức định lượng (số hộ, số thành viên, lượt quét hóa đơn/tháng, lượt tư vấn/tháng, số mục tiêu chung) của 3 gói `free`, `pro`, `family`.

### 1.1. Luồng Thực thi Backend Guard Pipeline 5 Bước

Mọi request gửi tới `/api/v1` đều phải đi qua **5 stage Guard cố định theo đúng thứ tự sau**:

```mermaid
flowchart TB
    Req["Incoming HTTP Request<br/>/api/v1 + Bearer JWT + X-Household-Id"]
    G1["Stage 1: AuthGuard<br/>Xac thuc JWT & Session Blacklist -> gan authUserId"]
    NonHHGate{"Endpoint cap Tai khoan / Onboarding?<br/>Profile, Legal, Create/Join Household, Personal IAP"}
    G2["Stage 2: HouseholdMembershipGuard<br/>Kiem tra household_members active cho user_id & household_id"]
    G3["Stage 3: RoleGuard - Layer 1<br/>Kiem tra role owner/finance/member & Record Ownership"]
    G4["Stage 4: PrivacyPolicyGuard - Layer 2<br/>Ap dung 3 cong tac PDF p.2: owner_view_all, member_view_detailed_expense, use_receipts_for_recommendations"]
    G5["Stage 5: SubscriptionEntitlementGuard - Layer 3<br/>Kiem tra goi free/pro/family & Usage Quota"]
    Exec["Controller & UseCase Execution"]

    E401["HTTP 401 UNAUTHORIZED"]
    E403Mem["HTTP 403 HOUSEHOLD_MEMBERSHIP_REQUIRED"]
    E403Role["HTTP 403 RBAC_INSUFFICIENT_ROLE / OWNERSHIP / 409 LAST_OWNER"]
    E403Priv["HTTP 403 RBAC_PRIVACY_RESTRICTED / Field Masking"]
    E403Plan["HTTP 403/402 ENTITLEMENT_PLAN_REQUIRED / QUOTA / MEMBER_LIMIT"]

    Req --> G1
    G1 -->|"Token thieu/het han"| E401
    G1 -->|"Hop le"| NonHHGate
    NonHHGate -->|"Co"| Exec
    NonHHGate -->|"Khong - Tai nguyen theo household_id"| G2
    G2 -->|"Khong thuoc ho"| E403Mem
    G2 -->|"Active member"| G3
    G3 -->|"Thieu role / sai owner"| E403Role
    G3 -->|"Du quyen RBAC"| G4
    G4 -->|"Bi chan boi toggle PDF p.2"| E403Priv
    G4 -->|"Hop le hoac da loc field"| G5
    G5 -->|"Khoa goi / Vuot quota"| E403Plan
    G5 -->|"Du dieu kien"| Exec
```

#### Lý do kiến trúc bắt buộc đặt `RoleGuard` trước `PrivacyPolicyGuard` và `SubscriptionEntitlementGuard`
- **Tách bạch rạch ròi giữa quyền vai trò (RBAC) và paywall thương mại (Entitlement)**: Trên một hộ gia đình đang dùng gói `family` (cho phép tối đa 6 thành viên, nơi các `member` đang hoạt động), nếu một `member` gọi API tạo mục tiêu chung (`POST /api/v1/finance/shared-goals`) hoặc phê duyệt kế hoạch (`POST /api/v1/ask-hami/advice-sessions/:id/approve`) — vốn là tính năng bị giới hạn quota ở gói `free`/`pro` và bị cấm với vai trò `member` — `RoleGuard` tại Stage 3 **phải chặn ngay bằng `403 RBAC_INSUFFICIENT_ROLE`** trước khi chạm tới `SubscriptionEntitlementGuard` (tránh lộ hoặc kích hoạt nhầm thông báo/luồng kiểm tra gói cước cho đối tượng không có quyền). Tương tự, nếu một thành viên bị hạ trạng thái sang `suspended_plan_limit` do chủ hộ hạ cấp gói, Stage 2 `HouseholdMembershipGuard` sẽ chặn ngay bằng `403 HOUSEHOLD_MEMBERSHIP_REQUIRED` trước khi đi tới Stage 3–5.
- Chỉ khi người dùng là thành viên `active`, đủ quyền vai trò (`owner` hoặc `finance`) và vượt qua ràng buộc riêng tư (`PrivacyPolicyGuard`), `SubscriptionEntitlementGuard` mới kiểm tra tính năng gói (`owner` trên gói `free` gọi dự báo/mục tiêu chung) hoặc hạn mức tháng (`owner`/`finance` vượt trần `receipt_scans_per_month` hay `max_shared_goals`) để hiển thị paywall nâng cấp đúng đối tượng.

---

## 2. Layer 1 — Định danh & Phân cấp Vai trò (Identity & Role Hierarchy)

### 2.1. Trạng thái Người dùng đã xác thực nhưng chưa thuộc hộ (`Non-HH`)

- **Căn cứ nguồn**:
  - `app/(onboarding)/welcome.tsx:99-105`: Nút `"Tôi đã có tài khoản"` (trong prototype đi thẳng `router.replace('/(tabs)')`, thiếu luồng Auth).
  - `app/(onboarding)/create-or-join.tsx:71-142` & `Sprint 1 / 03-create-or-join-family.png`: Hiển thị `"Mỗi gia đình dùng chung một không gian dữ liệu riêng."`, `"Chỉ thành viên được cấp quyền mới xem được dữ liệu."`, cùng 2 lựa chọn `"Tạo gia đình mới"` và `"Tham gia gia đình"` (`"Dùng link hoặc mã được chia sẻ"`).
- **Quyền được phép (`AuthGuard` pass, bỏ qua `HouseholdMembershipGuard`)**:
  - Đăng ký, đăng nhập (OAuth2 Google/Apple hoặc OTP SĐT/Email), làm mới Refresh Token, đăng xuất, xem/cập nhật hồ sơ cá nhân (`user_profile`).
  - Đọc Điều khoản sử dụng (`/legal/terms`) và Chính sách bảo mật (`/legal/privacy`).
  - Tạo hồ sơ gia đình mới (`POST /api/v1/households`): người tạo tự động nhận vai trò `owner` đầu tiên của hộ mới (kiểm tra `max_households` của tài khoản).
  - Tham gia gia đình bằng mã mời hoặc link mời (`POST /api/v1/households/join` với `invite_code`, mặc định vào với vai trò `member` nếu lời mời không chỉ định khác, kiểm tra `max_members` của hộ đích).
  - Xem bảng giá và mua gói cước cá nhân (`/subscription/upgrade`: chọn gói `pro` để mở rộng lên tối đa 3 hộ hoặc gói `family` để tạo không giới hạn số hộ và mời tối đa 6 thành viên/hộ trước khi tạo hộ mới).
- **Quyền bị chặn**: Bị từ chối **100%** mọi tài nguyên gắn `household_id` (Trang chủ, Gia đình, Kho nhà, Tài sản/Xe, Hỏi HAMI, Tài chính, Mục tiêu chung, Thông báo hộ) với `403 HOUSEHOLD_MEMBERSHIP_REQUIRED`.

### 2.2. 3 Vai trò Chuẩn cấp Gia đình (Canonical Household Roles)

Định nghĩa chính xác tại `src/context/HouseholdContext.tsx:3-10, 42-49`, `src/data/household.ts`, `app/(onboarding)/invite-roles.tsx:344-396`, `app/(tabs)/family.tsx:341-393` và `Sprint 1 / 05-invite-and-roles.png`:

| Mã hệ thống (`role`) | Nhãn UI chuẩn (`roleLabel`) | Mô tả trên UI (`invite-roles.tsx`, `family.tsx`) | Icon & Badge Color (`HouseholdContext.tsx:46-48`) | Phạm vi trách nhiệm chuẩn hóa |
|---|---|---|---|---|
| **`owner`** | **Quản lý chính** | `"Toàn quyền quản lý nhà và chi tiêu"` | Vương miện (`Crown`), `warning` (`#FEF3C7` / `#B45309`) | Chủ hộ / quản trị viên cao nhất: toàn quyền cấu hình hồ sơ nhà, khu vực, mời/sửa/xóa/đổi vai trò thành viên, xoay vòng/thu hồi mã mời, bật/tắt 3 công tắc quyền riêng tư (`PDF p.2`), quản trị dữ liệu AI đã học, xuất toàn bộ dữ liệu hộ, xóa vĩnh viễn hồ sơ nhà, mua/đổi/hủy gói cước, và toàn bộ nghiệp vụ kho, tài sản, tài chính, mục tiêu. |
| **`finance`** | **Quản lý chi tiêu** | `"Theo dõi và cập nhật ngân sách"` | Đồng xu (`Coins`), `info` (`#E0F2FE` / `#0369A1`) | Người đồng quản lý tài chính hộ: toàn quyền xem/thêm/sửa/xóa giao dịch, danh mục, dự báo, cảnh báo vượt dự báo, sự kiện đặc biệt, kịch bản tiết kiệm, mục tiêu chung, tư vấn mua sắm & phê duyệt kế hoạch AI; xem/cập nhật kho nhà, tài sản, bảo trì, xe. **Không** được đổi vai trò/xóa thành viên, phát hành/thu hồi mã mời, thay đổi 3 công tắc quyền riêng tư, xóa dữ liệu AI toàn hộ hoặc quản lý thanh toán gói cước. |
| **`member`** | **Thành viên** | `"Xem và cập nhật đồ dùng trong kho"` | Nhóm người (`Users`), `success` (`#DCFCE7` / `#15803D`) | Thành viên gia đình: xem Trang chủ (đã lọc thông tin tài chính nếu tắt L2), xem & cập nhật Kho nhà qua 5 phương thức nhập liệu, ghi nhận đổ xăng/Odo và đánh dấu hoàn thành bảo trì được giao, hỏi Hỏi HAMI trong phạm vi dữ liệu được phép, góp quỹ mục tiêu cho chính mình, quản lý thông báo và dữ liệu AI cá nhân của bản thân. **Không** xem chi tiết chi tiêu hộ khi `member_view_detailed_expense = false`, không thay đổi ngân sách/mục tiêu hộ/phân quyền/công tắc/gói cước. |

### 2.3. Đối chiếu & Chuẩn hóa Thuật ngữ Pháp lý (`legal/privacy.tsx` & `legal/terms.tsx`)

- **Dẫn chứng từ mã nguồn hiện tại**:
  - `app/legal/privacy.tsx:61`: `"Chỉ các thành viên được Chủ hộ gửi mã mời tham gia vào gia đình mới có thể xem được dữ liệu, tùy theo phân quyền vai trò (Bố/Mẹ, Con cái, Người giúp việc)."`
  - `app/legal/terms.tsx:27`: `"Người tạo hồ sơ nhà (Chủ hộ) có toàn quyền phân quyền cho các thành viên (Bố/Mẹ, Con cái, Người giúp việc)."`
  - `app/legal/terms.tsx:47`: `"Chủ hộ có quyền xuất toàn bộ dữ liệu hoặc yêu cầu xóa vĩnh viễn hồ sơ nhà và toàn bộ dữ liệu liên quan khỏi hệ thống máy chủ của HAMI bất kỳ lúc nào."`
- **Quy tắc ánh xạ chuẩn hóa (Reconciliation Rule)**:
  - Các cụm từ trong `privacy.tsx` và `terms.tsx` là **ngôn ngữ đời thường minh họa đối tượng trong gia đình Việt**, không phải mã role riêng biệt trong DB/API. Hệ thống ánh xạ 100% về đúng 3 vai trò kỹ thuật chuẩn:
    1. `"Chủ hộ"` (người tạo hồ sơ nhà, toàn quyền quản trị và xóa dữ liệu hộ) $\rightarrow$ **`owner`** (`Quản lý chính`).
    2. `"Bố/Mẹ"` (khi được phân quyền đồng quản lý ngân sách, chi tiêu, mục tiêu chung) $\rightarrow$ **`finance`** (`Quản lý chi tiêu`) hoặc đồng **`owner`** nếu được trao quyền quản trị cao nhất (lưu ý về mặt thanh toán gói cước, mỗi hộ chỉ có đúng **1 `primary_owner_user_id`** làm chủ thể billing).
    3. `"Con cái"`, `"Người giúp việc"` (hoặc thành viên khác chỉ xem và cập nhật kho đồ dùng/việc nhà) $\rightarrow$ **`member`** (`Thành viên`).
  - **Hành động đồng bộ**: Cập nhật văn bản hiển thị tại `app/legal/privacy.tsx:61` và `app/legal/terms.tsx:27,47` để chú thích tên role chính thức (`Quản lý chính`, `Quản lý chi tiêu`, `Thành viên`), loại bỏ sự sai lệch giữa giao diện pháp lý và giao diện phân quyền.

---

## 3. Layer 2 — 3 Công tắc Quyền riêng tư & Kiểm soát AI (`PDF p.2`)

Tại màn hình **`Dữ liệu HAMI đã học`** (`Tài liệu mô tả dự án  (1).pdf`, trang 2, mục `Quyền truy cập` — chưa được lập trình trong `app/`), HAMI quy định đúng **3 công tắc boolean ở cấp hộ gia đình** (`household_privacy_settings`):

| # | Tên cột / Key hệ thống | Nhãn UI (`PDF p.2`) | Giá trị mặc định | Quyền thay đổi | Mục đích kiểm soát |
|---|---|---|---|---|---|
| **1** | `owner_view_all` | **Quản lý chính xem tất cả** | `true` (**ON**) | Chỉ `owner` | Quyết định liệu `owner` có được xem chi tiết các bản ghi giao dịch gắn cờ riêng tư (`is_private = true`), hội thoại AI cá nhân và `ai_learned_facts` phạm vi cá nhân của thành viên khác hay không. |
| **2** | `member_view_detailed_expense` | **Thành viên xem chi tiêu chi tiết** | `false` (**OFF**) | Chỉ `owner` | Quyết định liệu `member` có được phép đọc (`GET` read-only) danh sách giao dịch chi tiết, giá từng món trong hóa đơn/kho/xe, biểu đồ danh mục, dự báo tháng tới, cảnh báo vượt dự báo, kịch bản what-if và hiệu quả lời khuyên hay không. |
| **3** | `use_receipts_for_recommendations` | **Dùng hóa đơn để cải thiện gợi ý** | `false` (**OFF**) | Chỉ `owner` | Quyết định liệu AI Pipeline có được phép học thói quen tiêu dùng từ metadata các hóa đơn đã xác nhận (`tên món, đơn giá, cửa hàng, tần suất`) để sinh gợi ý/anomaly hay không. Ảnh hóa đơn gốc **luôn xóa sau OCR** (`Sprint 2/03`) bất kể công tắc này bật hay tắt. |

### 3.1. Ma trận Thực thi Runtime của 3 Công tắc

| Công tắc & Trạng thái | Vai trò chịu tác động | API Endpoints bị ảnh hưởng | Thay đổi ở Response Fields / Aggregations | Thay đổi ở AI Pipeline & Prompts | Thay đổi ở UI Screens |
|---|---|---|---|---|---|
| **`owner_view_all = true`** *(Mặc định)* | `owner` | `GET /finance/transactions`, `GET /finance/goals/:id`, `GET /family/ai-memories`, `GET /ask-hami/conversations`, `GET /inventory/items` | `owner` nhận toàn bộ bản ghi trong `household_id`, bao gồm `added_by`, `unit_price`, đóng góp từng thành viên và mọi `ai_learned_facts`. | Context AI của `owner` được truy vấn toàn bộ dữ liệu chi tiêu, kho và learned facts cấp hộ. | Hiển thị đầy đủ danh sách, nhãn người thêm (`+ Mạnh thêm`, `+ Trang thêm`) và toàn bộ thẻ ở `Dữ liệu HAMI đã học`. |
| **`owner_view_all = false`** | `owner` *(và luôn áp dụng chặn `is_private=true` người khác với `finance`)* | `GET /finance/transactions`, `GET /ask-hami/conversations`, `GET /family/ai-memories` | Các giao dịch gắn `is_private = true`, lịch sử chat `ask_hami_conversations` của user khác, và `ai_learned_facts` (`scope = 'personal'`) của thành viên khác bị **lọc bỏ** khỏi chi tiết đối với `owner` (đồng thời `finance` **không bao giờ** xem được `is_private = true` của thành viên khác bất kể công tắc `owner_view_all` bật hay tắt); `total_expense` của hộ vẫn cộng gộp phần tiền riêng tư vào dòng tổng ẩn danh (`"Chi tiêu riêng tư thành viên"`), không lộ tên món hay người tạo. | Prompt AI của `owner` **không** nạp nội dung hội thoại, giao dịch `is_private = true` hoặc learned facts cá nhân của người khác; chỉ dùng tổng ngân sách hộ và kho chung. | `owner` vẫn thấy tổng ngân sách hộ & kho chung, không thấy nội dung chi tiêu riêng tư hay thói quen/hội thoại cá nhân của thành viên khác. |
| **`member_view_detailed_expense = false`** *(Mặc định)* | `member` | `GET /finance/overview`, `GET /finance/transactions`, `GET /finance/categories`, `GET /finance/forecast`, `GET /finance/overspending-alert`, `GET /finance/events`, `GET /finance/scenarios`, `GET /finance/advice-impact`, `GET /inventory/items`, `GET /assets/*` | - Trả `403 RBAC_PRIVACY_RESTRICTED` cho `/finance/transactions` (khi không truyền `?scope=personal`), `/categories`, `/forecast`, `/overspending-alert`, `/events`, `/scenarios`, `/advice-impact`.<br>- Riêng `GET /finance/transactions?scope=personal` (hoặc `mine_only=true`) **vẫn cho phép** `member` đọc các giao dịch cá nhân (`scope = 'personal'`, `is_private = true`) do chính `created_by_user_id = current_user.id` tạo (từ nhập tay, quét hóa đơn hoặc đổ xăng cá nhân).<br>- Tại `GET /finance/overview` (và thẻ `Tháng này` ở Trang chủ): chỉ trả trạng thái kế hoạch hoặc ẩn số chi tiết (`amount_masked: true`, tuyệt đối không trả `transactions[]` của hộ).<br>- Tại Kho nhà, Tài sản, Xe: trường `price`, `purchase_price`, `totalValue`, số tiền đổ xăng cấp hộ (`850.000đ`) trả `null` kèm `hidden_by_privacy_policy: true` (riêng giao dịch đổ xăng `scope = 'personal'` do chính `member` tạo vẫn xem lại được qua `?scope=personal`). | Khi `member` hỏi Hỏi HAMI (`text-chat`, `voice-listening`, `purchase-advice-input`), RAG Retriever **chỉ nạp Kho nhà & Tài sản**, **cấm** trích xuất thu nhập (`30 triệu`), số dư khả dụng hoặc giao dịch hộ gia đình. | Tab `Tài chính` của `member` hiển thị banner giới hạn quyền (`"Quản lý chính đã giới hạn quyền xem chi tiêu chi tiết"`) và chỉ hiện `Mục tiêu chung` đang hoạt động của hộ (kèm nhật ký cá nhân nếu có); Trang chủ ẩn con số tiền chi tiết của hộ. |
| **`member_view_detailed_expense = true`** | `member` | Cùng nhóm endpoint `GET` nêu trên | Mở khóa quyền **chỉ đọc (`GET`)** cho `member` tại màn tổng quan, giao dịch, danh mục, dự báo, cảnh báo, hiệu quả lời khuyên và trường giá tiền ở Kho/Tài sản/Xe. Mọi thao tác ghi/sửa/xóa tài chính hộ vẫn bị chặn tại `RoleGuard`. | AI Chat cho phép `member` đọc số dư khả dụng và cơ cấu chi tiêu hộ để tham khảo, nhưng vẫn chặn `member` phê duyệt kế hoạch (`action-approval`). | `member` xem được các màn hình chi tiêu trong tab `Tài chính`, nhưng các nút hành động tài chính hộ (`+ Giao dịch hộ`, `+ Tạo mục tiêu`, `Áp dụng kịch bản`, `Cập nhật dự báo`) bị ẩn/vô hiệu hóa. |
| **`use_receipts_for_recommendations = false`** *(Mặc định)* | Toàn bộ hộ (`owner`, `finance`, `member`) | `POST /inventory/receipt-scans/:id/confirm`, `GET /family/ai-memories`, AI recommendation worker | Món kho và giao dịch (nếu user chọn đồng bộ) lưu bình thường; trường `eligible_for_ai_learning = false` trên `receipt_scans`. | - Worker OCR bóc tách JSON cho `receipt-review` rồi **xóa cứng ảnh gốc ngay lập tức**.<br>- **Không** chạy job trích xuất thói quen từ hóa đơn vào `ai_learned_facts` và không đưa dòng hàng hóa đơn vào mô hình gợi ý mua sắm / kịch bản tiết kiệm. | Công tắc ở trạng thái OFF; quét hóa đơn chỉ cập nhật Kho nhà & giao dịch sau xác nhận, không phát sinh thẻ insight mới từ hóa đơn. |
| **`use_receipts_for_recommendations = true`** | Toàn bộ hộ (`owner`, `finance`, `member`) | `POST /inventory/receipt-scans/:id/confirm`, `GET /family/ai-memories`, AI recommendation & anomaly worker | `receipt_scans.eligible_for_ai_learning = true`; chỉ giữ metadata có cấu trúc đã được user xác nhận (`tên hàng, danh mục, giá, cửa hàng, ngày mua`); **ảnh gốc vẫn bị xóa cứng ngay sau OCR**. | Worker phân tích metadata hóa đơn để: (1) đề xuất candidate `ai_learned_facts` ở trạng thái **`Cần xác nhận`** (tuân thủ `Sprint 3/07`: `"HAMI sẽ không tự ghi nhớ nếu bạn chưa đồng ý"`), (2) tăng độ chính xác phát hiện mua lặp (`PDF p.4`), (3) cá nhân hóa gợi ý tiết kiệm. | Công tắc ở trạng thái ON; xuất hiện các thẻ đề xuất mới ở mục `"Những điều HAMI đã học về bạn"` kèm badge `Cần xác nhận` để user sửa/duyệt/xóa. |

---

## 4. Layer 3 — Ma trận Quyền lợi Gói cước (Subscription Entitlements)

Dữ liệu quyền lợi và hạn mức trích xuất chính xác 100% từ 6 dòng so sánh trong `app/subscription/upgrade.tsx:29-79, 200-211` và `src/context/SubscriptionContext.tsx:3-43`:

| Thuộc tính Entitlement | `free` (**Miễn phí**) | `pro` (**HAMI Pro**) | `family` (**Hộ gia đình** — *Phổ biến*) | Phạm vi áp dụng (Scope) |
|---|---|---|---|---|
| **Giá gói** (`upgrade.tsx:200-211`) | `0đ` | `89.000đ/tháng` | `499.000đ/năm` | Store IAP (App Store / Google Play) |
| **`max_households`** (`Hồ sơ nhà`) | `1` nhà | `3` nhà | Không giới hạn (`NULL`) | **Account-level (`user_subscriptions`)**: Tổng số hồ sơ nhà có `primary_owner_user_id = user_id` |
| **`max_members`** (`Thành viên`) | `1` người | `1` người | Đến `6` người | **Household-level**: Tổng `active_members + pending_invites` trong từng `household_id`, lấy theo gói của `primary_owner_user_id` của hộ đó |
| **`receipt_scans_per_month`** (`Quét hóa đơn`) | Tối đa `10`/tháng | Tối đa `100`/tháng | Không giới hạn (`NULL`) | **Household-level**: Áp dụng độc lập theo từng `household_id` (gói của `primary_owner_user_id`), reset ngày 01 hàng tháng (`Asia/Ho_Chi_Minh`) hoặc theo chu kỳ billing |
| **`ai_forecast_enabled`** (`AI dự báo chi tiêu`) | `false` (`—`) | `true` (`✔`) | `true` (`✔`) | **Household-level**: Áp dụng cho `household_id` theo gói của `primary_owner_user_id` — mở khóa `next-month-forecast`, `overspending-alert`, `special-event` impact, `savings-scenarios` |
| **`purchase_advice_per_month`** (`Tư vấn mua sắm`) | Tối đa `3` gợi ý/tháng | Không giới hạn (`NULL`) | Không giới hạn (`NULL`) | **Household-level**: Số phiên `purchase-advice-input -> ai-analyzing` hoàn tất trong tháng tại `household_id` (theo gói của `primary_owner_user_id`) |
| **`max_shared_goals`** (`Mục tiêu chung`) | `0` (`—`) | Tối đa `3` mục tiêu | Không giới hạn (`NULL`) | **Household-level**: Số `shared_goals` `active` trong `household_id` (theo gói của `primary_owner_user_id`) |

### 4.1. Nguyên tắc Phân tách RBAC (Layer 1) với Entitlement (Layer 3), Kiến trúc Gắn kết 2 lớp & Chuẩn hóa Prototype

1. **Tách biệt rõ chủ thể quyền (RBAC) và chủ thể thanh toán (Subscription Binding 2 lớp)**:
   - **RBAC (Layer 1)** trả lời *"Vai trò của thành viên trong hộ có được phép bấm hành động này không?"*.
   - **Entitlement (Layer 3)** trả lời *"Tài khoản / Hộ gia đình hiện tại có gói cước và hạn mức cho phép chạy tính năng này không?"*.
   - **Lớp 1 — `user_subscriptions` (Account-level, không có `household_id`)**: Lưu giao dịch và trạng thái IAP (`apple` / `google`) của **chủ tài khoản (`user_id`)**, quyết định `max_households` mà user đó được phép tạo/sở hữu làm `primary_owner` (`free`: 1, `pro`: 3, `family`: ∞) và cấp **Plan Entitlement** gắn với `user_id` đó.
   - **Lớp 2 — Household Entitlement Binding (`households.primary_owner_user_id`)**: Mỗi `household` có thể có nhiều đồng `owner` quản trị nghiệp vụ, nhưng **chỉ có đúng 1 `primary_owner_user_id` (billing owner)** chịu trách nhiệm gói cước của hộ. Toàn bộ 5 hạn mức cấp hộ (`max_members`, `receipt_scans_per_month`, `ai_forecast_enabled`, `purchase_advice_per_month`, `max_shared_goals`) được tính độc lập theo từng `household_id` dựa trên gói hiệu lực của `primary_owner_user_id` của hộ đó (ví dụ: 1 user gói `pro` tạo 3 hộ làm `primary_owner` thì cả 3 hộ đều hưởng quota `pro` độc lập theo tháng/hộ; khi chuyển giao `primary_owner` sang người khác theo Edge Case 1, hộ kế thừa gói của `primary_owner` mới và áp dụng quy tắc hạ cấp tại Edge Case 3 nếu gói mới thấp hơn).
   - **Giải quyết xung đột Checkout cá nhân vs Hộ gia đình (Không còn deadlock nâng cấp)**: Bất kỳ user nào (`Non-HH`, `owner`, `finance`, `member`) đều có quyền mua/nâng cấp/hủy/khôi phục gói IAP (`pro` hoặc `family`) **cho tài khoản cá nhân của chính mình** (nhằm mở khóa quyền tạo tối đa 3 hoặc ∞ hộ mới làm `primary_owner`). Riêng thao tác áp dụng hoặc thay đổi gói cước gắn lên một **hộ đang hoạt động (Billing Binding)** chỉ dành cho **`primary_owner`** của hộ đó; việc `finance` hay `member` mua `pro`/`family` cho tài khoản cá nhân không tự động nâng cấp hộ của `owner` khác.
   - Muốn mời từ thành viên thứ 2 trở lên (tối đa 6 thành viên), hộ bắt buộc phải có `primary_owner` đang giữ gói `family` (`Hộ gia đình — 499.000đ/năm`).
2. **Xử lý bất nhất trong Prototype (`SubscriptionContext.tsx` & `checkout.tsx`)**:
   - Trong prototype, `src/context/SubscriptionContext.tsx:16` mặc định khởi tạo `currentPlan = 'pro'` (giới hạn `1` thành viên theo `app/subscription/upgrade.tsx:41`), nhưng `src/context/HouseholdContext.tsx:61-86` lại có sẵn **3 thành viên** (`Mạnh`, `Trang`, `Bé An`).
   - Đồng thời, `app/subscription/checkout.tsx:37` hardcode `upgradePlan('pro')` dù người dùng chọn `'family'` tại `app/subscription/upgrade.tsx:125`.
   - **Quy tắc chuẩn Production**: Tài khoản mới khởi tạo ở gói `free` (`1 nhà, 1 thành viên`); `checkout.tsx` nhận tham số `plan` (`pro` hoặc `family`) và chỉ kích hoạt entitlement sau khi Backend verify biên lai IAP với Apple/Google thành công.

---

## 5. Ma trận Phân quyền Đầy đủ trên Toàn bộ 9 Phân hệ

**Ký hiệu sử dụng trong bảng**:
- **✅**: Được phép thực hiện đầy đủ trên phạm vi `household_id`.
- **👤**: Chỉ được phép trên bản ghi do chính mình tạo / thuộc về mình (Record-level ownership).
- **🔒(L2)**: Phụ thuộc Layer 2 Toggle (ghi rõ điều kiện công tắc ở cột ghi chú).
- **💎(L3)**: Phụ thuộc Layer 3 Plan / Quota (ghi rõ điều kiện gói/hạn mức ở cột ghi chú).
- **❌**: Bị từ chối (`403`).
- **Non-HH**: Người dùng đã đăng nhập nhưng chưa thuộc gia đình nào.

### Phân hệ 1: Onboarding & Authentication (`(onboarding)/*`, Auth/Join)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **1.1** | Đăng ký / Đăng nhập (OAuth2, OTP) / Refresh Token / Đăng xuất | `welcome.tsx:99-105` (`"Tôi đã có tài khoản"`) | ✅ | ✅ | ✅ | ✅ | Chỉ qua `AuthGuard`; gắn với `user_id`. |
| **1.2** | Xem & cập nhật hồ sơ cá nhân (tên hiển thị, avatar) | `invite-roles.tsx:314-340` | ✅ | ✅ | ✅ | ✅ | `finance`/`member` chỉ sửa profile của chính mình; `owner` có thể chỉnh tên/avatar thành viên trong hộ. |
| **1.3** | Tạo hồ sơ gia đình mới (`Create Household`) | `create-or-join.tsx:71`, `household-profile.tsx` | ✅ | ✅ | ✅ | ✅ | 💎(L3): Tổng số hộ do `user_id` làm `primary_owner` <= `max_households` (`free`: 1, `pro`: 3, `family`: không giới hạn). Người tạo mặc định là `primary_owner` và hộ mới thừa hưởng Plan Entitlement từ `user_subscriptions` của người tạo. |
| **1.4** | Tham gia gia đình bằng mã mời / link mời (`HAMI26`) | `create-or-join.tsx:103`, `Sprint 1/03, 05` | ✅ | ✅ | ✅ | ✅ | 💎(L3): Tổng thành viên + lời mời chờ của hộ đích < `max_members` (`free`/`pro`: 1 -> chặn; `family`: 6). |
| **1.5** | Xem thông tin hồ sơ ngôi nhà (`familyName`, `houseType`, `floors`, `location`, `areas`) | `household-profile.tsx`, `(tabs)/family.tsx` | ❌ | ✅ | ✅ | ✅ | Mọi thành viên `active` trong hộ đều xem được. |
| **1.6** | Cập nhật thông tin hồ sơ ngôi nhà (`familyName`, `houseType`, `floors`, `location`) | `household-profile.tsx:173-280` | ❌ | ✅ | ❌ | ❌ | Chỉ `owner` được sửa cấu trúc hồ sơ hộ gia đình. |
| **1.7** | Quản lý khu vực trong nhà (`areas`: thêm/xóa `Phòng khách`, `Nhà bếp`, `Phòng ngủ`) | `household-profile.tsx:283-314`, `(tabs)/family.tsx:254-281` | ❌ | ✅ | ✅ *(thêm)* / ❌ *(xóa)* | ❌ | `owner` toàn quyền thêm/xóa; `finance` có thể thêm khu vực khi khai báo tài sản/kho; `member` chọn từ danh sách có sẵn. |

### Phân hệ 2: Trang chủ & Phát hiện thay đổi bất thường (`(tabs)/index.tsx`, `PDF p.4`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **2.1** | Xem Trang chủ: lời chào ngữ cảnh & danh sách việc `"Hôm nay"` | `(tabs)/index.tsx:52-152`, `Sprint 1/06` | ❌ | ✅ | ✅ | ✅ *(lọc mục tài chính)* | `member` thấy việc Kho nhà & Bảo dưỡng; mục hóa đơn tài chính (`"Tiền điện chưa thanh toán"`) ẩn số tiền chi tiết nếu `member_view_detailed_expense = false`. |
| **2.2** | Xem thẻ tóm tắt chi tiêu `"Tháng này"` & nhận định AI trên Trang chủ | `(tabs)/index.tsx:155-213`, `Sprint 1/06` | ❌ | ✅ | ✅ | 🔒(L2) | 🔒(L2): Nếu `member_view_detailed_expense = false`, ẩn số tiền chi tiết (`8,4 triệu`, `6,6 triệu`) hoặc trả trạng thái masked; mở đọc khi `true`. |
| **2.3** | Xem thẻ cảnh báo `"HAMI nhận thấy một thay đổi"` (mua lặp bất thường) | `PDF p.4` | ❌ | ✅ | ✅ | 👤 *(món mình thao tác)* | Cảnh báo gắn đồ dùng kho; nếu chứa chi phí chi tiết, `member` cần `member_view_detailed_expense = true`. |
| **2.4** | Trả lời, chọn `"Ghi nhớ câu trả lời cho lần sau"` hoặc `"Bỏ qua"` cảnh báo bất thường | `PDF p.4` | ❌ | ✅ | ✅ | 👤 *(phản hồi ngữ cảnh đồ dùng)* | Lưu 4 lựa chọn lý do (`Nhà có khách`, `Đang khuyến mãi`, `Nhu cầu tăng`, `Không đúng`); chỉ ghi vào `ai_learned_facts` khi checkbox `"Ghi nhớ câu trả lời cho lần sau"` được xác nhận. |

### Phân hệ 3: Gia đình, Phân quyền & Dữ liệu HAMI đã học (`(tabs)/family.tsx`, `invite-roles.tsx`, `PDF p.2`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **3.1** | Xem danh sách thành viên & vai trò trong gia đình | `(tabs)/family.tsx:206-251`, `Sprint 1/05` | ❌ | ✅ | ✅ | ✅ | Mọi thành viên trong hộ xem được tên, avatar, vai trò của các thành viên cùng hộ. |
| **3.2** | Xem / Sao chép / Chia sẻ mã mời & link mời (`HAMI26`) | `invite-roles.tsx:173-214`, `(tabs)/family.tsx:175-202` | ❌ | ✅ | ❌ | ❌ | Chỉ `owner` kiểm soát việc phát tán mã mời (`legal/privacy.tsx:61`: `"được Chủ hộ gửi mã mời"`). |
| **3.3** | Xoay vòng (Rotate) / Thu hồi (Revoke) mã mời gia đình | `invite-roles.tsx:185` | ❌ | ✅ | ❌ | ❌ | Chỉ `owner` được rotate hoặc revoke mã mời đang hoạt động. |
| **3.4** | Thêm thành viên / Gửi lời mời kèm gán vai trò | `invite-roles.tsx:81-94`, `(tabs)/family.tsx:95-108` | ❌ | ✅ | ❌ | ❌ | 💎(L3): Chặn ngay nếu đạt trần `max_members` (`free`/`pro`: 1, `family`: 6). |
| **3.5** | Thay đổi vai trò thành viên (`owner` / `finance` / `member`) | `invite-roles.tsx:344-396`, `(tabs)/family.tsx:341-393` | ❌ | ✅ | ❌ | ❌ | Chặn giáng cấp nếu là `owner` cuối cùng của hộ (`RBAC_LAST_OWNER_PROTECTED`). |
| **3.6** | Xóa thành viên khỏi gia đình / Tự rời gia đình (`Leave Household`) | `invite-roles.tsx:96-103`, `(tabs)/family.tsx:110-117` | ❌ | ✅ *(xóa người khác / rời nếu còn owner khác)* | 👤 *(chỉ tự rời)* | 👤 *(chỉ tự rời)* | `owner` cuối cùng không được xóa chính mình hoặc tự rời; `finance`/`member` chỉ tự rời chính mình. |
| **3.7** | Bật / Tắt 3 công tắc `"Quyền truy cập"` (`owner_view_all`, `member_view_detailed_expense`, `use_receipts_for_recommendations`) | `PDF p.2` | ❌ | ✅ | ❌ | ❌ | Chỉ `owner` được thay đổi cấu hình quyền riêng tư và quyền AI của hộ. |
| **3.8** | Xem danh sách `"Những điều HAMI đã học về bạn"` | `PDF p.2` | ❌ | ✅ / 🔒(L2) | 👤 *(của mình + chung)* | 👤 *(của mình)* | 🔒(L2): Nếu `owner_view_all = true`, `owner` xem toàn bộ facts của hộ; nếu `false`, `owner` chỉ xem fact của mình và fact chung hộ, không xem fact riêng tư của thành viên khác. |
| **3.9** | Sửa / Xác nhận / Xóa từng mục `"Những điều HAMI đã học"` | `PDF p.2` (bút chì, thùng rác, badge `Đã xác nhận`/`Cần xác nhận`) | ❌ | ✅ *(trong phạm vi xem)* | 👤 *(của mình + chung)* | 👤 *(của chính mình)* | Tôn trọng `owner_view_all`: nếu `false`, `owner` không sửa/xóa fact cá nhân của thành viên khác. |
| **3.10** | Xuất & Tải dữ liệu (`"Xem và tải dữ liệu của tôi"`) | `PDF p.2`, `legal/terms.tsx:45-47` | ❌ | ✅ *(toàn bộ dữ liệu hộ + cá nhân)* | 👤 *(dữ liệu cá nhân của mình)* | 👤 *(dữ liệu cá nhân của mình)* | Theo `terms.tsx:47`, chỉ `owner` xuất toàn bộ dữ liệu hồ sơ nhà; thành viên khác chỉ xuất bản sao dữ liệu do mình tạo. |
| **3.11** | Xóa dữ liệu AI đã học (`"Xóa dữ liệu đã học"`) / Xóa vĩnh viễn hồ sơ nhà | `PDF p.2`, `legal/terms.tsx:45-47` | ❌ | ✅ *(xóa AI memory hộ hoặc xóa vĩnh viễn hộ)* | 👤 *(chỉ xóa AI memory cá nhân)* | 👤 *(chỉ xóa AI memory cá nhân)* | Xóa dữ liệu đã học không làm mất sổ chi tiêu hay kho nhà; xóa vĩnh viễn hồ sơ nhà chỉ dành riêng cho `owner`. |

### Phân hệ 4: Kho nhà & 5 Phương thức nhập liệu (`(tabs)/inventory.tsx`, `app/inventory/*`, `Sprint 2/01-08`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **4.1** | Xem tổng quan Kho nhà (4 nhóm: Thực phẩm, Vật tư, Thiết bị, Xe; Cần chú ý; % cập nhật) & Tìm kiếm | `(tabs)/inventory.tsx:55-350`, `Sprint 2/01` | ❌ | ✅ | ✅ | ✅ *(ẩn giá nếu L2 OFF)* | 🔒(L2): Trường `price` của món đồ bị ẩn (`null`) với `member` khi `member_view_detailed_expense = false`. |
| **4.2** | Quét hóa đơn OCR & Xác nhận hóa đơn (`receipt-scanner` -> `receipt-review`) | `receipt-scanner.tsx`, `receipt-review.tsx`, `Sprint 2/03-04` | ❌ | ✅ | ✅ | ✅ *(cập nhật kho; nếu ghi chi tiêu chỉ tạo `scope='personal'`)* | 💎(L3): Trừ `1` lượt từ `receipt_scans_per_month` (`free`: 10, `pro`: 100, `family`: ∞).<br>🔒(L2): `use_receipts_for_recommendations` kiểm soát trích xuất insight AI; ảnh gốc **luôn xóa sau OCR**. Khi `member` bật tùy chọn đồng bộ chi tiêu, hệ thống chỉ tạo giao dịch cá nhân (`scope = 'personal'`, `is_private = true`, `created_by_user_id = current_user.id`), tuyệt đối không ghi vào ngân sách hộ (`scope = 'household'`). |
| **4.3** | Quét mã vạch (`barcode-scanner`), Nhận diện ảnh (`image-recognition`), Giọng nói (`voice-input`), Nhập thủ công (`manual-entry`) | `barcode-scanner.tsx`, `image-recognition.tsx`, `voice-input.tsx`, `manual-entry.tsx`, `Sprint 2/05-08` | ❌ | ✅ | ✅ | ✅ | Mọi thành viên trong hộ đều đóng góp cập nhật Kho nhà (`"HAMI chỉ lưu sau khi bạn xác nhận"`). |
| **4.4** | Tăng/giảm số lượng, đánh dấu `"Đã dùng hết"`, `"+ Mua thêm"`, cập nhật món đồ | `(tabs)/inventory.tsx:212-244` | ❌ | ✅ | ✅ | ✅ *(cập nhật kho; mua thêm nếu ghi sổ chỉ tạo `scope='personal'`)* | `owner`/`finance` có thể đồng bộ phát sinh mua mới sang giao dịch hộ (`scope = 'household'`); `member` luôn cập nhật được số lượng kho và nếu tùy chọn ghi sổ thì chỉ tạo giao dịch `scope = 'personal'` (`is_private = true`) của chính mình. |
| **4.5** | Xóa món đồ khỏi Kho nhà | `(tabs)/inventory.tsx:85-98, 238-243` | ❌ | ✅ | ✅ | 👤 *(món mình thêm hoặc đồ tiêu hao `food`/`supplies`)* | `member` không được xóa tùy tiện bản ghi thuộc nhóm `devices` hoặc `vehicles`. |

### Phân hệ 5: Tài sản, Bảo trì & Xe của gia đình (`app/assets/*`, `PDF p.1`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **5.1** | Xem danh sách tài sản (`Đồ điện`, `Nội thất`, `Xe`), tìm kiếm, xem chi tiết | `assets/index.tsx`, `assets/detail.tsx` | ❌ | ✅ | ✅ | ✅ *(ẩn giá trị nếu L2 OFF)* | 🔒(L2): `purchase_price`, `totalValue` (`186 triệu`) và chứng từ giá trị ẩn với `member` khi `member_view_detailed_expense = false`. |
| **5.2** | Thêm mới / Chỉnh sửa / Xóa tài sản cố định (`asset`) | `assets/add.tsx`, `assets/detail.tsx` | ❌ | ✅ | ✅ | ❌ | Tác động trực tiếp tổng giá trị tài sản hộ -> chỉ `owner` và `finance`. |
| **5.3** | Xem lịch bảo trì thiết bị & xe (`Sắp tới`, `Đã hoàn thành`) | `assets/maintenance.tsx` | ❌ | ✅ | ✅ | ✅ | Mọi thành viên xem được lịch nhắc bảo trì trong nhà. |
| **5.4** | Tạo/sửa/xóa lịch bảo trì & Đánh dấu hoàn thành bảo trì | `assets/maintenance.tsx:58-73, 166-177` | ❌ | ✅ | ✅ | ✅ *(chỉ đánh dấu hoàn thành)* / ❌ *(CRUD lịch)* | `member` đánh dấu hoàn thành việc được nhắc; `owner`/`finance` quản lý toàn bộ lịch bảo trì. |
| **5.5** | Xem phân tích AI `"Sửa hay thay?"` & chọn phương án (`Xem phương án thay thế` / `Đặt lịch sửa`) | `assets/repair-or-replace.tsx` | ❌ | ✅ | ✅ | 🔒(L2) *(chỉ xem nếu L2 ON, không ra quyết định)* | Liên quan chi phí lớn (`3,2 triệu` vs `8,5 triệu`) -> chỉ `owner` & `finance` được quyết định sửa hay thay. |
| **5.6** | Xem thông tin `"Xe của gia đình"` (Odo, Đăng kiểm, Bảo hiểm, cảnh báo km, timeline) | `assets/vehicle.tsx`, `PDF p.1` | ❌ | ✅ | ✅ | ✅ *(ẩn số tiền đổ xăng nếu L2 OFF)* | 🔒(L2): Giá tiền `850.000đ` trong timeline đổ xăng ẩn với `member` khi `member_view_detailed_expense = false`. |
| **5.7** | Ghi nhận đổ xăng / Cập nhật Odo (km) | `assets/vehicle.tsx:58-67`, `PDF p.1` | ❌ | ✅ | ✅ | ✅ *(nhập Odo/đổ xăng; nếu ghi chi tiêu chỉ tạo `scope='personal'`)* | Luôn cập nhật Odo & lịch sử xe. Nếu bật đồng bộ giao dịch tài chính: `owner`/`finance` tạo giao dịch `scope = 'household'`, còn `member` chỉ tạo giao dịch cá nhân (`scope = 'personal'`, `is_private = true`, `created_by_user_id = current_user.id`) và luôn xem lại được số tiền đổ xăng cá nhân của chính mình qua `?scope=personal` (quy tắc ẩn số tiền ở Row 5.6 chỉ che dữ liệu chi tiêu cấp hộ và của thành viên khác khi `member_view_detailed_expense = false`). |

### Phân hệ 6: Hỏi HAMI AI (`(tabs)/ask-hami.tsx`, `app/ask-hami/*`, `Sprint 3/01-09`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **6.1** | Hỏi đáp AI bằng văn bản (`text-chat`) hoặc giọng nói (`voice-listening`) | `ask-hami.tsx`, `text-chat.tsx`, `voice-listening.tsx`, `Sprint 3/01-03` | ❌ | ✅ | ✅ | ✅ *(giới hạn RAG data)* | 🔒(L2): Khi `member_view_detailed_expense = false`, RAG cấm truy xuất thu nhập, số dư, giao dịch hộ vào câu trả lời cho `member`. |
| **6.2** | Xem lịch sử hội thoại Hỏi HAMI | `ask-hami.tsx:49-55`, `text-chat.tsx` | ❌ | ✅ / 👤 *(tùy L2)* | 👤 | 👤 | 🔒(L2): Hội thoại gắn với `user_id`; khi `owner_view_all = false`, `owner` chỉ xem lịch sử của chính mình. |
| **6.3** | Tạo phiên tư vấn mua sắm (`purchase-advice-input`: `"Mua được không?"`) & Dừng phân tích (`ai-analyzing`) | `purchase-advice-input.tsx`, `ai-analyzing.tsx`, `Sprint 3/04-05` | ❌ | ✅ | ✅ | 🔒(L2) *(chỉ dùng nếu L2 ON)* | 💎(L3): Trừ `1` lượt từ `purchase_advice_per_month` (`free`: 3/tháng; `pro`/`family`: ∞).<br>🔒(L2): Phân tích dựa trên ngân sách & hóa đơn chưa trả -> chặn `member` khi `member_view_detailed_expense = false`. |
| **6.4** | Xem kết quả (`advice-result`), Trả lời/Bỏ qua làm rõ (`clarification`), Xem bằng chứng & độ tin cậy (`evidence-confidence`) | `advice-result.tsx`, `clarification.tsx`, `evidence-confidence.tsx`, `Sprint 3/06-08` | ❌ | ✅ / 👤 *(tùy L2)* | 👤 *(chỉ phiên của chính mình, trừ khi chủ phiên chia sẻ/gắn vào mục tiêu hộ)* | 👤 *(chỉ phiên của chính mình nếu L2 ON)* | Đồng bộ chặt với Row 6.2: khi `owner_view_all = false`, `owner` chỉ xem phiên của chính mình; `finance` chỉ xem phiên của chính mình trừ khi chủ phiên chia sẻ hoặc gắn vào mục tiêu hộ; `evidence` chứa số liệu ngân sách tháng & chi thiết yếu bị khóa với `member` khi `member_view_detailed_expense = false`. |
| **6.5** | Phê duyệt kế hoạch hành động (`action-approval`: đồng ý tạo mục tiêu & đặt lịch nhắc) | `action-approval.tsx:36-58`, `Sprint 3/09` | ❌ | ✅ | ✅ | ❌ | Tạo mục tiêu tài chính (`12 triệu`) và nhắc lịch hộ -> chỉ `owner` và `finance`; yêu cầu `agreed = true` (`AI_CONSENT_REQUIRED`) và 💎(L3) quota `max_shared_goals`. |

### Phân hệ 7: Tài chính gia đình, Dự báo, Sự kiện & What-If (`(tabs)/finance.tsx`, `app/finance/*` trừ Goals/Impact, `PDF p.3`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **7.1** | Xem Tổng quan Tài chính (`Thu nhập`, `Đã chi`, `Còn lại thực tế`, `Chi thiết yếu còn lại`, `Có thể sử dụng`) | `(tabs)/finance.tsx:116-187`, `Sprint 4/01` | ❌ | ✅ | ✅ | 🔒(L2) | 🔒(L2): `member` bị chặn (`403 RBAC_PRIVACY_RESTRICTED`) khi `member_view_detailed_expense = false`; chỉ đọc khi `true`. |
| **7.2** | Xem & Lọc danh sách Giao dịch (`transactions`: `Thực chi`, `Đã cam kết`, `Dự kiến`) | `finance/transactions.tsx`, `Sprint 4/02` | ❌ | ✅ / 🔒(L2) | ✅ *(giao dịch `scope='household'` + bản ghi cá nhân của chính mình; không xem `is_private=true` của người khác)* | 🔒(L2) / 👤 *(`?scope=personal` của chính mình)* | 🔒(L2): `finance` chỉ xem `transactions` có `scope = 'household'` (`is_private = false`) và bản ghi `created_by_user_id = current_user.id`, **không** xem `is_private = true` của thành viên khác; `owner` bị ẩn chi tiết `is_private = true` của người khác nếu `owner_view_all = false`; `member` bị chặn `scope = 'household'` khi `member_view_detailed_expense = false` nhưng luôn đọc được giao dịch cá nhân của chính mình qua `GET /finance/transactions?scope=personal`. |
| **7.3** | Thêm giao dịch thủ công (`+ Giao dịch`) | `finance/transactions.tsx:80-103` | ❌ | ✅ | ✅ | 👤 *(chỉ tạo `scope='personal'`, `is_private=true`, không sửa ngân sách hộ)* | `owner` & `finance` tạo giao dịch cấp hộ (`scope = 'household'`) hoặc cá nhân của chính mình (`scope = 'personal'`, `is_private = true`). |
| **7.4** | Sửa / Xóa giao dịch | `finance/transactions.tsx` | ❌ | ✅ *(hoặc 🔒 nếu private của người khác)* | ✅ *(giao dịch `scope='household'` hoặc do chính mình tạo)* | 👤 *(chỉ giao dịch `scope='personal'` do mình tạo)* | Tuân theo quy tắc sở hữu bản ghi tại Mục 6.1. |
| **7.5** | Xem Chi tiêu theo danh mục (`Tháng` / `Quý`, Donut chart, biến động) | `finance/spending-categories.tsx`, `Sprint 4/03` | ❌ | ✅ | ✅ | 🔒(L2) | 🔒(L2): Chỉ mở cho `member` khi `member_view_detailed_expense = true`. |
| **7.6** | Xem Dự báo tháng tới (`next-month-forecast`) & Cảnh báo vượt dự báo (`overspending-alert`) | `next-month-forecast.tsx`, `overspending-alert.tsx`, `PDF p.3`, `Sprint 4/04-05` | ❌ | ✅ | ✅ | 🔒(L2) | 💎(L3): Yêu cầu gói `pro` hoặc `family` (`ai_forecast_enabled = true`; `free` bị chặn).<br>🔒(L2): `member` cần `member_view_detailed_expense = true`. |
| **7.7** | Xem danh sách & tác động Sự kiện đặc biệt (`GET /finance/events`) | `finance/special-event.tsx`, `Sprint 4/06` | ❌ | ✅ | ✅ | 🔒(L2) | 🔒(L2): Khớp Mục 3.1 (`GET /finance/events`), `member` bị chặn `403 RBAC_PRIVACY_RESTRICTED` khi `member_view_detailed_expense = false` và chỉ đọc khi `true`. 💎(L3): Gắn với mô-đun dự báo (`pro`/`family`). |
| **7.8** | Tạo / Sửa / Xóa Sự kiện đặc biệt (`special-event`: `Khai trường`, `Sinh nhật`, `Sửa chữa`, `isYearly`) | `finance/special-event.tsx`, `Sprint 4/06` | ❌ | ✅ | ✅ | ❌ | 💎(L3): Gắn với mô-đun dự báo (`pro`/`family`); `member` không được chỉnh sửa kế hoạch tài chính hộ. |
| **7.9** | Xem & Áp dụng Kịch bản tiết kiệm (`savings-scenarios`: `Giảm mua sắm`, `Giảm ăn ngoài`, `Kết hợp`) | `finance/savings-scenarios.tsx`, `Sprint 4/07`, `PDF p.3` | ❌ | ✅ | ✅ | 🔒(L2) *(chỉ xem mô phỏng, không áp dụng)* | 💎(L3): Yêu cầu gói `pro` hoặc `family` (`ai_forecast_enabled = true`). Chỉ `owner`/`finance` bấm `"Áp dụng kịch bản này"`. |

### Phân hệ 8: Mục tiêu chung & Hiệu quả lời khuyên (`shared-goals.tsx`, `goal-detail.tsx`, `advice-impact.tsx`, `Sprint 4/08-10`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **8.1** | Xem danh sách Mục tiêu chung & Chi tiết tiến độ mục tiêu | `shared-goals.tsx`, `goal-detail.tsx`, `Sprint 4/08-09` | ❌ | ✅ | ✅ | ✅ *(xem toàn bộ mục tiêu chung đang hoạt động của hộ để có thể đóng góp)* | 💎(L3): Mở ở gói `pro` (tối đa `3` mục tiêu) và `family` (∞); gói `free` có `max_shared_goals = 0`. Khớp `SharedGoal` (`src/data/finance.ts:14-33`, không có trường `participants` riêng), mọi `member` xem được danh sách & tiến độ tổng các mục tiêu chung đang hoạt động của hộ để thực hiện đóng góp lần đầu ở 8.3; lịch sử đóng góp chi tiết của chính mình luôn hiển thị, còn chi tiết giao dịch đóng góp của thành viên khác chỉ hiển thị tổng tiến độ (trừ khi L2/thành viên cho phép). |
| **8.2** | Tạo mới / Chỉnh sửa / Xóa Mục tiêu chung (`+ Tạo mục tiêu chung mới`, `Điều chỉnh kế hoạch`) | `shared-goals.tsx:43-52`, `goal-detail.tsx:93-99` | ❌ | ✅ | ✅ | ❌ | 💎(L3): Kiểm tra số mục tiêu active < `max_shared_goals` (`free`: 0, `pro`: 3, `family`: ∞). Chỉ `owner` & `finance` tạo/sửa/xóa mục tiêu. |
| **8.3** | Đóng góp vào mục tiêu (`+ Góp vào quỹ`) | `goal-detail.tsx:70-79` | ❌ | ✅ | ✅ | ✅ *(chỉ góp dưới tên chính mình)* | 💎(L3): Mục tiêu active thuộc gói `pro`/`family`. `member` bị khóa trường người góp là chính mình; `owner`/`finance` có thể ghi nhận cho `"Quỹ chung"` hoặc thành viên. |
| **8.4** | Xem Hiệu quả lời khuyên HAMI (`advice-impact`) | `advice-impact.tsx`, `Sprint 4/10` | ❌ | ✅ | ✅ | 🔒(L2) | 🔒(L2): Hiển thị số tiền tiết kiệm/giảm chi ngoài kế hoạch (`1,3 triệu/tháng`) -> `member` cần `member_view_detailed_expense = true`. |

### Phân hệ 9: Thông báo, Pháp lý & Đăng ký HAMI Pro (`app/notifications/*`, `app/legal/*`, `app/subscription/*`)

| # | Thao tác nghiệp vụ | Nguồn (Screen / File) | Non-HH | `owner` | `finance` | `member` | Điều kiện Layer 2 / Layer 3 / Ghi chú |
|---|---|---|---|---|---|---|---|
| **9.1** | Xem danh sách thông báo (`all`, `financial`, `inventory`, `family`), đánh dấu đã đọc, xóa thông báo | `notifications/index.tsx` | 👤 *(chỉ xem thông báo tài khoản/lời mời cá nhân)* | ✅ | ✅ | ✅ *(lọc thông báo tài chính nhạy cảm nếu L2 OFF)* | Thông báo thuộc `user_id` người nhận; `Non-HH` chỉ xem thông báo cấp tài khoản/lời mời của chính mình (không có thông báo `household_id`); user chỉ đánh dấu đọc/xóa trên hộp thư của chính mình. |
| **9.2** | Cài đặt 6 tùy chọn thông báo (`overspendingAlert`, `sharedGoalUpdate`, `foodExpiryReminder`, `deviceMaintenance`, `aiInsights`, `quietHours`) | `notifications/settings.tsx` | ✅ *(cài đặt cá nhân)* | ✅ | ✅ | ✅ | Lưu cấu hình theo từng `user_id` trong hộ (ví dụ `quietHours` chỉ tắt chuông trên thiết bị của user đó). |
| **9.3** | Xem & Chấp nhận Điều khoản dịch vụ (`terms`) và Chính sách bảo mật (`privacy`) | `legal/terms.tsx`, `legal/privacy.tsx` | ✅ | ✅ | ✅ | ✅ | Khả dụng cho mọi user đã xác thực và màn onboarding. |
| **9.4** | Xem bảng so sánh gói cước (`upgrade.tsx`) & trạng thái gói hiện tại của hộ | `subscription/upgrade.tsx`, `manage.tsx` | ✅ *(bảng giá)* | ✅ | ✅ *(chỉ xem trạng thái gói hộ)* | ✅ *(chỉ xem trạng thái gói hộ)* | `finance` & `member` thấy trạng thái gói của hộ do `primary_owner` quản lý, đồng thời thấy gói cá nhân của chính tài khoản mình. |
| **9.5** | Thanh toán / Nâng cấp (`checkout`), Chuyển gói (`manage`), Hủy gia hạn (`cancelSubscription`), Khôi phục & Xem hóa đơn IAP | `subscription/checkout.tsx`, `manage.tsx` | ✅ *(mua gói cá nhân `pro` hoặc `family`)* | ✅ *(gói cá nhân; chỉ `primary_owner` đổi billing binding của hộ)* | ✅ *(chỉ gói cá nhân cho tài khoản mình)* / ❌ *(gói hộ)* | ✅ *(chỉ gói cá nhân cho tài khoản mình)* / ❌ *(gói hộ)* | Tách 2 lớp: (1) Checkout/Hủy/Khôi phục IAP cá nhân (`user_subscriptions`) mở cho mọi user (`Non-HH`, `owner`, `finance`, `member`) với cả `pro` và `family` để mở khóa quyền tạo 3 hoặc ∞ hộ mới làm `primary_owner` (không tự động nâng cấp hộ của `owner` khác); (2) Áp dụng/thay đổi gói cước gắn lên hộ đang hoạt động chỉ thuộc **`primary_owner`** của hộ đó. |

---

## 6. Quy tắc Sở hữu Bản ghi, Các Trường hợp Biên (Edge Cases) & Bảng Mã lỗi

### 6.1. Quy tắc Sở hữu cấp Bản ghi (Record-Level Ownership Rules)

1. **Giao dịch tài chính (`transactions`)**:
   - Giao dịch phạm vi hộ (`scope = 'household'`, `is_private = false`): `owner` và `finance` được xem, sửa, xóa.
   - Giao dịch riêng tư/cá nhân (`is_private = true` hoặc `scope = 'personal'`):
     - **`finance`**: Chỉ xem được `transactions` có `scope = 'household'` (hoặc `is_private = false`) và bản ghi do chính mình tạo (`created_by_user_id = current_user.id`); **KHÔNG bao giờ** xem được `is_private = true` của thành viên khác (kể cả khi `owner_view_all = true` hay `false`).
     - **Người tạo (`created_by_user_id`)**: Luôn được xem (`GET /finance/transactions?scope=personal`), sửa, xóa bản ghi `scope = 'personal'` của chính mình (bao gồm `member` ngay cả khi `member_view_detailed_expense = false`).
     - **`owner`**: Chỉ được xem chi tiết `is_private = true` của thành viên khác khi `owner_view_all = true` (nếu `false`, bị ẩn chi tiết bởi `PrivacyPolicyGuard` và chỉ gộp vào tổng ẩn danh `"Chi tiêu riêng tư thành viên"`).
2. **Đóng góp mục tiêu (`goal_contributions`)**:
   - `member` chỉ được tạo bản ghi đóng góp có `contributor_member_id = current_member.id`, không được góp mạo danh `Mạnh`, `Trang` hay `Quỹ chung` (khắc phục lỗi mở tự do trong `app/finance/goal-detail.tsx:57`).
   - Sửa/xóa lịch sử đóng góp đã xác nhận chỉ do `owner` hoặc `finance` thực hiện.
3. **Hội thoại Hỏi HAMI & Bộ nhớ AI (`ask_hami_conversations`, `ai_learned_facts`)**:
   - Hội thoại AI thuộc quyền sở hữu của `user_id` khởi tạo; khi `owner_view_all = false`, `owner` không xem được hội thoại của thành viên khác.
   - `ai_learned_facts` tách 2 phạm vi: `scope = 'household'` (`owner` & `finance` sửa/xóa/duyệt) và `scope = 'personal'` (chính user đó quản lý; `owner` chỉ xem được khi `owner_view_all = true`).
4. **Thông báo (`notification_deliveries`)**:
   - Thuộc về `recipient_user_id`; thành viên chỉ đánh dấu đã đọc hoặc xóa thông báo của chính mình.
5. **Tài sản cố định & Kho nhà (`assets`, `inventory_items`)**:
   - Tài sản cố định (`devices`, `vehicles`) thuộc sở hữu chung của hộ gia đình (`owner` & `finance` toàn quyền CRUD; `member` chỉ đọc và cập nhật bảo trì/đổ xăng được phép).
   - Đồ tiêu hao (`food`, `supplies`): mọi thành viên đều có thể cập nhật số lượng; quyền xóa món đồ giá trị lớn bị khóa đối với `member`.

### 6.2. Các Trường hợp Biên (Edge Cases) Bắt buộc Xử lý

| # | Trường hợp biên (Edge Case) | Nguồn liên quan | Quy tắc xử lý chuẩn Production |
|---|---|---|---|
| **1** | **Xóa, hạ cấp `owner` cuối cùng hoặc chuyển giao `primary_owner`** | `invite-roles.tsx:97-100`, `family.tsx:111-114` (hiện chỉ check `members.length <= 1`) | Mỗi hộ gia đình đang hoạt động **bắt buộc phải có ít nhất 1 `owner`** và đúng **1 `primary_owner_user_id`** (billing owner). Chặn mọi lệnh xóa, tự rời, hoặc giáng cấp `owner` cuối cùng bằng `409 RBAC_LAST_OWNER_PROTECTED`. Muốn rời/hạ cấp, `owner` phải chuyển quyền `owner` (`primary_owner`) cho thành viên khác trước hoặc thực hiện Xóa vĩnh viễn hồ sơ nhà; khi chuyển `primary_owner`, hộ kế thừa gói của `primary_owner` mới (áp dụng Edge Case 3 nếu gói mới thấp hơn hoặc vượt `max_households`). |
| **2** | **Vượt giới hạn thành viên khi mời hoặc join bằng mã `HAMI26`** | `upgrade.tsx:40-42`, `invite-roles.tsx:185` | Kiểm tra `active_members + pending_invites < max_members` (`free`: 1, `pro`: 1, `family`: 6). Nếu đạt trần, chặn cả tạo lời mời lẫn join bằng mã mời với `403 ENTITLEMENT_MEMBER_LIMIT_REACHED`. |
| **3** | **Hạ cấp gói `family -> pro/free` hoặc `pro -> free` (`max_members` & `max_households` overflow)** | `manage.tsx:65-81, 246` | Khi hủy gia hạn/hạ cấp: giữ nguyên toàn bộ quyền lợi đến `expires_at` (`"Bạn vẫn dùng Pro đến hết chu kỳ đã thanh toán."`). Sau `expires_at`, xử lý đồng thời 2 ngưỡng vượt hạn mức:<br>1. **`max_members` overflow**: Nếu hộ thuộc `primary_owner` còn `>1` thành viên khi hạ từ `family -> pro/free`, chuyển các thành viên ngoài `primary_owner` sang `suspended_plan_limit` (bị chặn tại Stage 2 `HouseholdMembershipGuard` cho tới khi gia hạn lại `family` hoặc giảm thành viên về 1).<br>2. **`max_households` overflow**: Khi hạ cấp `family (∞) -> pro (3)` hoặc `pro (3) -> free (1)`, các hộ có `primary_owner_user_id = user_id` vượt hạn mức (`>3` hoặc `>1`, giữ lại các hộ theo thứ tự `created_at` cũ nhất hoặc do `primary_owner` chọn giữ lại) chuyển sang trạng thái **`read_only_plan_limit`** (chỉ đọc & xuất dữ liệu; khóa tạo giao dịch, nhập kho, mời thành viên mới cho tới khi nâng cấp lại gói, chuyển giao `primary_owner` cho người đủ gói, hoặc lưu trữ/xóa bớt hộ). |
| **4** | **Tự rời gia đình (`Self-Leave`)** | `family.tsx` | `finance` và `member` được tự rời hộ bất kỳ lúc nào (`POST /api/v1/households/:id/leave`). Thu hồi quyền truy cập tức thì; giữ lại các giao dịch lịch sử đã hạch toán trong hộ dưới dạng snapshot tên ẩn danh để không sai lệch sổ sách quá khứ; xóa/ẩn hội thoại AI và `ai_learned_facts` `scope = 'personal'` theo yêu cầu user. |
| **5** | **Đổi vai trò hoặc xóa thành viên khi JWT cũ còn hạn** | `invite-roles.tsx:85-90`, `family.tsx:99-103` | Access Token chỉ mang `user_id` và `token_version`; `HouseholdMembershipGuard` & `RoleGuard` đọc `role` và `status` thực tế từ Redis cache (invalidate ngay lập tức khi `PATCH/DELETE /members/:id` thành công) để việc hạ cấp từ `finance` xuống `member` hoặc kick khỏi hộ có hiệu lực **ngay lập tức**. |
| **6** | **Xoay vòng / Thu hồi mã mời (`HAMI26`)** | `invite-roles.tsx:185` | Chỉ `owner` gọi được `POST /api/v1/households/:id/invite-code/rotate` hoặc `DELETE /invite-code`. Mã cũ bị vô hiệu hóa tức thì; mọi request join bằng mã cũ trả về `403 INVITE_CODE_INVALID_OR_REVOKED`. |
| **7** | **Phân biệt Xuất dữ liệu vs Xóa dữ liệu AI vs Right to be Forgotten** | `PDF p.2`, `legal/terms.tsx:45-47` | - `"Xem và tải dữ liệu của tôi"`: tạo async ZIP export job (`owner` tải toàn bộ dữ liệu hộ; `finance`/`member` chỉ tải dữ liệu của mình).<br>- `"Xóa dữ liệu đã học"`: chỉ xóa `ai_learned_facts` (phạm vi hộ nếu `owner` chọn, hoặc cá nhân nếu `finance`/`member`), **không** xóa kho hay tài chính.<br>- `"Xóa hồ sơ nhà vĩnh viễn"` (`terms.tsx:47`): chỉ `owner` thực hiện, xóa toàn bộ dữ liệu hộ và hủy các liên kết thành viên. |
| **8** | **`member` cố gắng phê duyệt kế hoạch AI hoặc thay đổi ngân sách** | `action-approval.tsx`, `special-event.tsx`, `savings-scenarios.tsx` | Mọi endpoint mutation tài chính cấp hộ đều bị `RoleGuard` chặn ở Stage 3 (`403 RBAC_INSUFFICIENT_ROLE`) trước khi kiểm tra paywall gói cước. |
| **9** | **`owner_view_all = false` khi tính tổng chi tiêu hộ** | `PDF p.2` | `owner` vẫn thấy tổng chi tiêu toàn hộ để cân đối ngân sách, nhưng các giao dịch gắn `is_private = true` của thành viên khác không lộ tiêu đề/mặt hàng/người mua mà gộp vào mục tổng ẩn danh `"Chi tiêu riêng tư thành viên"`. |
| **10** | **Đồng bộ Chi tiêu từ Quét hóa đơn (`receipt-review`), Mua thêm (`inventory`) & Đổ xăng (`vehicle`)** | `receipt-review.tsx`, `inventory.tsx`, `vehicle.tsx` | Ở production, tùy chọn `"Ghi vào sổ chi tiêu"` khi xác nhận hóa đơn (4.2), mua thêm (4.4) hoặc đổ xăng (5.7) phải tuân thủ Layer 1: `owner`/`finance` ghi thẳng vào sổ hộ (`scope = 'household'`); `member` luôn cập nhật được Kho/Xe và nếu bật đồng bộ chi tiêu thì hệ thống **chỉ tạo giao dịch cá nhân** (`scope = 'personal'`, `is_private = true`, `created_by_user_id = current_user.id`) — không làm thay đổi ngân sách hộ. `member` luôn xem lại được giao dịch cá nhân của chính mình qua `?scope=personal` (kể cả số tiền đổ xăng của mình), trong khi quy tắc ẩn giá trị của Row 5.6 chỉ áp dụng cho dữ liệu chi tiêu hộ và của thành viên khác khi `member_view_detailed_expense = false`. |

### 6.3. Bảng Mã lỗi Chuẩn hóa (HTTP `403` / `402` / `409` Error Catalog)

Mọi lỗi phân quyền, riêng tư và gói cước đều trả về cấu trúc JSON thống nhất:

```json
{
  "error": {
    "code": "RBAC_INSUFFICIENT_ROLE",
    "httpStatus": 403,
    "message": "Vai trò hiện tại của bạn không có quyền thực hiện thao tác này.",
    "details": {
      "requiredRoles": ["owner", "finance"],
      "currentRole": "member"
    }
  }
}
```

| Error Code | HTTP Status | Tầng / Guard phát sinh | Điều kiện kích hoạt (Trigger Condition) | Thông điệp tiếng Việt chuẩn hiển thị cho người dùng |
|---|---|---|---|---|
| **`HOUSEHOLD_MEMBERSHIP_REQUIRED`** | `403` | Stage 2: `HouseholdMembershipGuard` | User `Non-HH`, thành viên `suspended_plan_limit`, hoặc không phải thành viên `active` của `household_id` gửi request vào tài nguyên cấp hộ. | `"Bạn chưa thuộc gia đình nào hoặc không có quyền truy cập không gian gia đình này."` |
| **`RBAC_INSUFFICIENT_ROLE`** | `403` | Stage 3: `RoleGuard` | Thành viên có `role` không nằm trong danh sách vai trò được phép (ví dụ `member` tạo mục tiêu chung hoặc duyệt `action-approval` trên hộ `family`, `finance` sửa công tắc `PDF p.2` hoặc thay đổi gói cước áp dụng cho hộ của `primary_owner`). | `"Vai trò hiện tại của bạn không có quyền thực hiện thao tác này."` |
| **`RBAC_PRIVACY_RESTRICTED`** | `403` | Stage 4: `PrivacyPolicyGuard` | Bị chặn bởi công tắc `PDF p.2`: (1) `member` gọi endpoint chi tiết tài chính khi `member_view_detailed_expense = false`; hoặc (2) `owner` đọc bản ghi/hội thoại riêng tư của thành viên khác khi `owner_view_all = false`. | `"Thông tin này đang được giới hạn theo cài đặt quyền riêng tư của gia đình."` |
| **`RBAC_RECORD_OWNERSHIP_REQUIRED`** | `403` | Stage 3: `RoleGuard` | Thao tác sửa/xóa bản ghi do người khác sở hữu (ví dụ `member` xóa thông báo người khác, đóng góp quỹ dưới tên người khác, xóa thiết bị/xe). | `"Bạn chỉ có quyền chỉnh sửa hoặc xóa dữ liệu do chính mình tạo."` |
| **`RBAC_LAST_OWNER_PROTECTED`** | `409` *(hoặc `403`)* | Stage 3 / UseCase Invariant | Cố gắng xóa, tự rời hoặc giáng cấp `owner` cuối cùng còn lại của hộ gia đình (`409 Conflict` phản ánh xung đột toàn vẹn trạng thái hộ). | `"Gia đình cần có ít nhất một Quản lý chính. Vui lòng chuyển quyền Quản lý chính cho thành viên khác trước khi thực hiện."` |
| **`ENTITLEMENT_PLAN_REQUIRED`** | `403` *(hoặc `402`)* | Stage 5: `SubscriptionEntitlementGuard` | `owner` (hoặc `finance` nếu hộ ở gói không hỗ trợ tính năng đó) dùng tính năng khóa theo gói (ví dụ `AI dự báo chi tiêu` hoặc `Mục tiêu chung` khi hộ đang dùng gói `free`). | `"Tính năng này yêu cầu gói HAMI Pro hoặc Hộ gia đình để sử dụng."` |
| **`ENTITLEMENT_QUOTA_EXCEEDED`** | `403` *(hoặc `402`)* | Stage 5: `SubscriptionEntitlementGuard` | Vượt hạn mức số lượng trong chu kỳ: >10 (`free`) / >100 (`pro`) quét hóa đơn/tháng; >3 tư vấn mua sắm/tháng (`free`); >3 mục tiêu chung (`pro`); >1 (`free`) / >3 (`pro`) hồ sơ nhà; hoặc thực hiện thao tác ghi trên hộ đang ở trạng thái `read_only_plan_limit` sau hạ cấp. | `"Gia đình đã dùng hết hạn mức của gói hiện tại trong kỳ này. Nâng cấp gói để tiếp tục sử dụng."` |
| **`ENTITLEMENT_MEMBER_LIMIT_REACHED`** | `403` *(hoặc `409`)* | Stage 5: `SubscriptionEntitlementGuard` | Mời thêm thành viên hoặc gia nhập bằng mã mời khi hộ đạt trần `max_members` (`free`: 1, `pro`: 1, `family`: 6). | `"Số thành viên đã đạt giới hạn của gói hiện tại. Quản lý chính cần nâng cấp Gói Hộ gia đình (tối đa 6 người) để mời thêm."` |
| **`INVITE_CODE_INVALID_OR_REVOKED`** | `403` *(hoặc `404`)* | Onboarding / Join | Mã mời đã bị `owner` xoay vòng/thu hồi (`403`) hoặc mã không tồn tại trên hệ thống (`404`). | `"Mã mời gia đình không hợp lệ hoặc đã bị thu hồi. Vui lòng xin mã mới từ Quản lý chính."` |
| **`AI_CONSENT_REQUIRED`** | `403` | Application Validation / Guard | Gửi phê duyệt `action-approval` khi `agreed = false` (`"Tôi đồng ý tạo mục tiêu và lời nhắc"` chưa tích), hoặc kích hoạt AI học từ hóa đơn khi `use_receipts_for_recommendations = false`. | `"Vui lòng xác nhận đồng ý trước khi HAMI tạo mục tiêu, lời nhắc hoặc ghi nhớ dữ liệu."` |

---

## 7. Danh sách Điểm khuyết Prototype cần Khắc phục khi Triển khai RBAC

1. **`app/(onboarding)/welcome.tsx:104`**: Nút `"Tôi đã có tài khoản"` bỏ qua bước xác thực và nhảy thẳng vào `/(tabs)`.
2. **`app/(onboarding)/create-or-join.tsx:150`**: Chọn `"Tham gia gia đình"` vẫn điều hướng sang màn tạo nhà `household-profile` thay vì màn nhập mã mời `HAMI26`.
3. **`src/context/HouseholdContext.tsx`**: Thiếu định danh `currentUser` / `activeMemberId` và chưa có kiểm tra RBAC runtime; `handleDeleteMember` (`invite-roles.tsx:97`, `family.tsx:111`) mới chỉ kiểm tra `members.length <= 1` chứ chưa bảo vệ `owner` cuối cùng.
4. **`PDF p.2` (`Dữ liệu HAMI đã học` & 3 công tắc) và `PDF p.4` (`HAMI nhận thấy một thay đổi`)**: Chưa có màn hình và context quản lý trong `app/` và `src/`.
5. **`src/context/SubscriptionContext.tsx:16` & `app/subscription/checkout.tsx:37`**: Khởi tạo mặc định `'pro'` (chỉ 1 thành viên) trong khi `HouseholdContext` có sẵn 3 thành viên; `checkout.tsx` hardcode `upgradePlan('pro')` bỏ qua lựa chọn `'family'`.
6. **`app/finance/goal-detail.tsx:57`**: Cho phép chọn tự do bất kỳ thành viên nào khi góp quỹ thay vì khóa theo `current_member` khi người dùng là `member`.
7. **`app/legal/privacy.tsx:61` & `app/legal/terms.tsx:27,47`**: Dùng thuật ngữ `"Chủ hộ"` và `"Bố/Mẹ, Con cái, Người giúp việc"` cần chú thích khớp 3 vai trò chuẩn (`owner`, `finance`, `member`).

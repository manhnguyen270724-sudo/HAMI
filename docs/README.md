# HAMI — Bộ Tài liệu Kỹ thuật Chuẩn (Engineering Documentation Suite)

> **Dự án**: HAMI — Trợ lý AI tiêu dùng cho gia đình Việt  
> **Nền tảng**: Mobile App (React Native, Expo SDK 58, TypeScript) & Backend Modular Monolith (NestJS, PostgreSQL 16, Redis 7, BullMQ 5)  
> **Thư mục tài liệu**: `c:\Project\HAMI\docs/`  
> **Ngôn ngữ**: Tiếng Việt (chuẩn hóa thuật ngữ kỹ thuật tiếng Anh chuyên ngành)  
> **Phiên bản tài liệu**: `v1.0.0` (Phê duyệt triển khai thực tế)

---

## 1. Danh mục & Cấu trúc Bộ Tài liệu Kỹ thuật

Bộ tài liệu kỹ thuật được biên soạn toàn diện, độc lập và có tính liên kết chặt chẽ 100%, phục vụ trực tiếp cho đội ngũ kỹ sư phần mềm triển khai phát triển thực tế hệ thống:

```text
c:\Project\HAMI\docs/
├── README.md                                  # Tài liệu tổng quan, mục lục, bảng đối chiếu nguồn & hướng dẫn
├── 01-system-architecture-and-tech-stack.md   # R2: Kiến trúc hệ thống tổng thể, Clean Architecture & Đặc tả Tech Stack
├── 02-rbac-permission-matrix.md               # R3: Ma trận phân quyền RBAC 3 tầng, 3 công tắc riêng tư & hạn mức gói cước
├── 03-database-schema.md                      # R4: Thiết kế CSDL PostgreSQL toàn diện, ERD, 25 bảng, kiểu dữ liệu, index & migration
├── 04-api-specification.md                    # R5: Đặc tả toàn bộ 62 RESTful API Endpoints, schema, mã lỗi, JWT/OAuth2 & 3rd-party
└── 05-features-and-flows.md                   # R6: Bảng ma trận chức năng (46 màn hình), sơ đồ Activity/Data Flow chi tiết 9 phân hệ
```

---

## 2. Tóm tắt Nội dung Từng Tài liệu

### 📑 [01. Kiến trúc Hệ thống Tổng thể & Đặc tả Tech Stack](./01-system-architecture-and-tech-stack.md)
- **Kiến trúc phân tầng đầu-cuối**: Mobile Client (Expo/React Native) $\rightarrow$ API Gateway / BFF $\rightarrow$ Backend Modular Monolith (NestJS) $\rightarrow$ Data & Async Worker Tier (PostgreSQL 16 + Redis 7 + BullMQ 5 + Object Storage 2 vùng) $\rightarrow$ AI Gateway & Third-Party.
- **Lý giải công nghệ**: Tại sao chọn Backend Modular Monolith thay vì Microservices (tính toàn vẹn giao dịch ACID xuyên miền trong cùng `household_id`), tại sao chọn PostgreSQL 16 (hỗ trợ JSONB bán cấu trúc, RLS đa người dùng), tại sao chọn Redis & BullMQ (xử lý hàng đợi OCR, AI phân tích bất đồng bộ).
- **Chuẩn hóa Design Tokens & Màu sắc**: Đối chiếu bảng màu nhận diện thương hiệu từ PDF trang 1 (`#FF5B00` Cam HAMI, `#0084FF` Xanh dương, `#34C759` Xanh lá, `#FF3B30` Đỏ cảnh báo) với hệ thống tokens trong `src/theme/tokens.ts`.

### 👥 [02. Ma trận Phân quyền RBAC, Quyền riêng tư & Giới hạn Gói cước](./02-rbac-permission-matrix.md)
- **Mô hình 3 tầng phân quyền (3-Layer Access Control)**:
  1. *Layer 1*: Phân cấp 3 vai trò gia đình (`owner` - Quản lý chính, `finance` - Quản lý chi tiêu, `member` - Thành viên).
  2. *Layer 2*: 3 công tắc quyền riêng tư theo tài liệu PDF trang 2 (`owner_view_all`, `member_view_detailed_expense`, `use_receipts_for_recommendations`).
  3. *Layer 3*: Hạn mức và quyền lợi theo gói cước (`free`, `pro`, `family`).
- **Luồng Guard Pipeline 5 bước**: Thứ tự kiểm duyệt nghiêm ngặt trên mọi request (`Auth` $\rightarrow$ `HouseholdMembership` $\rightarrow$ `Role` $\rightarrow$ `PrivacyPolicy` $\rightarrow$ `SubscriptionEntitlement`).

### 🗄 [03. Thiết kế Database Schema Toàn diện](./03-database-schema.md)
- **Hệ quản trị CSDL**: PostgreSQL 16.
- **Sơ đồ ERD chuẩn Mermaid**: Thể hiện đầy đủ quan hệ 1-1, 1-nhiều, nhiều-nhiều giữa 25 bảng thực thể.
- **Đặc tả 25 bảng CSDL**: Đầy đủ tên cột, kiểu dữ liệu (`UUID`, `BIGINT` tiền tệ VNĐ, `TIMESTAMPTZ`, `JSONB`, `BOOLEAN`), ràng buộc toàn vẹn (`PK`, `FK`, `CHECK`, `DEFAULT`, `UNIQUE`).
- **Chiến lược Indexing & Migration**: Composite indexes cho multi-tenancy, GIN index cho JSONB, quy trình Zero-Downtime Migration 3 pha.

### 🔌 [04. Đặc tả Toàn bộ Hệ thống API](./04-api-specification.md)
- **Tổng số Endpoints**: **62 RESTful APIs** bao phủ 100% nghiệp vụ của 9 phân hệ.
- **Quy ước chuẩn**: Base URL `/api/v1`, Bearer JWT + Header `X-Household-Id`, chuẩn payload thành công và bảng mã lỗi chi tiết.
- **Đặc tả chi tiết từng Endpoint**: Method, Path, Quyền yêu cầu, Request Body Schema kèm validation, Response `200/201` payload, các mã lỗi `4xx/5xx`.
- **Tích hợp bên thứ ba**: Google Vision OCR / VNPT SmartVision, Gemini AI LLM, Vietnamese STT, Apple App Store & Google Play In-App Purchase Webhooks.

### 🔄 [05. Bảng Chức năng Chi tiết & Luồng Hoạt động](./05-features-and-flows.md)
- **Ma trận truy xuất nguồn gốc (Traceability Matrix)**: Ánh xạ 46 màn hình ứng dụng với tính năng, vai trò tối thiểu, API endpoint và bảng CSDL tương ứng.
- **6 Sơ đồ Sequence / Flowchart chi tiết**:
  1. Onboarding & Gia nhập gia đình.
  2. Kho nhà & Luồng Quét hóa đơn OCR tự động.
  3. Xe gia đình, nhật ký Odo & đổ xăng.
  4. Hỏi HAMI — Quy trình AI phân tích 4 bước & phê duyệt hành động.
  5. Dự báo chi tiêu tháng tới & Phát hiện thay đổi bất thường.
  6. Đăng ký & Thanh toán In-App Purchase HAMI Pro.

---

## 3. Bảng Đối chiếu Nguồn Tài liệu & Căn cứ Thực tế (Source Traceability)

| Nguồn tài liệu gốc | Nội dung căn cứ | Phân hệ / Tài liệu HAMI tương ứng |
|---|---|---|
| **Tài liệu PDF trang 1** | Bảng màu nhận diện & Màn hình `Xe của gia đình` (Odo 39.380km, còn 620km bảo dưỡng, đổ xăng 850k) | Phân hệ 5: `01-system-architecture`, `03-database-schema` (`vehicles`, `vehicle_fuel_logs`), `app/assets/vehicle.tsx` |
| **Tài liệu PDF trang 2** | `Dữ liệu HAMI đã học`, 3 công tắc riêng tư, nút Xuất dữ liệu ZIP & Xóa toàn bộ dữ liệu | Phân hệ 2 & 3: `02-rbac-permission-matrix`, `03-database-schema` (`household_privacy_settings`, `household_learned_data`), `04-api-spec` |
| **Tài liệu PDF trang 3** | `Dự báo tháng tới`: 19.8 triệu cơ sở + 2 triệu dự phòng = 21.8 triệu | Phân hệ 7: `03-database-schema` (`monthly_forecasts`), `04-api-spec`, `05-features-and-flows`, `app/finance/next-month-forecast.tsx` |
| **Tài liệu PDF trang 4** | Popup: `HAMI nhận thấy một thay đổi` (phát hiện mua lặp, ghi nhớ câu trả lời) | Phân hệ 2 & 7: `03-database-schema` (`anomaly_alerts`), `05-features-and-flows`, `app/(tabs)/index.tsx` |
| **Sprint 1 (6 ảnh)** | Onboarding, Hồ sơ nhà, Mời thành viên & phân quyền, Trang chủ | Phân hệ 1 & 2: `01-system-architecture`, `02-rbac-permission-matrix`, `05-features-and-flows` |
| **Sprint 2 (8 ảnh)** | Kho nhà, 5 phương thức nhập liệu (Hóa đơn, Mã vạch, Ảnh, Giọng nói, Thủ công) | Phân hệ 4: `03-database-schema` (`inventory_items`, `receipt_scans`), `04-api-spec`, `05-features-and-flows` |
| **Sprint 3 (9 ảnh)** | Hỏi HAMI, Quả cầu Hologram 3D, Tư vấn mua sắm, Bằng chứng độ tin cậy, Phê duyệt | Phân hệ 6: `01-system-architecture`, `03-database-schema` (`advice_sessions`, `action_approvals`), `04-api-spec` |
| **Sprint 4 (10 ảnh)** | Tài chính, Giao dịch 3 tab, Danh mục, Dự báo, Bội chi, Sự kiện, Kịch bản What-If, Mục tiêu chung, Đo hiệu quả | Phân hệ 7 & 8: `03-database-schema` (`transactions`, `shared_goals`, `advice_impact_metrics`), `04-api-spec` |
| **Giai đoạn bổ sung** | Tài sản & Bảo trì thiết bị, Xe cộ, Sửa hay thay, Thông báo & Pháp lý, Đăng ký HAMI Pro (89k/tháng, 499k/năm) | Phân hệ 5 & 9: `02-rbac-permission-matrix`, `03-database-schema`, `04-api-spec`, `05-features-and-flows` |

---

## 4. Hướng dẫn Chuyển giao Triển khai cho Đội ngũ Kỹ sư (Developer Handoff)

### 4.1. Mobile Frontend (React Native & Expo)
1. Thư mục mã nguồn: `c:\Project\HAMI`
2. Cài đặt thư viện: `npm install`
3. Kiểm tra TypeScript: `npm run typecheck`
4. Khởi chạy Expo Dev Client: `npx expo start`
5. Thay thế các mock data trong `src/context/` bằng các API Service kết nối tới backend sử dụng **TanStack Query (React Query)** và **Axios** theo chuẩn endpoint trong `04-api-specification.md`.

### 4.2. Backend Services (NestJS Modular Monolith)
1. Khởi tạo dự án NestJS với kiến trúc 9 module theo `01-system-architecture-and-tech-stack.md`.
2. Chạy migration tạo 25 bảng CSDL theo schema trong `03-database-schema.md`.
3. Cài đặt 5 Guard tuần tự (`AuthGuard` $\rightarrow$ `HouseholdMembershipGuard` $\rightarrow$ `RoleGuard` $\rightarrow$ `PrivacyPolicyGuard` $\rightarrow$ `SubscriptionEntitlementGuard`) theo đặc tả tại `02-rbac-permission-matrix.md`.
4. Triển khai 62 RESTful API Endpoints theo `04-api-specification.md`.
5. Tích hợp AI Gateway (Gemini API) cho các luồng phân tích tư vấn mua sắm, dự báo tài chính và OCR hóa đơn.

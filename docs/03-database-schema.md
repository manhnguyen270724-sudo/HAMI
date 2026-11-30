# 03. Thiết kế Database Schema Toàn diện — HAMI

> **Phạm vi & Nguồn căn cứ**: Tài liệu đặc tả cơ sở dữ liệu (R4) cho toàn bộ hệ thống **HAMI** — Trợ lý AI tiêu dùng cho gia đình Việt. Toàn bộ thực thể, quan hệ, kiểu dữ liệu và ràng buộc được chuẩn hóa từ:
> 1. `c:\Project\HAMI\Tài liệu mô tả dự án  (1).pdf` (trang 1–4: Xe của gia đình, Dữ liệu HAMI đã học, Dự báo tháng tới, Phát hiện thay đổi).
> 2. 33 ảnh thiết kế trong 4 thư mục Sprint (`assets/mascot/01 – Sprint 1` đến `04 – Sprint 4`).
> 3. Mã nguồn hiện tại tại `c:\Project\HAMI`: `src/data/` (6 file dữ liệu mẫu), `src/context/` (7 Context quản lý state), các màn hình trong `app/`.
> 4. Tài liệu kiến trúc và phân quyền: `01-system-architecture-and-tech-stack.md` và `02-rbac-permission-matrix.md`.

---

## 1. Tổng quan & Triết lý Thiết kế Cơ sở Dữ liệu

### 1.1. Hệ quản trị CSDL: PostgreSQL 16
- **Mô hình**: Quan hệ (RDBMS) kết hợp Bán cấu trúc (JSONB).
- **Lý do chọn PostgreSQL 16**:
  1. **Toàn vẹn dữ liệu tài chính & giao dịch ACID**: Mọi biến động kho nhà, chi tiêu, đổ xăng xe, đóng góp mục tiêu chung đều đòi hỏi tính nhất quán tuyệt đối trong cùng `household_id`.
  2. **Hỗ trợ kiểu dữ liệu JSONB mạnh mẽ**: Lưu trữ metadata linh hoạt cho các kết quả OCR hóa đơn, phân tích AI 4 bước, log bảo trì động mà không cần thay đổi schema.
  3. **Row-Level Security (RLS) & Multi-tenant Scoping**: Dễ dàng phân lập dữ liệu cấp hộ gia đình bằng `household_id`.
  4. **Hệ sinh thái chỉ mục đa dạng**: B-Tree cho khóa chính/ngoại và khoảng thời gian; GIN index cho các trường JSONB và tìm kiếm văn bản tiếng Việt.

### 1.2. Chuẩn quy ước Schema
1. **Khóa chính**: `UUIDv7` hoặc `UUIDv4` (`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`).
2. **Khóa phân vùng hộ gia đình**: `household_id UUID NOT NULL` trên mọi bảng nghiệp vụ.
3. **Tiền tệ**: `BIGINT` (đơn vị: VNĐ, số nguyên không âm `>= 0`, không dùng floating-point để tránh lỗi làm tròn).
4. **Thời gian**: `TIMESTAMPTZ` (UTC ISO-8601), luôn có `created_at` và `updated_at`.
5. **Soft Delete**: `deleted_at TIMESTAMPTZ NULL` cho các thực thể quan trọng (thành viên, vật phẩm kho, giao dịch, mục tiêu).
6. **Đặt tên**: `snake_case` cho bảng và cột.

---

## 2. Sơ đồ Thực thể Quan hệ (Entity Relationship Diagram - ERD)

```mermaid
erDiagram
    USERS ||--o{ USER_IDENTITIES : has
    USERS ||--o{ HOUSEHOLD_MEMBERS : joins
    USERS ||--o{ USER_NOTIFICATION_SETTINGS : configures
    USERS ||--o{ SUBSCRIPTIONS : subscribes

    HOUSEHOLDS ||--|{ HOUSEHOLD_MEMBERS : contains
    HOUSEHOLDS ||--o{ HOUSEHOLD_INVITATIONS : creates
    HOUSEHOLDS ||--|| HOUSEHOLD_PRIVACY_SETTINGS : configures
    HOUSEHOLDS ||--o{ HOUSEHOLD_LEARNED_DATA : learns
    HOUSEHOLDS ||--o{ INVENTORY_ITEMS : owns
    HOUSEHOLDS ||--o{ ASSETS : owns
    HOUSEHOLDS ||--o{ VEHICLES : owns
    HOUSEHOLDS ||--o{ ADVICE_SESSIONS : conducts
    HOUSEHOLDS ||--o{ FINANCE_ACCOUNTS : maintains
    HOUSEHOLDS ||--o{ SPENDING_CATEGORIES : customizes
    HOUSEHOLDS ||--o{ TRANSACTIONS : records
    HOUSEHOLDS ||--o{ MONTHLY_FORECASTS : calculates
    HOUSEHOLDS ||--o{ ANOMALY_ALERTS : triggers
    HOUSEHOLDS ||--o{ SPECIAL_EVENTS : schedules
    HOUSEHOLDS ||--o{ SAVINGS_SCENARIOS : simulates
    HOUSEHOLDS ||--o{ SHARED_GOALS : tracks
    HOUSEHOLDS ||--o{ NOTIFICATIONS : receives

    INVENTORY_ITEMS ||--o{ INVENTORY_BATCHES : tracks
    RECEIPT_SCANS ||--o{ RECEIPT_ITEMS : contains
    HOUSEHOLDS ||--o{ RECEIPT_SCANS : uploads

    ASSETS ||--o{ ASSET_MAINTENANCE_SCHEDULES : schedules
    ASSETS ||--o{ ASSET_MAINTENANCE_LOGS : logs
    ASSETS ||--o{ REPAIR_REPLACE_EVALUATIONS : evaluates

    VEHICLES ||--o{ VEHICLE_FUEL_LOGS : logs
    VEHICLES ||--o{ VEHICLE_ODOMETER_LOGS : tracks

    ADVICE_SESSIONS ||--|{ ADVICE_MESSAGES : contains
    ADVICE_SESSIONS ||--o{ ACTION_APPROVALS : generates

    SHARED_GOALS ||--o{ GOAL_CONTRIBUTIONS : receives
    HOUSEHOLD_MEMBERS ||--o{ GOAL_CONTRIBUTIONS : contributes

    SUBSCRIPTIONS ||--o{ SUBSCRIPTION_INVOICES : bills
```

---

## 3. Đặc tả Chi tiết Các Bảng theo 9 Phân hệ

### 3.1. Phân hệ 1: Người dùng, Xác thực & Onboarding (`users`, `user_identities`, `refresh_tokens`)

#### Bảng `users`
Lưu trữ định danh cá nhân độc lập với hộ gia đình.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính người dùng |
| `phone` | `VARCHAR(20)` | `UNIQUE NULL` | Số điện thoại đăng nhập OTP |
| `email` | `VARCHAR(255)` | `UNIQUE NULL` | Email tài khoản / OAuth |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Họ và tên hiển thị |
| `avatar_url` | `VARCHAR(500)` | `NULL` | Đường dẫn ảnh đại diện |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'` | Trạng thái: `active`, `suspended`, `deleted` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm cập nhật cuối |

#### Bảng `user_identities`
Lưu trữ liên kết tài khoản mạng xã hội (Google, Apple ID).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính bản ghi |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Khóa ngoại người dùng |
| `provider` | `VARCHAR(20)` | `NOT NULL` | Nhà cung cấp: `google`, `apple`, `phone_otp` |
| `provider_user_id` | `VARCHAR(255)` | `NOT NULL` | ID định danh từ provider |
| `metadata` | `JSONB` | `DEFAULT '{}'` | Dữ liệu mở rộng từ provider |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm liên kết |

*Ràng buộc duy nhất*: `UNIQUE (provider, provider_user_id)`.

#### Bảng `refresh_tokens`
Quản lý Refresh Token an toàn, hỗ trợ xoay vòng (token rotation) và thu hồi phiên.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính token |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Khóa ngoại người dùng |
| `token_hash` | `VARCHAR(255)` | `NOT NULL UNIQUE` | Hash SHA-256 của token |
| `device_info` | `VARCHAR(255)` | `NULL` | Tên thiết bị (iOS, Android, Expo) |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Hạn sử dụng |
| `is_revoked` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Đã thu hồi chưa |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm phát hành |

---

### 3.2. Phân hệ 2: Gia đình, Phân quyền & AI Learned Data

#### Bảng `households`
Hồ sơ không gian sống của gia đình (`Sprint 1 / 04`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính hộ gia đình |
| `name` | `VARCHAR(100)` | `NOT NULL` | Tên ngôi nhà (VD: "Tổ ấm HAMI", "Nhà số 12") |
| `address` | `VARCHAR(255)` | `NULL` | Địa chỉ ngôi nhà |
| `housing_type` | `VARCHAR(50)` | `NOT NULL DEFAULT 'apartment'` | Loại nhà: `apartment`, `townhouse`, `villa`, `other` |
| `areas` | `JSONB` | `NOT NULL DEFAULT '["Bếp", "Phòng khách", "Phòng ngủ", "Kho", "Nhà xe"]'` | Danh sách khu vực trong nhà |
| `created_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người khởi tạo ngôi nhà |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm cập nhật cuối |

#### Bảng `household_members`
Quan hệ thành viên trong hộ kèm vai trò RBAC (`Sprint 1 / 05`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Khóa ngoại người dùng |
| `role` | `VARCHAR(20)` | `NOT NULL CHECK (role IN ('owner', 'finance', 'member'))` | Vai trò: `owner`, `finance`, `member` |
| `nickname` | `VARCHAR(50)` | `NULL` | Danh xưng trong gia đình (Bố, Mẹ, Con...) |
| `color` | `VARCHAR(20)` | `NOT NULL DEFAULT '#0084FF'` | Mã màu đại diện hiển thị trên UI |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'` | `active`, `suspended_plan_limit`, `left` |
| `joined_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm tham gia |

*Ràng buộc duy nhất*: `UNIQUE (household_id, user_id)`.

#### Bảng `household_invitations`
Quản lý mã mời và link tham gia gia đình (`create-or-join.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính lời mời |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `invite_code` | `VARCHAR(20)` | `NOT NULL UNIQUE` | Mã mời gồm 6-8 ký tự |
| `assigned_role` | `VARCHAR(20)` | `NOT NULL DEFAULT 'member'` | Vai trò chỉ định khi gia nhập |
| `created_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người tạo lời mời |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Thời hạn của mã mời (VD: 7 ngày) |
| `max_uses` | `INTEGER` | `NOT NULL DEFAULT 1` | Số lượt sử dụng tối đa |
| `used_count` | `INTEGER` | `NOT NULL DEFAULT 0` | Số lượt đã sử dụng |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending'` | `pending`, `accepted`, `expired`, `revoked` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |

#### Bảng `household_privacy_settings`
3 công tắc quyền riêng tư theo tài liệu PDF trang 2 (`Dữ liệu HAMI đã học`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `household_id` | `UUID` | `PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE` | 1-1 với hộ gia đình |
| `owner_view_all` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | "Quản lý chính xem tất cả" |
| `member_view_detailed_expense`| `BOOLEAN` | `NOT NULL DEFAULT FALSE` | "Thành viên xem chi tiêu chi tiết" |
| `use_receipts_for_recommendations`| `BOOLEAN` | `NOT NULL DEFAULT FALSE` | "Dùng hóa đơn để cải thiện gợi ý" |
| `updated_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người cập nhật |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm cập nhật cuối |

#### Bảng `household_learned_data`
Dữ liệu thói quen, sở thích do AI học từ hành vi (`PDF p.2`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính mục học |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `category` | `VARCHAR(50)` | `NOT NULL` | Phân loại: `shopping`, `brand`, `dietary`, `budget`, `schedule` |
| `content` | `TEXT` | `NOT NULL` | Nội dung đã học (VD: "Thích mua sữa tươi TH True Milk ít đường") |
| `confidence` | `INTEGER` | `NOT NULL CHECK (confidence BETWEEN 0 AND 100)` | Độ tin cậy AI (0-100%) |
| `source_ref` | `VARCHAR(100)` | `NULL` | Nguồn gốc học: `receipt_scan`, `voice_chat`, `user_manual` |
| `is_confirmed` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Người dùng đã xác nhận hay AI tự suy luận |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm ghi nhận |

---

### 3.3. Phân hệ 3: Kho nhà & Nhập dữ liệu Đa phương thức

#### Bảng `inventory_categories`
Phân nhóm kho lưu trữ (`Sprint 2 / 01`: Tủ lạnh, Đồ khô, Gia vị, Đồ dùng).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính nhóm |
| `household_id` | `UUID` | `NULL REFERENCES households(id) ON DELETE CASCADE` | `NULL` là danh mục hệ thống mặc định |
| `name` | `VARCHAR(50)` | `NOT NULL` | Tên danh mục |
| `icon` | `VARCHAR(50)` | `NOT NULL` | Tên icon Lucide tương ứng |
| `display_order` | `INTEGER` | `NOT NULL DEFAULT 0` | Thứ tự hiển thị |

#### Bảng `inventory_items`
Sản phẩm tồn kho trong gia đình (`src/data/inventory.ts`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính vật phẩm |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `category_id` | `UUID` | `NOT NULL REFERENCES inventory_categories(id)` | Nhóm kho lưu trữ |
| `name` | `VARCHAR(150)` | `NOT NULL` | Tên vật phẩm (VD: "Sữa tươi TH True Milk 1L") |
| `barcode` | `VARCHAR(50)` | `NULL` | Mã vạch EAN-13/UPC |
| `location` | `VARCHAR(100)` | `NOT NULL DEFAULT 'Tủ lạnh'` | Vị trí: Ngăn mát, Ngăn đông, Kệ bếp... |
| `current_quantity` | `NUMERIC(10, 2)`| `NOT NULL DEFAULT 1.0` | Số lượng hiện có |
| `unit` | `VARCHAR(20)` | `NOT NULL DEFAULT 'hộp'` | Đơn vị tính: chai, hộp, kg, gói |
| `min_threshold` | `NUMERIC(10, 2)`| `NOT NULL DEFAULT 1.0` | Ngưỡng báo sắp hết |
| `unit_price` | `BIGINT` | `NOT NULL DEFAULT 0` | Đơn giá ước tính (VNĐ) |
| `expiry_date` | `DATE` | `NULL` | Hạn sử dụng gần nhất |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'good'` | Trạng thái: `good`, `low`, `expiring_soon`, `expired` |
| `last_restocked_at`| `TIMESTAMPTZ`| `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày nhập gần nhất |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `receipt_scans`
Lịch sử quét hóa đơn và OCR (`Sprint 2 / 03-04`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính hóa đơn |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `scanned_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người thực hiện quét |
| `image_url` | `VARCHAR(500)` | `NULL` | Ảnh tạm thời (tự xóa sau xử lý theo Privacy Policy) |
| `merchant_name` | `VARCHAR(150)` | `NULL` | Tên siêu thị / cửa hàng (WinMart, Co.opmart...) |
| `invoice_date` | `DATE` | `NULL` | Ngày in trên hóa đơn |
| `total_amount` | `BIGINT` | `NOT NULL DEFAULT 0` | Tổng tiền thanh toán (VNĐ) |
| `ocr_raw_data` | `JSONB` | `DEFAULT '{}'` | Kết quả bóc tách thô từ OCR |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'completed'` | `pending`, `processing`, `completed`, `failed` |
| `sync_to_finance` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Đã đồng bộ sang giao dịch tài chính chưa |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm quét |

#### Bảng `receipt_items`
Chi tiết từng dòng sản phẩm nhận diện từ hóa đơn.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính dòng |
| `receipt_id` | `UUID` | `NOT NULL REFERENCES receipt_scans(id) ON DELETE CASCADE` | Khóa ngoại hóa đơn |
| `item_name` | `VARCHAR(150)` | `NOT NULL` | Tên mặt hàng nhận diện |
| `quantity` | `NUMERIC(10, 2)`| `NOT NULL DEFAULT 1.0` | Số lượng mua |
| `unit_price` | `BIGINT` | `NOT NULL DEFAULT 0` | Đơn giá (VNĐ) |
| `total_price` | `BIGINT` | `NOT NULL DEFAULT 0` | Thành tiền (VNĐ) |
| `inventory_item_id`| `UUID` | `NULL REFERENCES inventory_items(id) ON DELETE SET NULL` | Liên kết vào kho |
| `confidence` | `NUMERIC(5, 2)` | `DEFAULT 0.9` | Độ chính xác OCR (0.00 - 1.00) |

---

### 3.4. Phân hệ 4: Tài sản, Thiết bị, Bảo trì & Xe của gia đình

#### Bảng `assets`
Tài sản, thiết bị gia dụng trong nhà (`app/assets/index.tsx`, `detail.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính tài sản |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `name` | `VARCHAR(150)` | `NOT NULL` | Tên thiết bị (Tủ lạnh Samsung, Máy giặt Electrolux...) |
| `category` | `VARCHAR(50)` | `NOT NULL` | Phân loại: `electronics`, `furniture`, `vehicle`, `appliance` |
| `model_number` | `VARCHAR(100)` | `NULL` | Số hiệu model |
| `serial_number` | `VARCHAR(100)` | `NULL` | Số serial |
| `location` | `VARCHAR(100)` | `NOT NULL DEFAULT 'Phòng khách'` | Vị trí đặt trong nhà |
| `purchase_date` | `DATE` | `NULL` | Ngày mua |
| `purchase_price`| `BIGINT` | `NOT NULL DEFAULT 0` | Giá mua ban đầu (VNĐ) |
| `warranty_expiry`| `DATE` | `NULL` | Ngày hết hạn bảo hành |
| `image_url` | `VARCHAR(500)` | `NULL` | Ảnh chụp tài sản |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'good'` | `good`, `maintenance_due`, `repairing`, `broken` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `asset_maintenance_schedules`
Lịch bảo trì định kỳ cho thiết bị (`app/assets/maintenance.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính lịch |
| `asset_id` | `UUID` | `NOT NULL REFERENCES assets(id) ON DELETE CASCADE` | Khóa ngoại tài sản |
| `task_name` | `VARCHAR(150)` | `NOT NULL` | Tên công việc (Vệ sinh dàn lạnh, Thay lõi lọc...) |
| `interval_days` | `INTEGER` | `NOT NULL DEFAULT 180` | Chu kỳ lặp lại (số ngày) |
| `next_due_date` | `DATE` | `NOT NULL` | Hạn bảo trì tiếp theo |
| `estimated_cost`| `BIGINT` | `NOT NULL DEFAULT 0` | Chi phí dự kiến (VNĐ) |
| `is_completed` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Trạng thái kỳ hiện tại |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |

#### Bảng `vehicles`
Thông tin xe ô tô/xe máy của gia đình (`PDF p.1`, `app/assets/vehicle.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính xe |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `name` | `VARCHAR(100)` | `NOT NULL` | Tên xe (VD: "Toyota Vios 2021", "Honda Lead 2022") |
| `license_plate` | `VARCHAR(20)` | `NOT NULL` | Biển số xe |
| `vehicle_type` | `VARCHAR(20)` | `NOT NULL DEFAULT 'car'` | Loại xe: `car`, `motorcycle` |
| `current_odometer`| `INTEGER` | `NOT NULL DEFAULT 0` | Số km hiện tại (Odo) |
| `next_maintenance_km`| `INTEGER` | `NOT NULL DEFAULT 5000` | Mốc km bảo dưỡng kế tiếp |
| `registration_expiry`| `DATE` | `NULL` | Hạn đăng kiểm (VD: 18/03/2027) |
| `insurance_expiry` | `DATE` | `NULL` | Hạn bảo hiểm dân sự/vật chất (VD: 30/06/2027) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `vehicle_fuel_logs`
Nhật ký đổ xăng của xe (`PDF p.1`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính lần đổ xăng |
| `vehicle_id` | `UUID` | `NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE` | Khóa ngoại xe |
| `logged_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người nhập |
| `odometer` | `INTEGER` | `NOT NULL` | Số km tại thời điểm đổ xăng |
| `cost` | `BIGINT` | `NOT NULL` | Số tiền đổ xăng (VNĐ, VD: 850.000đ) |
| `volume_liters` | `NUMERIC(6, 2)`| `NULL` | Số lít xăng |
| `log_date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Ngày đổ xăng |
| `sync_to_finance`| `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Đồng bộ sang bảng `transactions` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm ghi nhận |

#### Bảng `repair_replace_evaluations`
Đánh giá AI: "Sửa hay thay?" thiết bị cũ (`app/assets/repair-or-replace.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính |
| `asset_id` | `UUID` | `NOT NULL REFERENCES assets(id) ON DELETE CASCADE` | Khóa ngoại thiết bị |
| `years_used` | `NUMERIC(4, 1)`| `NOT NULL` | Số năm đã sử dụng (VD: 8 năm) |
| `estimated_repair_cost`| `BIGINT`| `NOT NULL` | Chi phí sửa dự kiến (VD: 3.200.000đ) |
| `new_replacement_cost` | `BIGINT`| `NOT NULL` | Giá mua máy mới tương đương (VD: 8.500.000đ) |
| `power_excess_percent` | `INTEGER`| `NOT NULL DEFAULT 28` | % điện tiêu thụ cao hơn máy mới |
| `recommendation`| `VARCHAR(20)` | `NOT NULL` | Quyết định AI: `replace` (Nên thay), `repair` (Nên sửa) |
| `confidence` | `INTEGER` | `NOT NULL CHECK (confidence BETWEEN 0 AND 100)` | Độ chắc chắn AI (VD: 84%) |
| `analysis_summary`| `TEXT` | `NOT NULL` | Tóm tắt lý lẽ của HAMI |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm đánh giá |

---

### 3.5. Phân hệ 5: Hỏi HAMI (AI Chat, Tư vấn Mua sắm & Phê duyệt)

#### Bảng `advice_sessions`
Phiên hội thoại và tư vấn AI (`Sprint 3 / 01–09`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính phiên |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id)` | Người bắt đầu phiên |
| `session_type` | `VARCHAR(30)` | `NOT NULL DEFAULT 'chat'` | `chat`, `purchase_advice`, `voice` |
| `title` | `VARCHAR(255)` | `NOT NULL DEFAULT 'Tư vấn HAMI'` | Tiêu đề phiên |
| `item_name` | `VARCHAR(150)` | `NULL` | Tên sản phẩm muốn mua (nếu tư vấn) |
| `item_price` | `BIGINT` | `NULL` | Giá dự kiến (VNĐ) |
| `urgency_level` | `VARCHAR(20)` | `NULL` | Độ cấp thiết: `need_now`, `can_wait`, `considering` |
| `recommendation`| `VARCHAR(20)` | `NULL` | `buy`, `dont_buy`, `wait_sale`, `buy_used` |
| `confidence` | `INTEGER` | `NULL` | Điểm độ tin cậy AI (0-100) |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'` | `active`, `completed`, `cancelled` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `advice_messages`
Từng lượt tin nhắn hội thoại văn bản hoặc phiên âm giọng nói (`Sprint 3 / 02-03`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính tin nhắn |
| `session_id` | `UUID` | `NOT NULL REFERENCES advice_sessions(id) ON DELETE CASCADE` | Khóa ngoại phiên |
| `sender_type` | `VARCHAR(20)` | `NOT NULL CHECK (sender_type IN ('user', 'hami', 'system'))` | Đối tượng gửi |
| `content` | `TEXT` | `NOT NULL` | Nội dung văn bản |
| `audio_url` | `VARCHAR(500)` | `NULL` | Đường dẫn file âm thanh giọng nói (nếu có) |
| `metadata` | `JSONB` | `DEFAULT '{}'` | Bằng chứng, tham chiếu tồn kho/ngân sách |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm gửi |

#### Bảng `action_approvals`
Kế hoạch hành động do AI đề xuất chờ gia đình phê duyệt (`Sprint 3 / 09`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính kế hoạch |
| `session_id` | `UUID` | `NOT NULL REFERENCES advice_sessions(id) ON DELETE CASCADE` | Khóa ngoại phiên |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `action_type` | `VARCHAR(50)` | `NOT NULL` | `create_shared_goal`, `set_maintenance_reminder`, `cut_budget` |
| `action_payload`| `JSONB` | `NOT NULL` | Dữ liệu cấu hình hành động (số tiền, ngày hết hạn...) |
| `proposed_by` | `VARCHAR(20)` | `NOT NULL DEFAULT 'hami'` | HAMI đề xuất |
| `approved_by` | `UUID` | `NULL REFERENCES users(id)` | Người phê duyệt |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending'` | `pending`, `approved`, `rejected` |
| `approved_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm duyệt |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo |

---

### 3.6. Phân hệ 6: Tài chính gia đình, Dự báo & Kịch bản Tiết kiệm

#### Bảng `finance_accounts`
Tài khoản tài chính hoặc ví tiền chung của hộ (`src/data/finance.ts`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính tài khoản |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `account_name` | `VARCHAR(100)` | `NOT NULL` | Tên tài khoản ("Quỹ chi tiêu gia đình", "Ví dự phòng") |
| `account_type` | `VARCHAR(30)` | `NOT NULL DEFAULT 'shared_fund'` | `bank`, `e_wallet`, `cash`, `shared_fund` |
| `actual_balance`| `BIGINT` | `NOT NULL DEFAULT 0` | Số dư thực tế (VNĐ, VD: 32.500.000đ) |
| `available_balance`| `BIGINT` | `NOT NULL DEFAULT 0`| Số dư khả dụng sau khi trừ quỹ mục tiêu (VNĐ) |
| `currency` | `VARCHAR(10)` | `NOT NULL DEFAULT 'VND'` | Đơn vị tiền tệ |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `spending_categories`
Danh mục chi tiêu gia đình (`Sprint 4 / 03`: Ăn uống, Hóa đơn, Mua sắm, Di chuyển...).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính danh mục |
| `household_id` | `UUID` | `NULL REFERENCES households(id) ON DELETE CASCADE` | `NULL` là danh mục mặc định của hệ thống |
| `name` | `VARCHAR(100)` | `NOT NULL` | Tên danh mục |
| `icon` | `VARCHAR(50)` | `NOT NULL` | Tên icon Lucide |
| `color` | `VARCHAR(20)` | `NOT NULL DEFAULT '#0084FF'` | Mã màu hiển thị trên biểu đồ |
| `monthly_budget`| `BIGINT` | `NOT NULL DEFAULT 0` | Hạn mức ngân sách tháng (VNĐ) |

#### Bảng `transactions`
Lịch sử giao dịch thu chi của cả gia đình (`Sprint 4 / 02`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính giao dịch |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `account_id` | `UUID` | `NOT NULL REFERENCES finance_accounts(id)` | Tài khoản thanh toán |
| `category_id` | `UUID` | `NOT NULL REFERENCES spending_categories(id)` | Danh mục chi tiêu |
| `created_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Thành viên tạo giao dịch |
| `type` | `VARCHAR(20)` | `NOT NULL CHECK (type IN ('expense', 'income', 'transfer'))` | Loại giao dịch |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tên giao dịch (Đi chợ WinMart, Tiền điện...) |
| `amount` | `BIGINT` | `NOT NULL` | Số tiền giao dịch (VNĐ) |
| `transaction_date`| `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Ngày phát sinh giao dịch |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'completed'` | Trạng thái: `completed`, `pending`, `recurring` |
| `note` | `TEXT` | `NULL` | Ghi chú thêm |
| `receipt_id` | `UUID` | `NULL REFERENCES receipt_scans(id) ON DELETE SET NULL` | Nguồn từ quét hóa đơn (nếu có) |
| `vehicle_fuel_log_id`| `UUID` | `NULL REFERENCES vehicle_fuel_logs(id) ON DELETE SET NULL` | Nguồn từ đổ xăng (nếu có) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm ghi nhận |

#### Bảng `monthly_forecasts`
Dự báo chi tiêu tháng tới do AI tính toán (`PDF p.3`, `app/finance/next-month-forecast.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính bản dự báo |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `month_year` | `VARCHAR(7)` | `NOT NULL` | Tháng dự báo (định dạng `YYYY-MM`, VD: `2026-12`) |
| `baseline_predicted_amount`| `BIGINT`| `NOT NULL` | Mức dự báo cơ sở (VD: 19.800.000đ) |
| `buffer_amount` | `BIGINT` | `NOT NULL DEFAULT 0` | Dự phòng phát sinh (VD: 2.000.000đ) |
| `total_forecast` | `BIGINT` | `NOT NULL` | Tổng dự báo đề xuất (VD: 21.800.000đ) |
| `historical_average` | `BIGINT` | `NOT NULL` | Chi tiêu trung bình 3 tháng gần nhất |
| `category_breakdown` | `JSONB` | `NOT NULL DEFAULT '{}'` | Dự báo chi tiết theo từng danh mục |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm chạy thuật toán |

*Ràng buộc duy nhất*: `UNIQUE (household_id, month_year)`.

#### Bảng `anomaly_alerts`
Phát hiện chi tiêu bất thường hoặc mua lặp (`PDF p.4`, `app/finance/overspending-alert.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính cảnh báo |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `alert_type` | `VARCHAR(50)` | `NOT NULL` | `category_overspending`, `duplicate_purchase`, `unusual_spike` |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề cảnh báo |
| `content` | `TEXT` | `NOT NULL` | Lời giải thích từ HAMI |
| `detected_amount`| `BIGINT` | `NOT NULL` | Số tiền phát hiện vượt mức |
| `category_id` | `UUID` | `NULL REFERENCES spending_categories(id)` | Danh mục liên quan |
| `is_resolved` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Đã xử lý chưa |
| `user_action_taken`| `VARCHAR(50)`| `NULL` | Hành động người dùng chọn: `acknowledged`, `cut_budget`, `dismissed` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm cảnh báo |

#### Bảng `special_events`
Sự kiện phát sinh chi tiêu đặc biệt (`Sprint 4 / 06`: Tết Nguyên Đán, Sinh nhật...).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính sự kiện |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `name` | `VARCHAR(150)` | `NOT NULL` | Tên sự kiện |
| `start_date` | `DATE` | `NOT NULL` | Ngày bắt đầu |
| `end_date` | `DATE` | `NOT NULL` | Ngày kết thúc |
| `allocated_budget`| `BIGINT` | `NOT NULL` | Ngân sách riêng phân bổ (VNĐ) |
| `actual_spent` | `BIGINT` | `NOT NULL DEFAULT 0` | Số tiền thực tế đã chi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |

#### Bảng `savings_scenarios`
Mô phỏng kịch bản tiết kiệm What-If (`Sprint 4 / 07`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính kịch bản |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `name` | `VARCHAR(150)` | `NOT NULL` | Tên kịch bản (VD: "Cắt 20% ăn ngoài, dồn tiền mua xe") |
| `cut_category_id`| `UUID` | `NOT NULL REFERENCES spending_categories(id)` | Danh mục cần cắt giảm |
| `cut_percentage` | `INTEGER` | `NOT NULL CHECK (cut_percentage BETWEEN 1 AND 100)` | % cắt giảm |
| `monthly_saving_amount`| `BIGINT`| `NOT NULL` | Số tiền tiết kiệm thêm mỗi tháng |
| `target_goal_id` | `UUID` | `NULL` | Mục tiêu được chuyển tiền tiết kiệm sang |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |

---

### 3.7. Phân hệ 7: Mục tiêu chung & Hiệu quả Lời khuyên

#### Bảng `shared_goals`
Mục tiêu tài chính gia đình cùng tích lũy (`Sprint 4 / 08-09`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính mục tiêu |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `title` | `VARCHAR(150)` | `NOT NULL` | Tên mục tiêu (Quỹ du lịch Đà Nẵng, Mua máy giặt mới...) |
| `target_amount` | `BIGINT` | `NOT NULL` | Số tiền mục tiêu cần đạt (VNĐ) |
| `current_amount` | `BIGINT` | `NOT NULL DEFAULT 0` | Số tiền đã tích lũy hiện tại (VNĐ) |
| `deadline` | `DATE` | `NOT NULL` | Hạn chót hoàn thành |
| `icon` | `VARCHAR(50)` | `NOT NULL DEFAULT 'Target'` | Icon hiển thị |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'in_progress'` | `in_progress`, `achieved`, `cancelled` |
| `created_by` | `UUID` | `NOT NULL REFERENCES users(id)` | Người khởi tạo |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `goal_contributions`
Lịch sử đóng góp tiền vào mục tiêu chung theo từng thành viên.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính lượt đóng góp |
| `goal_id` | `UUID` | `NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE` | Khóa ngoại mục tiêu |
| `member_user_id`| `UUID` | `NOT NULL REFERENCES users(id)` | Thành viên thực hiện đóng góp |
| `amount` | `BIGINT` | `NOT NULL CHECK (amount > 0)` | Số tiền đóng góp (VNĐ) |
| `note` | `VARCHAR(255)` | `NULL` | Lời nhắn / ghi chú |
| `contributed_at`| `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm đóng góp |

#### Bảng `advice_impact_metrics`
Đo lường hiệu quả lời khuyên HAMI mang lại cho tài chính gia đình (`Sprint 4 / 10`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính chỉ số |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `month_year` | `VARCHAR(7)` | `NOT NULL` | Tháng thống kê (`YYYY-MM`) |
| `unplanned_spend_reduced_pct`| `INTEGER`| `NOT NULL DEFAULT 35` | % giảm chi ngoài kế hoạch (VD: 35%) |
| `total_money_saved` | `BIGINT` | `NOT NULL DEFAULT 0` | Tổng tiền tiết kiệm nhờ nghe lời khuyên HAMI (VNĐ) |
| `waste_reduced_kg` | `NUMERIC(6, 2)`| `NOT NULL DEFAULT 0.0` | Số kg thực phẩm tránh lãng phí |
| `calculated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm đo lường |

---

### 3.8. Phân hệ 8: Thông báo & Cài đặt Cá nhân

#### Bảng `notifications`
Trung tâm thông báo gia đình (`app/notifications/index.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính thông báo |
| `household_id` | `UUID` | `NOT NULL REFERENCES households(id) ON DELETE CASCADE` | Khóa ngoại hộ gia đình |
| `recipient_user_id`| `UUID` | `NULL REFERENCES users(id) ON DELETE CASCADE` | `NULL` là gửi tới tất cả thành viên trong hộ |
| `category` | `VARCHAR(30)` | `NOT NULL` | `inventory`, `finance`, `asset`, `system` |
| `type` | `VARCHAR(50)` | `NOT NULL` | `expiry_alert`, `overspending`, `maintenance_due`, `goal_reached` |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề thông báo |
| `body` | `TEXT` | `NOT NULL` | Nội dung chi tiết |
| `action_route` | `VARCHAR(255)` | `NULL` | Đường dẫn điều hướng trong app (VD: `/assets/maintenance`) |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Đã đọc chưa |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm gửi |

#### Bảng `user_notification_settings`
Cài đặt bật/tắt nhận thông báo của từng cá nhân (`app/notifications/settings.tsx`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `user_id` | `UUID` | `PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE` | Khóa chính theo người dùng |
| `notify_inventory_expiry` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Cảnh báo đồ ăn sắp hết hạn |
| `notify_inventory_low` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Nhắc mua khi đồ trong kho sắp hết |
| `notify_finance_overspending`| `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Cảnh báo khi chi tiêu vượt ngân sách |
| `notify_asset_maintenance` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Nhắc lịch bảo trì thiết bị & xe |
| `notify_daily_morning` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Tin nhắn chào buổi sáng từ HAMI |
| `quiet_hours_enabled` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Chế độ im lặng ban đêm |
| `quiet_start` | `TIME` | `NOT NULL DEFAULT '22:00:00'` | Bắt đầu im lặng |
| `quiet_end` | `TIME` | `NOT NULL DEFAULT '07:00:00'` | Kết thúc im lặng |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Thời điểm cập nhật cuối |

---

### 3.9. Phân hệ 9: Đăng ký HAMI Pro & Hóa đơn Gói cước

#### Bảng `subscriptions`
Gói cước của tài khoản cá nhân / hộ gia đình (`app/subscription/*`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính gói đăng ký |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id)` | Người mua gói cước |
| `household_id` | `UUID` | `NULL REFERENCES households(id)` | Hộ gia đình áp dụng |
| `plan_tier` | `VARCHAR(20)` | `NOT NULL CHECK (plan_tier IN ('free', 'pro', 'family'))` | Gói cước: `free`, `pro`, `family` |
| `billing_cycle` | `VARCHAR(20)` | `NOT NULL DEFAULT 'monthly'` | Chu kỳ thanh toán: `monthly`, `yearly` |
| `price_paid` | `BIGINT` | `NOT NULL DEFAULT 0` | Số tiền thực trả (VNĐ) |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'` | `active`, `cancelled`, `expired` |
| `start_date` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày bắt đầu gói |
| `current_period_end`| `TIMESTAMPTZ`| `NOT NULL` | Hạn gia hạn tiếp theo (VD: 20/12/2026) |
| `auto_renew` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Tự động gia hạn |
| `external_store` | `VARCHAR(30)` | `NULL` | Cổng mua: `apple_app_store`, `google_play`, `vnpay` |
| `external_transaction_id`| `VARCHAR(255)`| `NULL` | Mã giao dịch từ App Store / Google Play |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày cập nhật |

#### Bảng `subscription_invoices`
Lịch sử hóa đơn mua gói dịch vụ (`app/subscription/manage.tsx: "Xem hóa đơn"`).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Khóa chính hóa đơn |
| `subscription_id`| `UUID` | `NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE` | Khóa ngoại đăng ký |
| `invoice_number` | `VARCHAR(50)` | `NOT NULL UNIQUE` | Mã hóa đơn duy nhất (VD: `INV-202611-0089`) |
| `amount` | `BIGINT` | `NOT NULL` | Số tiền thanh toán (VNĐ) |
| `payment_status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'paid'` | `paid`, `refunded`, `failed` |
| `payment_method` | `VARCHAR(50)` | `NOT NULL` | `App Store`, `Google Play`, `Ví điện tử` |
| `paid_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Ngày thanh toán |

---

## 4. Chiến lược Chỉ mục (Indexing Strategy)

Để đảm bảo hiệu năng truy vấn dưới 50ms cho ứng dụng di động ngay cả khi dữ liệu tăng cao:

1. **Phân vùng dữ liệu đa người dùng (Multi-tenant B-Tree)**:
   ```sql
   CREATE INDEX idx_inventory_items_hh ON inventory_items (household_id, status);
   CREATE INDEX idx_transactions_hh_date ON transactions (household_id, transaction_date DESC);
   CREATE INDEX idx_assets_hh ON assets (household_id, category);
   CREATE INDEX idx_notifications_recipient ON notifications (household_id, recipient_user_id, is_read, created_at DESC);
   ```
2. **Tìm kiếm nhanh theo ngày hết hạn & bảo trì (Timeline Indexes)**:
   ```sql
   CREATE INDEX idx_inventory_expiry ON inventory_items (household_id, expiry_date) WHERE status != 'expired';
   CREATE INDEX idx_asset_maint_due ON asset_maintenance_schedules (next_due_date) WHERE is_completed = FALSE;
   CREATE INDEX idx_shared_goals_deadline ON shared_goals (household_id, deadline) WHERE status = 'in_progress';
   ```
3. **Tìm kiếm dữ liệu bán cấu trúc (GIN Index on JSONB)**:
   ```sql
   CREATE INDEX idx_receipt_scans_raw_data ON receipt_scans USING GIN (ocr_raw_data);
   CREATE INDEX idx_monthly_forecast_breakdown ON monthly_forecasts USING GIN (category_breakdown);
   ```

---

## 5. Chiến lược Di chuyển Dữ liệu (Database Migration Strategy)

1. **Công cụ Migration**: Quản lý bằng TypeORM Migrations hoặc Prisma Migrate tích hợp trong NestJS Backend.
2. **Nguyên tắc Zero-Downtime Migration**:
   - **Thêm cột mới**: Luôn đặt giá trị mặc định (`DEFAULT`) hoặc cho phép `NULL`, không lock bảng.
   - **Đổi tên / Xóa cột**: Thực hiện theo quy trình 3 pha (Deprecate $\rightarrow$ Dual-write $\rightarrow$ Cleanup) để client mobile chưa kịp update version mới không bị crash.
3. **Seeding Dữ liệu Mặc định (Initial Seeders)**:
   - Danh mục tồn kho mặc định (`inventory_categories`): Tủ lạnh, Đồ khô, Gia vị, Đồ dùng.
   - Danh mục chi tiêu chuẩn (`spending_categories`): Ăn uống (`#FF9500`), Mua sắm (`#0084FF`), Di chuyển (`#34C759`), Hóa đơn (`#AF52DE`), Giải trí (`#FF2D55`).

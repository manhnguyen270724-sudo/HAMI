# 04. Đặc tả Toàn bộ Hệ thống API (RESTful API Specification) — HAMI

> **Phạm vi & Nguồn căn cứ**: Tài liệu đặc tả kỹ thuật chi tiết toàn bộ giao diện lập trình ứng dụng (R5) cho **HAMI** — Trợ lý AI tiêu dùng cho gia đình Việt.
> - Toàn bộ endpoint, payload request/response, mã lỗi và phân quyền được đối chiếu đồng bộ 100% với:
>   1. `c:\Project\HAMI\docs\01-system-architecture-and-tech-stack.md` (Kiến trúc NestJS Modular Monolith).
>   2. `c:\Project\HAMI\docs\02-rbac-permission-matrix.md` (Guard Pipeline 5 bước, 3 vai trò, 3 công tắc riêng tư).
>   3. `c:\Project\HAMI\docs\03-database-schema.md` (Schema PostgreSQL 16).
>   4. 33 ảnh thiết kế Sprint 1–4 và toàn bộ 59 màn hình trong `app/`.

---

## 1. Quy ước Chung của Hệ thống API

### 1.1. Địa chỉ gốc & Định dạng Dữ liệu
- **Base URL**: `https://api.hami.app/api/v1`
- **Mã hóa ký tự**: `UTF-8`
- **Định dạng Payload**: `application/json` (trừ upload tệp sử dụng `multipart/form-data`)
- **Định dạng Ngày giờ**: Chuỗi ISO-8601 UTC (VD: `2026-11-29T10:30:00.000Z`)
- **Định dạng Tiền tệ**: Số nguyên VNĐ (`BIGINT`), không dùng số thập phân (VD: `89000` thay vì `89.000`).

### 1.2. Cơ chế Xác thực & Ngữ cảnh Hộ gia đình (Multi-tenancy)
Mọi request gửi tới các tài nguyên yêu cầu xác thực phải gửi kèm 2 Headers bắt buộc:
1. `Authorization: Bearer <access_token>` — JWT Access Token (hạn 15 phút).
2. `X-Household-Id: <household_uuid>` — ID của hộ gia đình hiện tại người dùng đang thao tác.

### 1.3. Cấu trúc Response Chuẩn
#### Response Thành công (`200 OK` / `201 Created`):
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-11-29T10:30:00.000Z",
    "requestId": "req_88ea215f"
  }
}
```

#### Response Thất bại (`4xx` / `5xx`):
```json
{
  "success": false,
  "statusCode": 403,
  "errorCode": "RBAC_INSUFFICIENT_ROLE",
  "message": "Bạn không có quyền thực hiện hành động này. Yêu cầu vai trò Quản lý chính hoặc Quản lý chi tiêu.",
  "details": [],
  "timestamp": "2026-11-29T10:30:00.000Z",
  "path": "/api/v1/finance/transactions"
}
```

---

## 2. Bảng Mã Lỗi Chuẩn (Error Code Catalog)

| Mã HTTP | Mã lỗi hệ thống (`errorCode`) | Ý nghĩa & Tình huống xảy ra |
|---|---|---|
| `400` | `VALIDATION_FAILED` | Dữ liệu đầu vào sai định dạng hoặc thiếu trường bắt buộc |
| `401` | `AUTH_UNAUTHORIZED` | Token bị thiếu, sai chữ ký hoặc đã hết hạn |
| `401` | `AUTH_TOKEN_REVOKED` | Token đã bị thu hồi (đăng xuất hoặc phiên bị hủy) |
| `403` | `HOUSEHOLD_MEMBERSHIP_REQUIRED`| Người dùng chưa tham gia hộ gia đình này hoặc bị tạm ngưng |
| `403` | `RBAC_INSUFFICIENT_ROLE` | Vai trò hiện tại không đủ quyền thực thi tài nguyên |
| `403` | `RBAC_PRIVACY_RESTRICTED` | Bị hạn chế bởi 1 trong 3 công tắc riêng tư gia đình (`PDF p.2`) |
| `403` | `ENTITLEMENT_PLAN_REQUIRED` | Tính năng chỉ dành cho gói trả phí (`HAMI Pro` hoặc `Family`) |
| `403` | `ENTITLEMENT_QUOTA_EXCEEDED`| Đã dùng hết hạn mức trong tháng (VD: quét hóa đơn, mục tiêu) |
| `404` | `RESOURCE_NOT_FOUND` | Không tìm thấy bản ghi trong hộ gia đình |
| `409` | `RESOURCE_CONFLICT` | Trùng lặp dữ liệu (số điện thoại, mã mời, biển số xe...) |
| `409` | `LAST_OWNER_CANNOT_LEAVE` | Chủ hộ duy nhất không thể rời nhóm trước khi chuyển quyền |
| `429` | `RATE_LIMIT_EXCEEDED` | Gửi quá nhiều yêu cầu trong thời gian ngắn (chống spam AI/SMS) |
| `500` | `INTERNAL_SERVER_ERROR` | Lỗi máy chủ nội bộ hoặc lỗi kết nối dịch vụ ngoài |

---

## 3. Thống kê & Danh mục Toàn bộ Endpoints theo 9 Phân hệ

Hệ thống HAMI bao gồm **62 API Endpoints** chuẩn được phân bổ chi tiết như sau:

| STT | Phân hệ nghiệp vụ | Số lượng Endpoints | Mô tả phạm vi |
|:---:|---|:---:|---|
| **1** | **Xác thực & Onboarding** | 7 | Đăng ký, OTP, OAuth Google/Apple, Refresh Token, Hồ sơ cá nhân |
| **2** | **Quản lý Hộ gia đình & Thành viên** | 8 | Tạo/vào hộ, danh sách thành viên, phân quyền, khu vực nhà, mã mời |
| **3** | **Quyền riêng tư & AI Learned Data** | 6 | 3 công tắc riêng tư, dữ liệu HAMI đã học, xuất ZIP, xóa vĩnh viễn |
| **4** | **Kho nhà & Nhập liệu Đa phương thức**| 9 | Tồn kho, phân loại, quét hóa đơn OCR, mã vạch, giọng nói |
| **5** | **Tài sản, Bảo trì & Xe gia đình** | 8 | Thiết bị, lịch bảo trì, nhật ký xe (Odo/xăng), AI Sửa hay thay |
| **6** | **Hỏi HAMI & Tư vấn Mua sắm AI** | 7 | Chat text/voice, form tư vấn, tiến trình phân tích, phê duyệt |
| **7** | **Tài chính gia đình & Dự báo** | 9 | Số dư ví, giao dịch, ngân sách, dự báo tháng tới, sự kiện, kịch bản |
| **8** | **Mục tiêu chung & Hiệu quả AI** | 5 | Tạo mục tiêu, đóng góp tiền, mô phỏng tăng tốc, chỉ số tiết kiệm |
| **9** | **Thông báo & Đăng ký HAMI Pro** | 6 | Danh sách thông báo, cài đặt nhắc nhở, nâng cấp gói, IAP Webhook |
| **TỔNG**| **Toàn bộ hệ thống** | **62 Endpoints** | Đầy đủ 100% tính năng trên ứng dụng di động HAMI |

---

## 4. Đặc tả Chi tiết Các API Endpoints

### 4.1. Phân hệ 1: Xác thực & Onboarding (`/api/v1/auth`, `/api/v1/users`)

#### `POST /api/v1/auth/request-otp`
- **Mô tả**: Gửi mã OTP xác thực qua số điện thoại để đăng nhập / đăng ký.
- **Phân quyền**: Công khai (`Public`).
- **Request Body**:
  ```json
  {
    "phone": "0987654321"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "message": "Mã OTP đã được gửi",
      "retryAfterSeconds": 60
    }
  }
  ```

#### `POST /api/v1/auth/verify-otp`
- **Mô tả**: Xác thực mã OTP và cấp phát cặp token JWT.
- **Phân quyền**: Công khai (`Public`).
- **Request Body**:
  ```json
  {
    "phone": "0987654321",
    "otpCode": "123456",
    "deviceInfo": "iPhone 15 Pro, iOS 18"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "rf_77a9c8...",
      "expiresIn": 900,
      "user": {
        "id": "u_9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        "phone": "0987654321",
        "fullName": "Nguyễn Văn A",
        "hasHousehold": true,
        "defaultHouseholdId": "hh_4f8a3d12-6b21-4cf1-8d2a-7e9b4a112233"
      }
    }
  }
  ```

#### `POST /api/v1/auth/oauth-login`
- **Mô tả**: Đăng nhập bằng Google hoặc Apple ID.
- **Request Body**:
  ```json
  {
    "provider": "google",
    "idToken": "eyJhbGciOi..."
  }
  ```

#### `POST /api/v1/auth/refresh-token`
- **Mô tả**: Làm mới Access Token khi token cũ hết hạn (15 phút).
- **Request Body**: `{ "refreshToken": "rf_77a9c8..." }`

#### `POST /api/v1/auth/logout`
- **Mô tả**: Đăng xuất và thu hồi Refresh Token trong Redis.
- **Headers**: `Authorization: Bearer <token>`

#### `GET /api/v1/users/me`
- **Mô tả**: Lấy thông tin tài khoản cá nhân của người dùng hiện tại.

#### `PATCH /api/v1/users/me`
- **Mô tả**: Cập nhật họ tên, ảnh đại diện người dùng.

---

### 4.2. Phân hệ 2: Quản lý Hộ gia đình & Phân quyền (`/api/v1/households`)

#### `POST /api/v1/households`
- **Mô tả**: Tạo không gian sống gia đình mới (`Sprint 1 / 04`). Người tạo tự động thành `owner`.
- **Phân quyền**: Mọi người dùng đã đăng nhập (`Non-HH`).
- **Request Body**:
  ```json
  {
    "name": "Tổ ấm HAMI",
    "housingType": "apartment",
    "address": "Chung cư Sunrise City, Q.7, TP.HCM",
    "areas": ["Bếp", "Phòng khách", "Phòng ngủ", "Kho", "Nhà xe"]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "data": {
      "id": "hh_4f8a3d12-6b21-4cf1-8d2a-7e9b4a112233",
      "name": "Tổ ấm HAMI",
      "role": "owner"
    }
  }
  ```

#### `GET /api/v1/households/current`
- **Mô tả**: Lấy thông tin chi tiết hộ gia đình, danh sách khu vực và các thành viên.
- **Headers**: `Authorization`, `X-Household-Id`.

#### `PATCH /api/v1/households/current`
- **Mô tả**: Cập nhật tên nhà, danh sách khu vực sống.
- **Phân quyền**: Chỉ `owner`.

#### `POST /api/v1/households/invitations`
- **Mô tả**: Tạo mã mời để mời người thân gia nhập (`Sprint 1 / 05`).
- **Phân quyền**: `owner` hoặc `finance`.
- **Request Body**:
  ```json
  {
    "assignedRole": "member",
    "maxUses": 1,
    "expiresInDays": 7
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "data": {
      "inviteCode": "HAMI888",
      "inviteUrl": "https://hami.app/join?code=HAMI888",
      "expiresAt": "2026-12-06T10:30:00.000Z"
    }
  }
  ```

#### `POST /api/v1/households/join`
- **Mô tả**: Thành viên nhập mã mời để vào gia đình (`create-or-join.tsx`).
- **Request Body**: `{ "inviteCode": "HAMI888" }`

#### `GET /api/v1/households/current/members`
- **Mô tả**: Danh sách thành viên kèm vai trò (`owner`, `finance`, `member`).

#### `PATCH /api/v1/households/current/members/:memberId`
- **Mô tả**: Thay đổi vai trò hoặc biệt danh của thành viên.
- **Phân quyền**: Chỉ `owner`.

#### `DELETE /api/v1/households/current/members/:memberId`
- **Mô tả**: Xóa thành viên khỏi hộ (hoặc tự rời hộ). Không được xóa `owner` duy nhất.

---

### 4.3. Phân hệ 3: Quyền riêng tư & AI Learned Data (`/api/v1/households/current/privacy`)

#### `GET /api/v1/households/current/privacy`
- **Mô tả**: Lấy trạng thái 3 công tắc quyền riêng tư theo tài liệu PDF trang 2.
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "ownerViewAll": true,
      "memberViewDetailedExpense": false,
      "useReceiptsForRecommendations": true
    }
  }
  ```

#### `PATCH /api/v1/households/current/privacy`
- **Mô tả**: Bật/tắt 3 công tắc riêng tư.
- **Phân quyền**: Chỉ `owner`.
- **Request Body**:
  ```json
  {
    "ownerViewAll": true,
    "memberViewDetailedExpense": true,
    "useReceiptsForRecommendations": true
  }
  ```

#### `GET /api/v1/households/current/learned-data`
- **Mô tả**: Danh sách dữ liệu thói quen, sở thích do AI học (`PDF p.2`).
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "ld_1",
        "category": "shopping",
        "content": "Gia đình hay dùng sữa tươi TH True Milk ít đường",
        "confidence": 95,
        "isConfirmed": true
      },
      {
        "id": "ld_2",
        "category": "schedule",
        "content": "Thường đi siêu thị vào chiều Chủ Nhật",
        "confidence": 88,
        "isConfirmed": true
      }
    ]
  }
  ```

#### `DELETE /api/v1/households/current/learned-data/:id`
- **Mô tả**: Xóa một thông tin AI đã học khi người dùng muốn AI quên đi.
- **Phân quyền**: `owner` hoặc `finance`.

#### `POST /api/v1/households/current/export-data`
- **Mô tả**: Xuất toàn bộ dữ liệu gia đình ra file nén ZIP (`PDF p.2: "Xuất dữ liệu"`).
- **Phân quyền**: Chỉ `owner`.

#### `DELETE /api/v1/households/current/erase-all-data`
- **Mô tả**: Xóa vĩnh viễn toàn bộ dữ liệu của ngôi nhà (`PDF p.2: "Xóa toàn bộ dữ liệu"`).
- **Phân quyền**: Chỉ `owner` (yêu cầu nhập lại mật khẩu/OTP để xác nhận).

---

### 4.4. Phân hệ 4: Kho nhà & Nhập liệu Đa phương thức (`/api/v1/inventory`)

#### `GET /api/v1/inventory/items`
- **Mô tả**: Danh sách tồn kho theo nhóm (Tủ lạnh, Đồ khô, Gia vị, Đồ dùng) và tìm kiếm (`Sprint 2 / 01`).
- **Query Params**: `categoryId`, `status` (`good`, `low`, `expiring_soon`), `search`.
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "totalItems": 55,
      "updatedPercentage": 92,
      "items": [
        {
          "id": "item_1",
          "name": "Sữa tươi TH True Milk 1L",
          "category": "Tủ lạnh",
          "location": "Ngăn mát",
          "quantity": 2.0,
          "unit": "hộp",
          "unitPrice": 38000,
          "expiryDate": "2026-12-05",
          "status": "expiring_soon"
        }
      ]
    }
  }
  ```

#### `POST /api/v1/inventory/items`
- **Mô tả**: Thêm thủ công vật phẩm mới vào kho (`Sprint 2 / 08`).
- **Phân quyền**: Mọi vai trò (`owner`, `finance`, `member`).
- **Request Body**:
  ```json
  {
    "name": "Trứng gà Ba Huân (Hộp 10 quả)",
    "categoryId": "cat_fridge",
    "location": "Tủ lạnh",
    "quantity": 1,
    "unit": "hộp",
    "unitPrice": 34000,
    "expiryDate": "2026-12-15"
  }
  ```

#### `PATCH /api/v1/inventory/items/:id/quantity`
- **Mô tả**: Tăng/giảm số lượng nhanh khi dùng hoặc nạp thêm.

#### `DELETE /api/v1/inventory/items/:id`
- **Mô tả**: Xóa vật phẩm khỏi kho nhà.

#### `POST /api/v1/inventory/receipt-ocr`
- **Mô tả**: Tải ảnh hóa đơn lên để AI bóc tách tự động (`Sprint 2 / 03`).
- **Content-Type**: `multipart/form-data` (`file: image/jpeg`).
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "receiptId": "rec_001",
      "merchantName": "WinMart+ Nam Long",
      "invoiceDate": "2026-11-28",
      "totalAmount": 425000,
      "detectedItems": [
        {
          "itemName": "Sữa tươi TH True Milk 1L",
          "quantity": 2,
          "unitPrice": 38000,
          "totalPrice": 76000,
          "matchedInventoryId": "item_1"
        },
        {
          "itemName": "Gạo ST25 Ông Cua 5kg",
          "quantity": 1,
          "unitPrice": 185000,
          "totalPrice": 185000,
          "matchedInventoryId": null
        }
      ]
    }
  }
  ```

#### `POST /api/v1/inventory/receipt-ocr/:receiptId/confirm`
- **Mô tả**: Xác nhận các mặt hàng sau khi sửa đổi từ OCR để nhập vào kho và tùy chọn đồng bộ sang Tài chính (`Sprint 2 / 04`).

#### `GET /api/v1/inventory/barcode/:barcode`
- **Mô tả**: Quét mã vạch tra cứu tên sản phẩm, thương hiệu từ cơ sở dữ liệu (`Sprint 2 / 05`).

#### `POST /api/v1/inventory/voice-parse`
- **Mô tả**: Phân tích đoạn ghi âm tiếng Việt thành danh sách vật phẩm nhập kho (`Sprint 2 / 07`).
- **Request Body**: `{ "transcript": "Vừa mua 2 hộp sữa chua Vinamilk với nửa ký thịt bò" }`

---

### 4.5. Phân hệ 5: Tài sản, Thiết bị, Bảo trì & Xe của gia đình (`/api/v1/assets`, `/api/v1/vehicles`)

#### `GET /api/v1/assets`
- **Mô tả**: Danh sách 24 tài sản, tổng giá trị tài sản 186 triệu (`app/assets/index.tsx`).

#### `POST /api/v1/assets`
- **Mô tả**: Thêm tài sản/thiết bị mới bằng camera scan AI hoặc nhập tay (`app/assets/add.tsx`).
- **Request Body**:
  ```json
  {
    "name": "Máy lạnh phòng khách",
    "category": "appliance",
    "modelNumber": "Daikin FTKA35",
    "purchaseDate": "2021-04-10",
    "purchasePrice": 12500000,
    "location": "Phòng khách"
  }
  ```

#### `GET /api/v1/assets/:id`
- **Mô tả**: Chi tiết thiết bị (Tủ lạnh Samsung, máy giặt...) và tài liệu liên quan (`app/assets/detail.tsx`).

#### `GET /api/v1/assets/maintenance/schedules`
- **Mô tả**: Lịch bảo trì sắp tới và đã hoàn thành theo dải lịch tháng (`app/assets/maintenance.tsx`).

#### `POST /api/v1/assets/maintenance/:scheduleId/complete`
- **Mô tả**: Đánh dấu đã hoàn thành vệ sinh dàn lạnh/thay lõi lọc.

#### `GET /api/v1/vehicles/:id`
- **Mô tả**: Theo dõi xe Toyota Vios: Odo 39.380km, còn 620km đến kỳ bảo dưỡng, hạn đăng kiểm & bảo hiểm (`PDF p.1`, `app/assets/vehicle.tsx`).

#### `POST /api/v1/vehicles/:id/fuel-logs`
- **Mô tả**: Ghi nhận đổ xăng hoặc cập nhật Odo (`PDF p.1`). Tự động sinh giao dịch tài chính nếu bật `syncToFinance`.
- **Request Body**:
  ```json
  {
    "odometer": 39380,
    "cost": 850000,
    "volumeLiters": 35.5,
    "syncToFinance": true
  }
  ```

#### `POST /api/v1/assets/:id/repair-or-replace`
- **Mô tả**: Phân tích AI "Sửa hay thay?" máy giặt cũ (`app/assets/repair-or-replace.tsx`).
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "yearsUsed": 8,
      "estimatedRepairCost": 3200000,
      "newReplacementCost": 8500000,
      "powerExcessPercent": 28,
      "recommendation": "replace",
      "confidence": 84,
      "summary": "Chi phí sửa bằng 38% giá máy mới, thiết bị đã gần hết vòng đời. HAMI khuyên: Nên thay mới."
    }
  }
  ```

---

### 4.6. Phân hệ 6: Hỏi HAMI (AI Chat, Tư vấn Mua sắm & Phê duyệt) (`/api/v1/ask-hami`)

#### `POST /api/v1/ask-hami/sessions`
- **Mô tả**: Khởi tạo phiên trò chuyện hoặc tư vấn mua sắm với Quả cầu AI Hologram (`Sprint 3 / 01`).

#### `POST /api/v1/ask-hami/sessions/:id/messages`
- **Mô tả**: Gửi tin nhắn văn bản hoặc giọng nói (`Sprint 3 / 02-03`).

#### `POST /api/v1/ask-hami/purchase-advice`
- **Mô tả**: Gửi form yêu cầu tư vấn mua món đồ cụ thể (`Sprint 3 / 04`).
- **Request Body**:
  ```json
  {
    "itemName": "Nồi chiên không dầu Philips 5L",
    "estimatedPrice": 2500000,
    "urgencyLevel": "can_wait",
    "reason": "Muốn làm đồ nướng cho con vào cuối tuần"
  }
  ```

#### `GET /api/v1/ask-hami/sessions/:id/analysis-progress`
- **Mô tả**: Nhận trạng thái phân tích 4 bước của AI (`Sprint 3 / 05`: Tồn kho $\rightarrow$ Ngân sách $\rightarrow$ Mục tiêu $\rightarrow$ Kết luận).

#### `GET /api/v1/ask-hami/sessions/:id/result`
- **Mô tả**: Kết quả tư vấn HAMI (Nên mua/Chưa nên mua) kèm độ tin cậy và bằng chứng (`Sprint 3 / 06-08`).

#### `POST /api/v1/ask-hami/sessions/:id/action-proposal`
- **Mô tả**: HAMI đề xuất tạo mục tiêu chung hoặc đặt lịch nhắc nhở sau phân tích.

#### `POST /api/v1/ask-hami/action-approvals/:approvalId/decide`
- **Mô tả**: Thành viên gia đình phê duyệt hoặc từ chối kế hoạch hành động (`Sprint 3 / 09`).
- **Phân quyền**: `owner` hoặc `finance`.
- **Request Body**: `{ "decision": "approved" }`

---

### 4.7. Phân hệ 7: Tài chính gia đình, Dự báo & Kịch bản (`/api/v1/finance`)

#### `GET /api/v1/finance/overview`
- **Mô tả**: Tổng quan tài chính: Số dư thực tế, số dư khả dụng, tổng chi tiêu tháng này (`Sprint 4 / 01`).

#### `GET /api/v1/finance/transactions`
- **Mô tả**: Danh sách thu chi của hộ gia đình với 3 tab: `completed`, `pending`, `recurring` (`Sprint 4 / 02`).

#### `POST /api/v1/finance/transactions`
- **Mô tả**: Thêm thủ công một giao dịch thu chi.
- **Phân quyền**: `owner` hoặc `finance` (nếu `member`, chỉ ghi nhận khoản chi cá nhân).

#### `GET /api/v1/finance/categories`
- **Mô tả**: Danh mục chi tiêu theo Tháng/Quý kèm % đã dùng so với ngân sách (`Sprint 4 / 03`).

#### `GET /api/v1/finance/next-month-forecast`
- **Mô tả**: AI dự báo chi tiêu tháng tới (Cơ sở 19.8tr + Dự phòng 2tr = 21.8tr) (`PDF p.3`, `Sprint 4 / 04`).
- **Phân quyền**: Yêu cầu gói `pro` hoặc `family`.

#### `GET /api/v1/finance/anomalies`
- **Mô tả**: Danh sách cảnh báo chi tiêu vượt mức hoặc mua lặp (`PDF p.4`, `Sprint 4 / 05`).

#### `POST /api/v1/finance/anomalies/:id/acknowledge`
- **Mô tả**: Ghi nhận cảnh báo và lưu phản hồi của người dùng vào bộ nhớ AI (`PDF p.4`).

#### `GET /api/v1/finance/special-events`
- **Mô tả**: Danh sách sự kiện đặc biệt (Tết, Sinh nhật...) (`Sprint 4 / 06`).

#### `POST /api/v1/finance/savings-scenarios/simulate`
- **Mô tả**: Chạy mô phỏng kịch bản tiết kiệm "Cắt 20% ăn ngoài" (`Sprint 4 / 07`).
- **Request Body**:
  ```json
  {
    "cutCategoryId": "cat_dining",
    "cutPercentage": 20
  }
  ```

---

### 4.8. Phân hệ 8: Mục tiêu chung & Hiệu quả Lời khuyên (`/api/v1/goals`)

#### `GET /api/v1/goals`
- **Mô tả**: Danh sách các mục tiêu chung của gia đình (`Sprint 4 / 08`).
- **Phân quyền**: Mọi thành viên trong hộ đều được xem.

#### `POST /api/v1/goals`
- **Mô tả**: Tạo mục tiêu chung mới (Mua xe, Quỹ du lịch...).
- **Phân quyền**: `owner` hoặc `finance`. (Gói Free: bị chặn; Pro: tối đa 3; Family: không giới hạn).

#### `GET /api/v1/goals/:id`
- **Mô tả**: Chi tiết mục tiêu: tiến độ %, danh sách thành viên đóng góp, mô phỏng tăng tốc (`Sprint 4 / 09`).

#### `POST /api/v1/goals/:id/contribute`
- **Mô tả**: Thành viên đóng góp tiền vào quỹ mục tiêu chung.
- **Request Body**:
  ```json
  {
    "amount": 2000000,
    "note": "Bố góp tiền thưởng tháng 11"
  }
  ```

#### `GET /api/v1/goals/advice-impact`
- **Mô tả**: Báo cáo hiệu quả: Giảm 35% chi ngoài kế hoạch, tiền tiết kiệm và thực phẩm tránh lãng phí (`Sprint 4 / 10`).

---

### 4.9. Phân hệ 9: Thông báo & Đăng ký HAMI Pro (`/api/v1/notifications`, `/api/v1/subscriptions`)

#### `GET /api/v1/notifications`
- **Mô tả**: Lấy danh sách thông báo theo bộ lọc: Tất cả, Kho nhà, Tài chính, Thiết bị (`app/notifications/index.tsx`).

#### `PATCH /api/v1/notifications/:id/read`
- **Mô tả**: Đánh dấu thông báo đã đọc.

#### `GET /api/v1/notifications/settings`
- **Mô tả**: Lấy 6 tùy chọn cài đặt bật/tắt nhận thông báo (`app/notifications/settings.tsx`).

#### `PATCH /api/v1/notifications/settings`
- **Mô tả**: Cập nhật cài đặt thông báo và khung giờ yên lặng.

#### `GET /api/v1/subscriptions/current`
- **Mô tả**: Kiểm tra gói hiện tại (`free`, `pro`, `family`), ngày gia hạn tiếp theo (`app/subscription/manage.tsx`).

#### `POST /api/v1/subscriptions/verify-store-receipt`
- **Mô tả**: Xác thực biên lai thanh toán từ Apple In-App Purchase hoặc Google Play Billing (`app/subscription/checkout.tsx`).
- **Request Body**:
  ```json
  {
    "planTier": "pro",
    "billingCycle": "monthly",
    "store": "apple_app_store",
    "receiptData": "MIIb..."
  }
  ```

---

## 5. Tích hợp API Bên Thứ Ba (Third-Party Integrations)

### 5.1. Dịch vụ OCR & Nhận diện Hóa đơn
- **Nhà cung cấp đề xuất**: Google Cloud Vision API hoặc VNPT SmartVision.
- **Đầu vào**: Base64 hoặc Signed URL từ Cloud Storage (Vùng 1 - Ephemeral).
- **Chính sách bảo mật**: Xóa file ảnh gốc ngay sau khi OCR hoàn tất để bảo đảm quyền riêng tư theo cam kết tại `app/legal/privacy.tsx`.

### 5.2. Nhận diện Giọng nói Tiếng Việt (Vietnamese Speech-to-Text)
- **Engine**: Gemini Multimodal Audio hoặc FPT.AI Speech.
- **Tính năng**: Chuyển giọng nói từ micro của ứng dụng thành văn bản có dấu chuẩn xác trong vòng dưới 800ms.

### 5.3. Thông báo đẩy Di động (Mobile Push Notifications)
- **Hạ tầng**: Firebase Cloud Messaging (FCM) cho Android & Apple Push Notification service (APNs) cho iOS.
- **Payload Data**: Kèm `actionRoute` để khi người dùng nhấn vào thông báo, app tự động mở đúng màn hình tương ứng.

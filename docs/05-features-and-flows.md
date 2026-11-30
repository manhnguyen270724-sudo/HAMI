# 05. Bảng Chức năng Chi tiết & Luồng Hoạt động (Features & Workflows) — HAMI

> **Phạm vi & Nguồn căn cứ**: Tài liệu đặc tả chức năng chi tiết và luồng dữ liệu (R6) cho hệ thống **HAMI** — Trợ lý AI tiêu dùng cho gia đình Việt.
> - Bảng ma trận đối chiếu toàn diện 100% màn hình trong `app/`, ảnh thiết kế trong 4 thư mục Sprint và tài liệu PDF.
> - Ánh xạ chi tiết: **Màn hình $\leftrightarrow$ Tính năng $\leftrightarrow$ Vai trò RBAC $\leftrightarrow$ API Endpoints $\leftrightarrow$ Bảng Cơ sở Dữ liệu**.
> - Sơ đồ **Data Flow** và **Activity Flow** (chuẩn cú pháp Mermaid) cho cả 9 phân hệ nghiệp vụ cốt lõi.

---

## 1. Bảng Ma trận Chức năng Chi tiết (Comprehensive Traceability Matrix)

| STT | Tên màn hình / Route (`app/`) | Tính năng nghiệp vụ | Nguồn căn cứ | Vai trò tối thiểu | API Endpoints liên kết | Bảng CSDL liên quan |
|:---:|---|---|---|---|---|---|
| **1.1** | `(onboarding)/splash.tsx` | Màn hình khởi động, logo HAMI mascot | Sprint 1 / 01 | Public | Không gọi API | Không |
| **1.2** | `(onboarding)/welcome.tsx` | Giới thiệu giá trị HAMI, "Bắt đầu ngay" / "Tôi đã có tài khoản" | Sprint 1 / 02 | Public | `POST /api/v1/auth/verify-otp` | `users`, `refresh_tokens` |
| **1.3** | `(onboarding)/create-or-join.tsx` | Chọn Tạo gia đình mới hoặc Tham gia gia đình bằng mã mời | Sprint 1 / 03 | Non-HH | `POST /api/v1/households`, `POST /api/v1/households/join` | `households`, `household_members`, `household_invitations` |
| **1.4** | `(onboarding)/household-profile.tsx` | Thiết lập tên nhà, loại nhà (chung cư/nhà phố), danh sách khu vực | Sprint 1 / 04 | Non-HH | `POST /api/v1/households` | `households`, `household_privacy_settings` |
| **1.5** | `(onboarding)/invite-roles.tsx` | Mời thành viên, phân vai trò (Quản lý chính, Quản lý chi tiêu, Thành viên) | Sprint 1 / 05 | Owner | `POST /api/v1/households/invitations` | `household_invitations`, `household_members` |
| **2.1** | `(tabs)/index.tsx` | Trang chủ: Lời chào ngữ cảnh, Việc hôm nay, Chi tiêu tháng này, Nhận định AI | Sprint 1 / 06 | Member | `GET /api/v1/finance/overview`, `GET /api/v1/inventory/items` | `finance_accounts`, `inventory_items`, `anomaly_alerts` |
| **2.2** | `(tabs)/index.tsx` (Phát hiện thay đổi) | Popup: "HAMI nhận thấy một thay đổi" (phát hiện mua lặp, ghi nhớ câu trả lời) | PDF p.4 | Member | `GET /api/v1/finance/anomalies`, `POST /api/v1/finance/anomalies/:id/ack` | `anomaly_alerts`, `household_learned_data` |
| **3.1** | `(tabs)/family.tsx` | Quản lý gia đình: Danh sách thành viên, vai trò, chỉnh sửa khu vực nhà | Sprint 1 / 05 | Member (xem), Owner (sửa) | `GET /api/v1/households/current`, `PATCH /api/v1/households/current` | `households`, `household_members` |
| **3.2** | `(tabs)/family.tsx` (Quyền riêng tư) | 3 công tắc quyền riêng tư theo PDF trang 2 | PDF p.2 | Owner | `GET /api/v1/households/current/privacy`, `PATCH /.../privacy` | `household_privacy_settings` |
| **3.3** | `(tabs)/family.tsx` (Dữ liệu đã học) | Quản lý sở thích/thói quen AI đã học, xóa từng mục, xuất ZIP, xóa sạch | PDF p.2 | Owner/Finance | `GET/DELETE /api/v1/households/current/learned-data`, `POST /export-data` | `household_learned_data` |
| **4.1** | `(tabs)/inventory.tsx` | Kho nhà: 4 nhóm (Tủ lạnh, Đồ khô...), % cập nhật, tìm kiếm, cảnh báo | Sprint 2 / 01 | Member | `GET /api/v1/inventory/items`, `PATCH /api/v1/inventory/items/:id/quantity` | `inventory_items`, `inventory_categories` |
| **4.2** | `inventory/receipt-scanner.tsx` | Quét hóa đơn: Camera chụp hóa đơn siêu thị | Sprint 2 / 03 | Member | `POST /api/v1/inventory/receipt-ocr` | `receipt_scans` |
| **4.3** | `inventory/receipt-confirm.tsx` | Xác nhận hóa đơn OCR: Chỉnh sửa giá/số lượng, nhập kho & đồng bộ tài chính | Sprint 2 / 04 | Member | `POST /api/v1/inventory/receipt-ocr/:id/confirm` | `receipt_items`, `inventory_items`, `transactions` |
| **4.4** | `inventory/barcode-scanner.tsx` | Quét mã vạch sản phẩm trên bao bì | Sprint 2 / 05 | Member | `GET /api/v1/inventory/barcode/:barcode` | `inventory_items` |
| **4.5** | `inventory/image-recognition.tsx` | Nhận diện hình ảnh thực phẩm bằng AI Vision | Sprint 2 / 06 | Member | `POST /api/v1/inventory/image-recognize` | `inventory_items` |
| **4.6** | `inventory/voice-input.tsx` | Nhập kho bằng giọng nói tiếng Việt | Sprint 2 / 07 | Member | `POST /api/v1/inventory/voice-parse` | `inventory_items` |
| **4.7** | `inventory/manual-entry.tsx` | Form nhập tay mặt hàng: tên, nhóm, hạn dùng, giá | Sprint 2 / 08 | Member | `POST /api/v1/inventory/items` | `inventory_items` |
| **5.1** | `assets/index.tsx` | Danh sách 24 tài sản (tổng 186 triệu), bộ lọc Đồ điện, Nội thất, Xe | Mockup | Member | `GET /api/v1/assets` | `assets`, `vehicles` |
| **5.2** | `assets/add.tsx` | Thêm tài sản: Camera AI quét máy lạnh Daikin, nhận diện tự động | Mockup | Member | `POST /api/v1/assets` | `assets` |
| **5.3** | `assets/detail.tsx` | Chi tiết Tủ lạnh Samsung: Model, ngày mua, hạn bảo hành, tài liệu | Mockup | Member | `GET /api/v1/assets/:id` | `assets`, `asset_maintenance_schedules` |
| **5.4** | `assets/vehicle.tsx` | Xe Toyota Vios: Odo 39.380km, còn 620km bảo dưỡng, đổ xăng, hạn đăng kiểm | PDF p.1 & Mockup | Member (xem), Finance (đổ xăng) | `GET /api/v1/vehicles/:id`, `POST /api/v1/vehicles/:id/fuel-logs` | `vehicles`, `vehicle_fuel_logs`, `transactions` |
| **5.5** | `assets/maintenance.tsx` | Lịch bảo trì theo tháng: Sắp tới, Đã hoàn thành | Mockup | Member | `GET /api/v1/assets/maintenance/schedules` | `asset_maintenance_schedules` |
| **5.6** | `assets/repair-or-replace.tsx` | Sửa hay thay? Máy giặt Electrolux 8 năm, AI phân tích chi phí & khuyên thay | Mockup | Finance | `POST /api/v1/assets/:id/repair-or-replace` | `repair_replace_evaluations` |
| **6.1** | `(tabs)/ask-hami.tsx` | Hỏi HAMI: Quả cầu AI Hologram 3D phát sáng, các gợi ý câu hỏi | Sprint 3 / 01 | Member | `POST /api/v1/ask-hami/sessions` | `advice_sessions` |
| **6.2** | `ask-hami/text-chat.tsx` | Trò chuyện văn bản với trợ lý AI HAMI | Sprint 3 / 02 | Member | `POST /api/v1/ask-hami/sessions/:id/messages` | `advice_messages` |
| **6.3** | `ask-hami/voice-listening.tsx` | Giao tiếp giọng nói với quả cầu AI đa sắc | Sprint 3 / 03 | Member | `POST /api/v1/ask-hami/sessions/:id/messages` (voice) | `advice_messages` |
| **6.4** | `ask-hami/purchase-advice-input.tsx`| Form tư vấn mua sắm: Món đồ, giá tiền, mức cần thiết | Sprint 3 / 04 | Member | `POST /api/v1/ask-hami/purchase-advice` | `advice_sessions` |
| **6.5** | `ask-hami/ai-analyzing.tsx` | Màn hình loading phân tích 4 bước (Kho, Tiền, Mục tiêu, Lời khuyên) | Sprint 3 / 05 | Member | `GET /api/v1/ask-hami/sessions/:id/analysis-progress` | `advice_sessions` |
| **6.6** | `ask-hami/advice-result.tsx` | Kết luận tư vấn: "Chưa nên mua lúc này" kèm lời khuyên tiết kiệm | Sprint 3 / 06 | Member | `GET /api/v1/ask-hami/sessions/:id/result` | `advice_sessions` |
| **6.7** | `ask-hami/evidence-confidence.tsx` | Độ tin cậy (89%) và chi tiết 3 bằng chứng thực tế | Sprint 3 / 07-08 | Member | `GET /api/v1/ask-hami/sessions/:id/result` | `advice_sessions` |
| **6.8** | `ask-hami/action-approval.tsx` | Phê duyệt hành động: Tạo mục tiêu chung / Đặt lịch nhắc | Sprint 3 / 09 | Finance | `POST /api/v1/ask-hami/action-approvals/:id/decide` | `action_approvals`, `shared_goals` |
| **7.1** | `(tabs)/finance.tsx` | Tài chính: Số dư thực tế / khả dụng, dòng tiền, hạn mức danh mục | Sprint 4 / 01 | Member* (nếu bật toggle) | `GET /api/v1/finance/overview` | `finance_accounts`, `spending_categories` |
| **7.2** | `finance/transactions.tsx` | Lịch sử thu chi (3 tab: Đã hoàn tất, Đang chờ, Định kỳ) | Sprint 4 / 02 | Member* / Finance | `GET /api/v1/finance/transactions`, `POST /.../transactions` | `transactions` |
| **7.3** | `finance/spending-categories.tsx` | Chi tiết danh mục chi tiêu Tháng / Quý | Sprint 4 / 03 | Finance | `GET /api/v1/finance/categories` | `spending_categories` |
| **7.4** | `finance/next-month-forecast.tsx` | Dự báo tháng tới: 19.8tr cơ sở + 2tr dự phòng = 21.8tr | PDF p.3 & Sprint 4 / 04 | Finance (Gói Pro/Family) | `GET /api/v1/finance/next-month-forecast` | `monthly_forecasts` |
| **7.5** | `finance/overspending-alert.tsx` | Cảnh báo vượt ngân sách danh mục | Sprint 4 / 05 | Finance | `GET /api/v1/finance/anomalies` | `anomaly_alerts` |
| **7.6** | `finance/special-event.tsx` | Lập ngân sách riêng cho dịp lễ Tết, Sự kiện | Sprint 4 / 06 | Finance | `GET/POST /api/v1/finance/special-events` | `special_events` |
| **7.7** | `finance/savings-scenarios.tsx` | Mô phỏng kịch bản tiết kiệm What-If: Cắt 20% ăn ngoài | Sprint 4 / 07 | Finance | `POST /api/v1/finance/savings-scenarios/simulate` | `savings_scenarios` |
| **8.1** | `finance/shared-goals.tsx` | Danh sách mục tiêu chung của gia đình | Sprint 4 / 08 | Member (xem), Finance (tạo) | `GET /api/v1/goals`, `POST /api/v1/goals` | `shared_goals` |
| **8.2** | `finance/goal-detail.tsx` | Chi tiết mục tiêu: Tiến độ %, thành viên đóng góp, mô phỏng tăng tốc | Sprint 4 / 09 | Member | `GET /api/v1/goals/:id`, `POST /api/v1/goals/:id/contribute` | `shared_goals`, `goal_contributions` |
| **8.3** | `finance/advice-impact.tsx` | Hiệu quả lời khuyên HAMI: Giảm 35% chi ngoài kế hoạch, tiền tiết kiệm | Sprint 4 / 10 | Member | `GET /api/v1/goals/advice-impact` | `advice_impact_metrics` |
| **9.1** | `notifications/index.tsx` | Danh sách thông báo (Tất cả, Kho nhà, Tài chính, Thiết bị) | Mockup | Member | `GET /api/v1/notifications`, `PATCH /.../:id/read` | `notifications` |
| **9.2** | `notifications/settings.tsx` | 6 cài đặt bật/tắt nhận thông báo & giờ yên lặng | Mockup | Member | `GET/PATCH /api/v1/notifications/settings` | `user_notification_settings` |
| **9.3** | `legal/terms.tsx`, `legal/privacy.tsx`| Điều khoản dịch vụ và Chính sách bảo mật | Mockup | Public | `GET /api/v1/legal/terms`, `GET /api/v1/legal/privacy` | File tĩnh / CMS |
| **9.4** | `subscription/upgrade.tsx` | Bảng so sánh 3 gói cước Free - HAMI Pro (89k) - Hộ gia đình (499k) | Mockup | Member | `GET /api/v1/subscriptions/plans` | Cấu hình hệ thống |
| **9.5** | `subscription/checkout.tsx` | Xác nhận đăng ký, thanh toán qua App Store / Google Play | Mockup | Owner | `POST /api/v1/subscriptions/verify-store-receipt` | `subscriptions`, `subscription_invoices` |
| **9.6** | `subscription/manage.tsx` | Quản lý gói cước đang hoạt động, ngày gia hạn 20/12/2026, xem hóa đơn | Mockup | Owner | `GET /api/v1/subscriptions/current` | `subscriptions`, `subscription_invoices` |

---

## 2. Sơ đồ Luồng Hoạt động (Workflows) & Luồng Dữ liệu (Data Flows)

### 2.1. Phân hệ 1: Onboarding, Đăng nhập & Tạo/Tham gia Gia đình

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant App as HAMI Mobile App
    participant GW as API Gateway / Auth
    participant DB as PostgreSQL

    User->>App: Mở app (splash -> welcome)
    alt Đăng nhập tài khoản cũ
        User->>App: Nhấn "Tôi đã có tài khoản" & nhập SĐT
        App->>GW: POST /api/v1/auth/request-otp { phone }
        GW-->>User: Gửi SMS mã OTP (6 số)
        User->>App: Nhập mã OTP
        App->>GW: POST /api/v1/auth/verify-otp { phone, otpCode }
        GW->>DB: Kiểm tra OTP & lấy thông tin user
        GW-->>App: Trả về accessToken, refreshToken, defaultHouseholdId
        App->>User: Điều hướng vào Trang chủ ((tabs)/index)
    else Tạo gia đình mới
        User->>App: Chọn "Tạo gia đình mới"
        User->>App: Nhập tên nhà, loại nhà, khu vực (Bếp, Khách, Kho...)
        App->>GW: POST /api/v1/households { name, housingType, areas }
        GW->>DB: INSERT households, gán user làm OWNER, khởi tạo privacy defaults
        GW-->>App: Trả về household_id
        App->>User: Chuyển sang màn hình Mời thành viên (invite-roles)
    else Tham gia gia đình bằng mã mời
        User->>App: Chọn "Tham gia gia đình" & nhập mã (VD: HAMI888)
        App->>GW: POST /api/v1/households/join { inviteCode }
        GW->>DB: Kiểm tra mã mời, hạn mức thành viên (gói cước), INSERT household_members (role: member)
        GW-->>App: Gia nhập thành công
        App->>User: Điều hướng vào Trang chủ
    end
```

---

### 2.2. Phân hệ 2: Kho nhà & Luồng Quét Hóa đơn AI (Multimodal OCR Flow)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng (Bố/Mẹ)
    participant App as HAMI Mobile App
    participant Backend as NestJS Backend
    participant Storage as Object Storage (Vùng 1 Ephemeral)
    participant OCR as AI Vision OCR Engine
    participant DB as PostgreSQL

    User->>App: Chụp ảnh hóa đơn siêu thị WinMart
    App->>Backend: POST /api/v1/inventory/receipt-ocr (multipart/form-data)
    Backend->>Storage: Lưu ảnh tạm thời (lifecycle 1h)
    Backend->>OCR: Gửi ảnh yêu cầu bóc tách (merchant, date, items, total)
    OCR-->>Backend: Trả về JSON: WinMart, 425.000đ, 2 hộp sữa tươi, 1 bao gạo
    Backend->>DB: Lưu bản ghi receipt_scans (status: pending)
    Backend-->>App: Hiển thị danh sách mặt hàng nhận diện (receipt-confirm.tsx)
    
    User->>App: Kiểm tra, chỉnh sửa số lượng & bật "Đồng bộ vào chi tiêu"
    User->>App: Nhấn "Nhập vào kho"
    App->>Backend: POST /api/v1/inventory/receipt-ocr/:id/confirm { confirmedItems, syncToFinance: true }
    
    rect rgb(240, 248, 255)
        note right of Backend: Thực thi Giao dịch ACID trong PostgreSQL
        Backend->>DB: Cập nhật tồn kho (INSERT/UPDATE inventory_items)
        Backend->>DB: Tạo giao dịch chi tiêu mới (INSERT transactions: 425.000đ)
        Backend->>DB: Cập nhật trạng thái receipt_scans (status: completed)
        Backend->>Storage: XÓA VĨNH VIỄN ảnh gốc (Bảo mật quyền riêng tư)
    end

    Backend-->>App: Xác nhận thành công
    App->>User: Thông báo: "Đã thêm 2 món vào kho & ghi nhận chi tiêu!"
```

---

### 2.3. Phân hệ 3: Xe của Gia đình & Nhật ký Đổ xăng (Vehicle & Fuel Log)

```mermaid
flowchart TD
    Start["Người dùng vào màn hình Xe của gia đình"] --> ViewCar["Xem Odo 39.380 km & Còn 620 km đến kỳ bảo dưỡng"]
    ViewCar --> Action{"Chọn thao tác"}
    
    Action -->|"Cập nhật Odo / Đổ xăng"| OpenModal["Mở Modal: Ghi đổ xăng / cập nhật km"]
    OpenModal --> InputData["Nhập số km mới (39.380) & Tiền xăng (850.000đ)"]
    InputData --> CheckSync{"Có bật Đồng bộ vào Tài chính?"}
    
    CheckSync -->|Bật| APIBoth["Gọi POST /api/v1/vehicles/:id/fuel-logs<br/>syncToFinance: true"]
    CheckSync -->|Tắt| APICarOnly["Gọi POST /api/v1/vehicles/:id/fuel-logs<br/>syncToFinance: false"]
    
    APIBoth --> DB_Tx["PostgreSQL Transaction:<br/>1. INSERT vehicle_fuel_logs<br/>2. UPDATE vehicles current_odometer<br/>3. INSERT transactions (850.000đ)"]
    APICarOnly --> DB_Car["PostgreSQL Transaction:<br/>1. INSERT vehicle_fuel_logs<br/>2. UPDATE vehicles current_odometer"]
    
    DB_Tx --> CalcNext["Tính toán lại: Còn bao nhiêu km đến bảo dưỡng kế tiếp (40.000 km)"]
    DB_Car --> CalcNext
    
    CalcNext --> CheckDue{"Còn dưới 1.000 km?"}
    CheckDue -->|Đúng (còn 620 km)| PushAlert["Gửi Thông báo tự động:<br/>'Xe Toyota Vios sắp đến mốc bảo dưỡng 40.000km'"]
    CheckDue -->|Sai| Done["Hoàn tất cập nhật"]
    PushAlert --> Done
```

---

### 2.4. Phân hệ 4: Hỏi HAMI — Quy trình Tư vấn Mua sắm 4 Bước & Phê duyệt

```mermaid
sequenceDiagram
    autonumber
    actor User as Thành viên (Bố/Mẹ)
    participant App as HAMI Mobile App (3D Orb)
    participant Backend as NestJS API
    participant AI as Gemini LLM Engine
    participant DB as PostgreSQL

    User->>App: Mở Hỏi HAMI & nhập: "Nồi chiên không dầu 2.5 triệu"
    App->>Backend: POST /api/v1/ask-hami/purchase-advice { itemName, estimatedPrice, urgency }
    Backend->>DB: Khởi tạo advice_sessions (status: analyzing)
    Backend-->>App: Trả về sessionId, chuyển sang màn hình ai-analyzing.tsx
    
    rect rgb(255, 250, 240)
        note over Backend, AI: Tiến trình Phân tích AI 4 Bước
        Backend->>DB: Bước 1: Tra cứu kho nhà (Đã có lò nướng hoặc nồi tương tự chưa?)
        Backend->>DB: Bước 2: Tra cứu tài chính (Ngân sách tháng còn khả dụng bao nhiêu?)
        Backend->>DB: Bước 3: Tra cứu mục tiêu chung (Có xung đột với mục tiêu mua xe/du lịch?)
        Backend->>AI: Bước 4: Tổng hợp dữ liệu & lập luận logic quyết định
        AI-->>Backend: Kết luận: Chưa nên mua (độ tin cậy 89%) kèm 3 bằng chứng
    end

    Backend->>DB: Lưu kết quả & đề xuất: "Tạo mục tiêu tích lũy 2.5tr"
    Backend-->>App: Trả về kết quả tư vấn (advice-result.tsx)
    App->>User: Hiển thị: "HAMI khuyên: Chưa nên mua lúc này" (Độ tin cậy 89%)

    User->>App: Xem bằng chứng & đồng ý với đề xuất của HAMI
    User->>App: Nhấn "Phê duyệt tạo mục tiêu tích lũy" (action-approval.tsx)
    App->>Backend: POST /api/v1/ask-hami/action-approvals/:id/decide { decision: "approved" }
    Backend->>DB: INSERT shared_goals: "Quỹ mua nồi chiên không dầu (2.5tr)"
    Backend->>DB: Tạo lịch thông báo nhắc nhở
    Backend-->>App: Thành công! Đã tạo mục tiêu chung vào phân hệ Tài chính
```

---

### 2.5. Phân hệ 5: Dự báo Tài chính Tháng tới & Phát hiện Thay đổi

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Hệ thống Cron Scheduler
    participant Backend as NestJS Analytics Worker
    participant DB as PostgreSQL
    participant App as HAMI Mobile App
    actor User as Chủ hộ / Quản lý chi tiêu

    Note over Cron: Chạy tự động vào ngày 28 hàng tháng
    Cron->>Backend: Trigger tính toán dự báo tháng tới cho toàn bộ hộ gia đình
    Backend->>DB: Đọc lịch sử chi tiêu 3 tháng gần nhất + sự kiện tháng tới
    Backend->>Backend: Tính dự báo cơ sở (19.8tr) + Dự phòng biến động (2tr) = 21.8tr
    Backend->>DB: INSERT/UPDATE monthly_forecasts
    Backend->>DB: Tạo thông báo gửi chủ hộ: "Đã có dự báo chi tiêu tháng tới!"

    User->>App: Mở app vào tab Tài chính -> Xem dự báo tháng tới
    App->>Backend: GET /api/v1/finance/next-month-forecast
    Backend-->>App: Trả về tổng 21.8tr kèm chi tiết theo danh mục (Ăn uống, Hóa đơn...)

    alt Phát hiện chi tiêu bất thường hoặc mua lặp (PDF p.4)
        Note over Backend: Khi có giao dịch mới làm vọt chi tiêu danh mục
        Backend->>DB: INSERT anomaly_alerts (alert_type: 'category_overspending')
        Backend->>App: Đẩy Push Notification & hiện thẻ cảnh báo trên Trang chủ
        User->>App: Mở popup "HAMI nhận thấy một thay đổi"
        User->>App: Chọn: "Ghi nhớ vào thói quen"
        App->>Backend: POST /api/v1/finance/anomalies/:id/acknowledge
        Backend->>DB: INSERT household_learned_data (thói quen mới được ghi nhận)
    end
```

---

### 2.6. Phân hệ 6: Đăng ký & Nâng cấp Gói cước HAMI Pro (In-App Purchase Flow)

```mermaid
sequenceDiagram
    autonumber
    actor User as Chủ hộ (Owner)
    participant App as HAMI Mobile App
    participant Store as Apple App Store / Google Play
    participant Backend as NestJS API
    participant DB as PostgreSQL

    User->>App: Vào mục "Nâng cấp HAMI Pro" (subscription/upgrade.tsx)
    App->>User: Hiển thị bảng so sánh Free (0đ) vs HAMI Pro (89k) vs Gia đình (499k)
    User->>App: Chọn gói "HAMI Pro 89.000đ/tháng" (subscription/checkout.tsx)
    User->>App: Tích chọn "Tôi đồng ý Điều khoản & Chính sách bảo mật"
    User->>App: Nhấn "Tiếp tục thanh toán"
    
    App->>Store: Kích hoạt StoreKit / Google Play Billing Sheet
    User->>Store: Xác thực FaceID / Vân tay thanh toán 89.000đ
    Store-->>App: Trả về App Store / Google Play Receipt Token
    
    App->>Backend: POST /api/v1/subscriptions/verify-store-receipt { receiptData, planTier: 'pro' }
    Backend->>Store: Xác thực biên lai thanh toán trực tiếp với máy chủ Apple/Google
    Store-->>Backend: Biên lai hợp lệ, thời hạn gia hạn: 20/12/2026
    
    Backend->>DB: INSERT/UPDATE subscriptions (plan_tier: 'pro', status: 'active')
    Backend->>DB: INSERT subscription_invoices (invoice_number, amount: 89000)
    Backend-->>App: Trả về trạng thái đăng ký thành công!
    
    App->>User: Màn hình Nâng cấp thành công! Bắn pháo hoa mascot HAMI (subscription/success.tsx)
```

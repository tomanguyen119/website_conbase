# Cấu hình

## 1. Website (`web/`) – biến lúc build

Đặt trong `web/.env.production` (không commit) hoặc biến môi trường CI rồi chạy `npm run build`. Mọi biến `VITE_*` là **công khai**
(được biên dịch vào HTML/JS) – tuyệt đối không đặt bí mật ở đây. Xem `web/.env.example`.

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VITE_SITE_URL` | `https://www.conbase.vn` | Domain dùng cho canonical, hreflang, sitemap, OG |
| `VITE_APP_URL` | (trống) | Link "Đăng nhập ERP" trên header; trống = ẩn |
| `VITE_API_BASE` | (trống = cùng domain) | Địa chỉ Lead API nếu đặt ở domain khác (khi đó cần bật CORS – không khuyến nghị) |
| `VITE_CONTACT_PHONE` | (trống) | Hotline thật, ví dụ `0901 234 567` → nút Gọi, footer, thanh CTA di động |
| `VITE_CONTACT_EMAIL` | (trống) | Email liên hệ thật |
| `VITE_CONTACT_ZALO` | (trống) | Số Zalo hoặc link `https://zalo.me/...` |
| `VITE_CONTACT_ADDRESS` | (trống) | Địa chỉ văn phòng |
| `VITE_GTM_ID` | (trống) | Google Tag Manager `GTM-XXXX` |
| `VITE_GA4_ID` | (trống) | GA4 `G-XXXX` |
| `VITE_META_PIXEL_ID` | (trống) | Meta Pixel ID |

Không có giá trị nào được điền sẵn: website **không bao giờ** hiển thị số điện thoại, email, Zalo hay mã tracking giả. Khi chưa có
hotline/email, footer hiển thị "Gửi yêu cầu qua biểu mẫu đăng ký tư vấn".

Nếu dùng analytics, CSP trong `scripts/serve.mjs` / cấu hình reverse proxy đã cho phép `googletagmanager.com`, `google-analytics.com`,
`connect.facebook.net`, `facebook.com`. Thêm domain khác nếu GTM nạp thêm thẻ bên thứ ba.

## 2. Lead API (`api/src/ConbaseWeb.Api`) – cấu hình máy chủ

Đặt bằng biến môi trường (dấu `__` thay cho `:`), user-secrets (dev) hoặc `appsettings.Production.json` **không commit**.

| Khóa | Bắt buộc | Ví dụ / ghi chú |
|---|---|---|
| `Database__ConnectionString` | ✔ | `Server=...;Database=ConbaseWebsite;User Id=conbase_web;Password=...;Encrypt=true` – CSDL **riêng**, không dùng CSDL ERP |
| `Database__RunMigrations` | | `true` (mặc định) – chạy migration bổ sung khi khởi động |
| `Security__IpHashSalt` | ✔ | chuỗi ngẫu nhiên ≥ 32 ký tự; dùng để băm IP. Để trống = không lưu IP |
| `Security__KnownProxies__0` | | IP của reverse proxy (mặc định 127.0.0.1, ::1) |
| `Admin__SeedEmail`, `Admin__SeedPassword`, `Admin__SeedName` | lần đầu | tạo tài khoản quản trị đầu tiên khi bảng trống; mật khẩu ≥ 12 ký tự gồm hoa, thường, số, ký hiệu. Xóa biến sau khi tạo |
| `Email__Mode` | | `Disabled` (mặc định) \| `Pickup` (ghi file .eml – dev) \| `Smtp` |
| `Email__From`, `Email__FromName` | khi gửi mail | địa chỉ gửi thật của doanh nghiệp |
| `Email__SalesRecipients__0..n` | | email đội kinh doanh nhận thông báo lead mới |
| `Email__SmtpHost`, `Email__SmtpPort`, `Email__SmtpSsl`, `Email__SmtpUser`, `Email__SmtpPassword` | khi `Smtp` | thông tin máy chủ SMTP (Microsoft 365, Google Workspace, SES…) |
| `Email__PickupDirectory` | khi `Pickup` | thư mục ghi file .eml |
| `Email__AdminUrl` | | ví dụ `https://www.conbase.vn/admin` – link trong email gửi đội kinh doanh |
| `RateLimit__LeadPerWindow`, `RateLimit__LeadWindowMinutes`, `RateLimit__LoginPerWindow`, `RateLimit__GlobalPerMinute` | | mặc định 5 / 10 / 10 / 300 |

Khi email chưa cấu hình, lead **vẫn được lưu**; log cảnh báo "E-mail sending is disabled".

## 3. Thêm tài khoản quản trị / đội kinh doanh

Chưa có giao diện quản lý người dùng. Tạo thêm tài khoản bằng SQL với mật khẩu băm (tạo chuỗi băm bằng hàm `Passwords.Hash` – xem `api/src/ConbaseWeb.Api/Security/Passwords.cs`), vai trò `ADMIN` hoặc `SALES`:

```sql
INSERT INTO web.AdminUser (Email, DisplayName, PasswordHash, Role) VALUES (N'sales1@<domain>', N'Tên nhân viên', '<pbkdf2$...>', 'SALES');
```

## 4. Logo

Logo chính thức lấy từ bộ nhận diện thương hiệu ConBase (12/2026), **cắt trực tiếp** từ file gốc, không vẽ lại; hình, tỷ lệ, màu giữ nguyên,
chỉ tách nền trắng thành nền trong suốt.

| File (`web/public/`) | Dùng cho |
|---|---|
| `images/branding/conbase-logo.png` (624×199, nền trong suốt) | logo gốc: JSON-LD Organization, tài liệu |
| `images/branding/conbase-logo-96.webp` | header (nền sáng) |
| `images/branding/conbase-logo-white.png`, `conbase-logo-white-96.webp` | phiên bản nền tối (biểu tượng + chữ trắng, khối cột cam) như "Phiên bản logo" trên bộ nhận diện – dùng ở footer |
| `images/branding/conbase-mark.png`, `conbase-mark-96.webp` | biểu tượng riêng – trang quản trị |
| `favicon.ico`, `favicon-32.png`, `images/branding/apple-touch-icon.png`, `images/branding/icon-192.png` | biểu tượng trình duyệt / điện thoại |

Khi có file vector (SVG/AI) chính thức, nên thay các file trên bằng bản xuất từ file vector để sắc nét hơn ở kích thước lớn;
component dùng chung là `web/src/components/Logo.tsx`.

### Biểu tượng phân hệ

Biểu tượng các phân hệ cũng cắt từ mục "Biểu tượng phân hệ (Module)" của bộ nhận diện (nét xanh navy, điểm nhấn cam),
tách nền, lưu tại `web/public/images/branding/modules/<key>.webp` (48×48, kèm bản `.png`). Component: `web/src/components/icons.tsx`.

| Phân hệ website (`key`) | Biểu tượng trên bộ nhận diện |
|---|---|
| `bidding` – Kinh doanh & Đấu thầu | Thầu phụ & Nhà thầu |
| `estimation` – Dự toán công trình | Dự toán & Đấu thầu |
| `project` – Quản lý dự án | Dự án & WBS |
| `construction` – Quản lý thi công | Thi công & Sản lượng |
| `procurement` – Mua hàng | Mua hàng & Nhà cung cấp |
| `materials` – Vật tư & Kho | Vật tư & Kho |
| `contracts` – Quản lý hợp đồng | Hợp đồng & Cam kết |
| `cost` – Quản lý chi phí | Chi phí & Giá thành |
| `finance` – Tài chính | Kiểm soát Ngân sách |
| `reporting` – Báo cáo & Dashboard | Báo cáo & Dashboard |
| `ai` – Trí tuệ nhân tạo | *chưa có trên bộ nhận diện* – tạm dùng biểu tượng nét (lucide `Bot`) màu thương hiệu |

Khi có biểu tượng AI chính thức hoặc bản vector, đặt file vào thư mục trên và khai báo trong `brandIcons` của `icons.tsx`.

## 5. Nội dung

| Muốn sửa | File |
|---|---|
| Nhãn giao diện, menu, nút | `web/src/content/{vi,en}/ui.ts` |
| Trang chủ, giới thiệu, nền tảng, form, cảm ơn, kiến thức | `web/src/content/{vi,en}/pages.ts` |
| 11 giải pháp (chức năng + trạng thái) | `web/src/content/{vi,en}/solutions.ts` – trạng thái phải khớp `CONBASE_FEATURE_INVENTORY.md` |
| 7 ngành | `web/src/content/{vi,en}/industries.ts` |
| Bài viết | `web/src/content/{vi,en}/articles.ts` + khóa trong `web/src/i18n/routes.ts` (`articleKeys`, `articleSlugs`) |
| Chính sách bảo mật | `web/src/content/{vi,en}/legal.ts`; khi đổi nội dung, tăng `consentVersion` trong `web/src/config/site.ts` |
| Ảnh sản phẩm | chạy lại `npm run screenshots` (xem script) – chỉ chụp từ ConBase thật |

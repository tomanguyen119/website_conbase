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
| `PUBLISH_DATE` | ngày build | `YYYY-MM-DD`; bài viết có `published` sau ngày này không được build / xuất SQL (hẹn giờ xuất bản, xem `docs/CONTENT_CALENDAR.md`) |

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
| `Security__AdminSessionMaxHours` | | `12` (mặc định) – phiên quản trị hết hạn sau số giờ này kể từ lúc đăng nhập, dù vẫn đang thao tác |
| `Admin__SeedEmail`, `Admin__SeedPassword`, `Admin__SeedName` | lần đầu | tạo tài khoản quản trị đầu tiên khi bảng trống; mật khẩu ≥ 12 ký tự gồm hoa, thường, số, ký hiệu. Xóa biến sau khi tạo |
| `Email__Mode` | | `Disabled` (mặc định) \| `Pickup` (ghi file .eml – dev) \| `Smtp` |
| `Email__From`, `Email__FromName` | khi gửi mail | địa chỉ gửi thật của doanh nghiệp |
| `Email__SalesRecipients__0..n` | | email đội kinh doanh nhận thông báo lead mới |
| `Email__SmtpHost`, `Email__SmtpPort`, `Email__SmtpSsl`, `Email__SmtpUser`, `Email__SmtpPassword` | khi `Smtp` | thông tin máy chủ SMTP (Microsoft 365, Google Workspace, SES…) |
| `Email__PickupDirectory` | khi `Pickup` | thư mục ghi file .eml |
| `Email__CustomerPerAddressPerDay` | | `3` (mặc định) – số email xác nhận tối đa gửi tới một địa chỉ trong 24 giờ, để form không bị lợi dụng gửi thư hàng loạt |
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

Phân hệ Quản lý công việc (`work`), Tài sản & thiết bị (`assets`), Trí tuệ nhân tạo (`ai`), Chất lượng & An toàn (`quality`), Mô hình BIM (`bim`), Quy trình phê duyệt (`approvals`), Kế toán (`accounting`), Cổng chủ đầu tư & nhà cung cấp (`portals`), Phát triển bền vững & Carbon (`carbon`, dùng chung icon với Agent phát thải carbon), Quản lý thầu phụ (`subcontracts`), Hồ sơ & Bản vẽ (`documents`) và 13 AI Agent **không có trên bộ nhận diện**: website vẽ icon SVG riêng cùng phong cách (nét navy `#0A1F5C` + điểm nhấn cam `#F77A00`, nét 3/48, đầu bo tròn) trong `web/src/components/brandGlyphs.tsx`. Đây là icon minh họa của website, không phải icon chính thức trên bộ nhận diện; logo ConBase không bị vẽ lại. Khi bộ nhận diện bổ sung icon chính thức cho các mục này, thay bằng file cắt từ bộ nhận diện.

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
| 21 giải pháp (chức năng + trạng thái) | `web/src/content/{vi,en}/solutions.ts` – trạng thái phải khớp `CONBASE_FEATURE_INVENTORY.md` |
| 7 ngành | `web/src/content/{vi,en}/industries.ts` |
| Bảo mật hệ thống, Kiến trúc công nghệ (sơ đồ 4 chặng) | `web/src/content/{vi,en}/tech.ts` – số liệu (migration, quyền, kiểm thử) đếm lại từ mã nguồn ERP khi cập nhật; không nêu chứng nhận chưa có |
| AI Agent (13 agent, mức tự chủ, nhà cung cấp AI) | `web/src/content/{vi,en}/agents.ts` (thẻ agent) + `agentDetails.ts` (trang riêng từng agent: dữ liệu được đọc, kết quả, ví dụ, phân hệ liên quan); đường dẫn trong `i18n/routes.ts` (`agentSlugs`) – đối chiếu mẫu agent và `AiModels.cs` trong ERP; chỉ ghi nhà cung cấp mà AI Gateway hỗ trợ (Gemini qua API tương thích OpenAI, cần chạy thử) |
| Bài viết (Trung tâm kiến thức) | `web/src/content/articles/<key>.json` – xem §6 |
| Chính sách bảo mật | `web/src/content/{vi,en}/legal.ts`; khi đổi nội dung, tăng `consentVersion` trong `web/src/config/site.ts` |
| Trang mới / nội dung mới cho một trang | Nội dung chữ được tách theo trang lúc build. Trang mới cần: loader trong `web/src/pages/registry.ts`, và (nếu dùng chữ ngoài phần chung) nhóm nội dung trong `pageSections` của `web/src/content/index.ts`. Thiếu khai báo thì `npm run build` báo lỗi và chỉ ra trang – xem `WEBSITE_ARCHITECTURE.md` §1 "Tải theo trang" |
| Ảnh sản phẩm | chạy lại `npm run screenshots` (xem script) – chỉ chụp từ ConBase thật. Ảnh Quản lý công việc (`images/product/work/`) cần dữ liệu demo: `ERP_PASS=… node scripts/demo-data/seed-work-demo.mjs`, rồi `backdate-work-demo.sql` **chỉ trên CSDL demo** |

## 6. Bài viết – Trung tâm kiến thức

Mỗi bài là **một file JSON** chứa cả hai ngôn ngữ: `web/src/content/articles/<key>.json`
(`key`, `published`, `cover` – mã ảnh sản phẩm trong `web/src/content/shots.ts`, `modules`, `related`, và khối `vi` / `en`
gồm `slug`, `title`, `description`, `category`, `author`, `readingMinutes`, `body`, `faq`).
Cùng một nguồn này dùng cho website (prerender, sitemap, JSON-LD `Article` + `FAQPage`) và cho SQL.

| Việc | Lệnh (trong `web/`) |
|---|---|
| Kiểm tra bài viết (cấu trúc, slug/tiêu đề trùng, danh mục, ảnh, liên kết `related`, không chứa URL/email/số điện thoại) | `npm run articles:check` – cũng tự chạy đầu `npm run build` |
| Vẽ ảnh minh họa (sơ đồ) thành WebP | `npm run articles:figures` (hoặc `-- <key>` cho một bài) → `web/public/images/articles/<key>-<id>-<vi|en>.webp` (1760 px) + `-880.webp`, kích thước ghi vào `web/src/content/article-figures.json`. Cần Playwright + ImageMagick |
| Sinh ảnh chia sẻ Open Graph 1200×630 | `npm run articles:og` (hoặc `-- <key>`; `--force` để vẽ lại) → `web/public/images/og/<key>-<vi|en>.jpg`. `articles:check` báo lỗi nếu thiếu |
| Sinh script SQL | `npm run articles:sql` → `api/database/seed/articles.sql` (bỏ qua bài chưa đến ngày `published`) |
| Checklist PDF (trang Tài liệu) | sửa `web/src/content/{vi,en}/resources.ts` → `npm run resources:pdf` → `web/public/resources/conbase-<key>-<vi|en>.pdf` |
| Nạp vào CSDL | `sqlcmd -S <server> -d <database> -i api/database/seed/articles.sql` (sau khi API đã chạy migration `0002_articles.sql`) |

- Bảng `web.Article`: một dòng cho mỗi bài × ngôn ngữ, khóa duy nhất (`ArticleKey`, `Locale`) và (`Locale`, `Slug`).
  Script nạp là upsert idempotent: chạy lại nhiều lần không tạo bản trùng, chỉ cập nhật bài có nội dung đổi (`ContentHash`);
  bài bị xóa khỏi mã nguồn được chuyển `IsPublished = 0` (không xóa dòng).
- API công khai, chỉ đọc: `GET /api/articles?locale=vi|en&category=&page=&pageSize=` (tối đa 50/trang) và
  `GET /api/articles/{locale}/{slug}`; chỉ trả bài `IsPublished = 1`, cache 5 phút.
- Danh mục phải nằm trong `pages.insights.categories` của `web/src/content/{vi,en}/pages.ts`.
- Nội dung bài phải khớp `CONBASE_FEATURE_INVENTORY.md`: không quảng bá chức năng chưa có như đã hoàn thiện,
  không bịa khách hàng / số liệu, không khẳng định tuân thủ pháp lý kế toán.

### Ảnh minh họa trong bài

- Khối `{ "type": "figure", "figure": { "id", "kind", "title", "caption", "alt", "note"?, … } }` trong `body` (cùng `id`, cùng vị trí ở `vi` và `en`).
- 6 kiểu sơ đồ: `flow` (quy trình), `tree` (cấu trúc phân cấp), `matrix` (bảng/ma trận), `compare` (so sánh hai cột), `bars` (số liệu – bắt buộc có `note` "Ví dụ giả định"), `stack` (các lớp).
  Vẽ bởi `web/src/components/diagrams/Diagram.tsx` theo màu thương hiệu; giới hạn độ dài chữ trong `types.ts` (`figureLimits`) và được `articles:check` kiểm tra.
- Đây là **sơ đồ khái niệm**, không mô phỏng màn hình phần mềm. Ảnh chụp sản phẩm thật vẫn chỉ lấy từ ConBase (`npm run screenshots`).
- Quy trình khi sửa sơ đồ: sửa JSON → `npm run articles:figures` (báo lỗi nếu chữ tràn khung) → `npm run build` (build dừng nếu sơ đồ chưa có ảnh) → `npm run articles:sql`.
- Trong SQL, khối `figure` trong `BodyJson` có thêm trường `image` (đường dẫn WebP).


## Mô hình BIM dùng cho ảnh chụp

Ảnh trang Mô hình BIM dùng bộ IFC công khai **BIM4LCA** (tòa văn phòng mẫu, kết cấu bê tông, file `ARK_NordicLCA_Office_Concrete_BuildingPermit_Archicad.ifc`), © 2024 Nordic Innovation, giấy phép **CC BY-SA 4.0** (nguồn: nordicsustainableconstruction.com – BIM4LCA Files). File được tải vào ERP demo (dự án 57, mô hình 10004) và liên kết WBS bằng dữ liệu mẫu. Giấy phép yêu cầu ghi nguồn: chú thích ảnh và mục "Phạm vi & lưu ý" của trang BIM đã ghi; giữ nguyên khi thay ảnh. Không dùng bản vẽ/mô hình công trình thật của bên khác khi chưa có quyền. Khi doanh nghiệp có mô hình IFC của dự án riêng (được chủ đầu tư cho phép), có thể thay bằng mô hình đó.

## Dữ liệu carbon dùng cho ảnh chụp

ConBase không cung cấp sẵn hệ số phát thải. Ảnh trang Phát triển bền vững & Carbon dùng 8 hệ số mã `DEMO_*` (giá trị minh họa, nguồn ghi "Giá trị minh họa cho demo") và dữ liệu hoạt động mẫu của dự án 57 trong ERP demo (phiếu xuất kho vật liệu, nhiên liệu máy, điện, nước, vận chuyển, chất thải tháng 3–11/2026). Dữ liệu carbon tự sinh cũ của bộ demo (giá trị không hợp lý) đã được hủy / ngừng dùng trong CSDL demo. Không đưa các hệ số minh họa này vào báo cáo thật; doanh nghiệp tự nhập hệ số kèm nguồn công bố.

## Dữ liệu thầu phụ và bản vẽ dùng cho ảnh chụp

Ảnh trang Quản lý thầu phụ và Hồ sơ & Bản vẽ lấy từ dự án 57 trong ERP demo, dữ liệu tạo qua API thật của ERP (không chèn kết quả giả):
dự toán EB-D00056 (hạng mục mẫu) → gói thầu phụ GT-001…004 → RFQ thầu phụ, báo giá nộp bằng tài khoản cổng nhà cung cấp demo (`ncc.demo*`),
một RFQ còn niêm phong → chọn thầu và hợp đồng HDTP-57-01/03 duyệt bằng tài khoản `gd.duyet.demo` (tài khoản demo riêng để người trình không tự duyệt)
→ nghiệm thu, hồ sơ thanh toán thầu phụ. Bản vẽ KT-101… là bản vẽ sơ đồ mẫu tạo riêng cho demo, có dòng "BẢN VẼ MẪU – DỮ LIỆU DEMO, KHÔNG DÙNG THI CÔNG";
yêu cầu phê duyệt PDCDT-2026-00001 do tài khoản chủ đầu tư demo `cdt.demo58` yêu cầu bổ sung rồi được trình lại. Tên đối tác "… Demo NN" là tên mẫu.

## Font rút gọn (Inter, Manrope)

Website dùng 2 file `web/src/assets/fonts/{inter,manrope}-vi-wght.woff2`, tạo từ bản variable của Google Fonts (cùng phiên bản với `@fontsource-variable`: Inter 4.001, Manrope 4.505; giấy phép OFL đi kèm trong thư mục). Chỉ cần làm lại khi nâng phiên bản font hoặc khi website cần thêm ký tự mới (ví dụ chữ Hy Lạp). Ký tự ngoài bộ rút gọn tự hiển thị bằng font hệ thống.

```bash
pip install fonttools brotli
curl -L -o Inter.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
curl -L -o Manrope.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf"
python3 -m fontTools.varLib.instancer Inter.ttf opsz=14 -o Inter-wght.ttf       # bỏ trục opsz như bản fontsource
U="$(grep -o 'unicode-range: [^;]*' web/src/assets/fonts/fonts.css | head -1 | cut -d' ' -f2-)"
python3 -m fontTools.subset Inter-wght.ttf --unicodes="$U" --layout-features+=tnum,case,ss01 --flavor=woff2 --output-file=web/src/assets/fonts/inter-vi-wght.woff2
python3 -m fontTools.subset Manrope.ttf   --unicodes="$U" --layout-features+=tnum,case,ss01 --flavor=woff2 --output-file=web/src/assets/fonts/manrope-vi-wght.woff2
```


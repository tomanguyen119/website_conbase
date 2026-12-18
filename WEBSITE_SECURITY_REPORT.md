# ConBase website – Báo cáo bảo mật

Phạm vi: website tĩnh (`web/`), Lead API (`api/`), trang quản trị lead (`/admin`). Mỗi biện pháp được ghi kèm cách kiểm chứng; "Đã kiểm thử" nghĩa là có test tự động đã chạy và đạt (WEBSITE_TEST_REPORT.md).

| Yêu cầu | Biện pháp | Kiểm chứng |
|---|---|---|
| HTTPS | Cookie quản trị `Secure` ngoài Development; HSTS bật ngoài Development; reverse proxy phải chuyển HTTP → HTTPS (docs/DEPLOYMENT.md) | Đã kiểm thử cookie Secure. HTTPS production: **chưa kiểm thử** (chưa triển khai) |
| Kiểm tra dữ liệu đầu vào | Client: bắt buộc/định dạng/độ dài. Server: kiểm tra lại toàn bộ, danh sách giá trị cho phép cho ngành, quy mô, số dự án, thời gian, phân hệ, loại; giới hạn độ dài; loại bỏ ký tự điều khiển; body tối đa 64 KB | Đã kiểm thử (5 + 1 test API, E2E form) |
| SQL Injection | 100% truy vấn Dapper tham số hóa; không nối chuỗi SQL với dữ liệu người dùng; ký tự đặc biệt của `LIKE` được escape | Đã kiểm thử (payload `DROP TABLE` lưu nguyên văn; tìm kiếm injection trả 0 kết quả) |
| XSS | React tự escape; không dùng `dangerouslySetInnerHTML` cho dữ liệu người dùng (chỉ JSON-LD tĩnh, có escape `<`); email HTML-encode mọi giá trị; CSP `script-src 'self'` (+ domain analytics) | Đã kiểm thử email encode; CSP header đã kiểm thử |
| CSRF | API lead chỉ nhận JSON (form HTML chéo site không gửi được); API quản trị: cookie `SameSite=Strict` + bắt buộc header `X-Requested-With: conbase-admin` cho mọi thao tác thay đổi; không bật CORS | Đã kiểm thử (403 khi thiếu header; form-encoded bị từ chối) |
| Rate limiting | Lead: 5 lần/10 phút/IP; đăng nhập: 10 lần/15 phút/IP; toàn cục 300/phút/IP; trả 429. IPv6 được gom theo khối /64 để một máy không né giới hạn bằng cách đổi địa chỉ. IP lấy từ `X-Forwarded-For` **chỉ** khi đến từ proxy tin cậy (`Security:KnownProxies`) | Đã kiểm thử 429 |
| Chống spam | Honeypot ẩn + thời gian điền tối thiểu 2 giây (không làm phiền người dùng). Có thể bổ sung CAPTCHA (Cloudflare Turnstile/reCAPTCHA) nếu spam tăng – chưa tích hợp vì cần khóa của doanh nghiệp | Đã kiểm thử |
| Không lộ API key / connection string | Frontend chỉ chứa biến `VITE_*` công khai; chuỗi kết nối, mật khẩu SMTP, salt, mật khẩu admin chỉ nằm trong cấu hình máy chủ (biến môi trường / user-secrets), `appsettings.json` để trống | Đã kiểm thử: quét 71 file build không có chuỗi nhạy cảm |
| Không lưu thông tin nhạy cảm ở frontend | Phiên quản trị là cookie HttpOnly; frontend chỉ lưu mã lead (sessionStorage) và UTM | Rà soát mã |
| Bảo vệ API lead | Mọi endpoint `/api/admin/*` yêu cầu đăng nhập (401 nếu không); mỗi request kiểm tra lại tài khoản: bị vô hiệu hóa, đổi vai trò hoặc đổi mật khẩu thì phiên cũ hết hiệu lực ngay; phiên tối đa 12 giờ kể từ lúc đăng nhập (`Security:AdminSessionMaxHours`); mật khẩu PBKDF2-SHA256 210k vòng; khóa tài khoản 15 phút sau 5 lần sai; thời gian phản hồi đồng đều khi email không tồn tại; mật khẩu admin khởi tạo bắt buộc ≥ 12 ký tự đủ loại | Đã kiểm thử |
| Không để crawler vào trang quản trị | `robots.txt` Disallow `/admin`, `/api/`; `/admin` có meta noindex + header `X-Robots-Tag`; API trả `X-Robots-Tag: noindex` | Đã kiểm thử |
| Không hiển thị thông tin khách hàng | Dữ liệu lead chỉ đọc được qua API quản trị; trang cảm ơn chỉ hiển thị mã lead; sự kiện analytics không chứa dữ liệu cá nhân | Đã kiểm thử 401 |
| Header bảo mật | Website: CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy. API: nosniff, DENY, no-referrer, `Cache-Control: no-store`, CSP `default-src 'none'`, ẩn header `Server` | Đã kiểm thử |
| Lỗi | Trình xử lý lỗi chung trả `{success:false,error:"server_error"}`, không lộ stack trace | Rà soát mã |

## Rà soát bảo mật ngày 18/12/2026

Phạm vi: mã nguồn website, Lead API, server tĩnh, tài liệu triển khai, thư viện phụ thuộc. Kiểm tra bằng đọc mã, thử tấn công trên bản chạy cục bộ, `npm audit`, `dotnet list package --vulnerable` và quét bí mật trong lịch sử git.

| # | Mức | Phát hiện | Xử lý | Kiểm chứng |
|---|---|---|---|---|
| 1 | Cao | `react-router-dom` 6.x có lỗ hổng đã công bố: chuyển hướng mở qua ký tự `\` / tab, ReDoS trong `matchPath`. Thư viện này chạy trên website thật | Nâng lên 7.18.8 (API giữ nguyên, bỏ cờ `future` không còn cần) | `npm audit`: 0 lỗ hổng; E2E 451/451 |
| 2 | Cao (chỉ máy dev) | Vite 5 / esbuild: dev server bị truy cập từ site khác, có lỗi thực thi mã từ xa khi mở dev server ra mạng. Không nằm trong bản build production | Nâng Vite lên 6.4.6 | `npm audit`: 0 lỗ hổng; build 325 trang |
| 3 | Trung bình | Tài liệu nginx mẫu: `add_header` trong `location /admin` và `/assets/` làm nginx **bỏ toàn bộ** header bảo mật cấp `server`. Trang `/admin` sẽ mất CSP, X-Frame-Options và HSTS, nên có thể bị nhúng iframe (clickjacking) | Header đưa vào snippet `include` ở mọi khối; `X-Forwarded-For` ghi đè bằng `$remote_addr`; thêm `server_tokens off`, `client_max_body_size 64k` (docs/DEPLOYMENT.md) | Rà soát cấu hình; lệnh `curl` kiểm tra sau triển khai ghi trong tài liệu |
| 4 | Trung bình | Server tĩnh `scripts/serve.mjs`: `/%2F%2Fevil.example/` chuyển hướng tới `///evil.example`, trình duyệt hiểu là site khác (chuyển hướng mở). URL mã hóa sai (`/%E0%A4%A`) làm **sập** server | Location dựng từ đường dẫn còn mã hóa, gộp dấu `/` và `\` ở đầu; URL sai → 400; mọi lỗi trong handler được bắt | E2E: 2 kiểm tra mới |
| 5 | Trung bình | Phiên quản trị là cookie tự chứa: tài khoản bị vô hiệu hóa hoặc đổi mật khẩu vẫn dùng tiếp phiên cũ; gia hạn trượt nên phiên có thể kéo dài vô hạn | Kiểm tra lại tài khoản ở mỗi request (đang hoạt động, đúng vai trò, dấu vân tay mật khẩu); thời hạn tuyệt đối 12 giờ | xUnit: 3 test mới |
| 6 | Trung bình | Form lead có thể bị dùng để gửi hàng loạt email xác nhận tới địa chỉ của người khác | Tối đa 3 email xác nhận/địa chỉ/24 giờ (`Email:CustomerPerAddressPerDay`); lead vẫn được lưu và Sales vẫn nhận thông báo; thêm chỉ mục (migration `0005_security.sql`, chỉ thêm) | xUnit: 1 test mới |
| 7 | Thấp | Giới hạn tần suất theo IP đơn lẻ: một máy IPv6 có thể đổi địa chỉ trong khối /64 để né | Gom IPv6 theo /64 | xUnit: 4 trường hợp |
| 8 | Thấp | Gói test `System.Net.Http` 4.3.0 / `System.Text.RegularExpressions` 4.3.0 (gói phụ thuộc gián tiếp) có cảnh báo | Chỉ thuộc project test, không đóng gói vào API. Project API: 0 gói có lỗ hổng | `dotnet list package --vulnerable` |

**Đã kiểm tra, không phát hiện vấn đề:**
- SQL đều tham số hóa.
- Đầu ra được escape (React, email, thẻ head, JSON-LD).
- CSV được chặn công thức.
- Chống CSRF hoạt động đúng, thử cả với đường dẫn viết hoa.
- Không có bí mật trong mã nguồn và lịch sử git: mật khẩu CI chỉ dùng cho container tạm.
- API chỉ trả bài viết đã xuất bản.
- Server tĩnh không bị path traversal.
- Liên kết `target="_blank"` ra ngoài đều có `rel="noopener noreferrer"`.

**Rủi ro chấp nhận (ghi nhận):**
- Khi tài khoản bị khóa, API trả 423, nên người thử có thể biết email đó là tài khoản quản trị.
- Kẻ xấu có thể cố ý khóa tài khoản quản trị 15 phút bằng cách đăng nhập sai 5 lần. Giới hạn 10 lần/15 phút/IP làm việc này chậm lại.
- PDF tài liệu miễn phí tải được trực tiếp nếu biết đường dẫn. Đây là nội dung công khai, form chỉ để thu lead.

## Bảo vệ dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP)

- Form có ô đồng ý bắt buộc (không đánh dấu sẵn) + liên kết tới Chính sách bảo mật (`/vi/chinh-sach-bao-mat`, `/en/privacy-policy`) + ghi chú mục đích ngay cạnh form.
- Lưu bằng chứng đồng ý: phiên bản chính sách (`2026-12-v2`; v1 trước khi bổ sung biểu mẫu gọi lại / tải tài liệu) + thời điểm.
- Tối thiểu hóa: IP chỉ lưu dạng HMAC-SHA256 có salt; không lưu cookie theo dõi khi chưa cấu hình analytics.
- Chính sách nêu: bên xử lý, dữ liệu thu thập, mục đích, cơ sở xử lý, thời hạn lưu (tối đa 24 tháng), biện pháp bảo vệ, quyền của chủ thể dữ liệu, cách liên hệ.
- **Cần doanh nghiệp xác nhận**: nội dung pháp lý của chính sách nên được bộ phận pháp chế của xFlow AI rà soát trước khi chạy chính thức; nếu bật GA4/Meta Pixel nên bổ sung banner đồng ý cookie.

## Ảnh hưởng tới ConBase ERP

Không có: website không kết nối tới API hay CSDL của ERP. Trong quá trình làm, ERP chỉ được chạy cục bộ (CSDL demo trong container) để chụp ảnh; không có thay đổi nào trên repo ERP, không chạy migration nào trên dữ liệu production, không thay đổi DNS/hosting/firewall.

## Rủi ro còn lại / khuyến nghị

1. Bật HTTPS + HSTS tại reverse proxy, chặn truy cập trực tiếp cổng 5090 từ Internet.
2. Tài khoản SQL của API chỉ cần quyền trên schema `web` (db_owner chỉ cần lần chạy migration đầu tiên; sau đó có thể đặt `Database:RunMigrations=false` và dùng tài khoản hạn chế).
3. Đổi mật khẩu admin khởi tạo sau lần đăng nhập đầu (chưa có giao diện đổi mật khẩu – hiện tạo/đổi bằng cấu hình seed hoặc SQL; nằm trong lộ trình).
4. Theo dõi log `Lead rejected by anti-spam`; tích hợp CAPTCHA nếu cần.
5. Sao lưu CSDL định kỳ; dữ liệu lead là dữ liệu cá nhân.

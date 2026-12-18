# ConBase website – Báo cáo bảo mật

Phạm vi: website tĩnh (`web/`), Lead API (`api/`), trang quản trị lead (`/admin`). Mỗi biện pháp được ghi kèm cách kiểm chứng; "Đã kiểm thử" nghĩa là có test tự động đã chạy và đạt (WEBSITE_TEST_REPORT.md).

| Yêu cầu | Biện pháp | Kiểm chứng |
|---|---|---|
| HTTPS | Cookie quản trị `Secure` ngoài Development; HSTS bật ngoài Development; reverse proxy phải chuyển HTTP → HTTPS (docs/DEPLOYMENT.md) | Đã kiểm thử cookie Secure. HTTPS production: **chưa kiểm thử** (chưa triển khai) |
| Kiểm tra dữ liệu đầu vào | Client: bắt buộc/định dạng/độ dài. Server: kiểm tra lại toàn bộ, danh sách giá trị cho phép cho ngành, quy mô, số dự án, thời gian, phân hệ, loại; giới hạn độ dài; loại bỏ ký tự điều khiển; body tối đa 64 KB | Đã kiểm thử (5 + 1 test API, E2E form) |
| SQL Injection | 100% truy vấn Dapper tham số hóa; không nối chuỗi SQL với dữ liệu người dùng; ký tự đặc biệt của `LIKE` được escape | Đã kiểm thử (payload `DROP TABLE` lưu nguyên văn; tìm kiếm injection trả 0 kết quả) |
| XSS | React tự escape; không dùng `dangerouslySetInnerHTML` cho dữ liệu người dùng (chỉ JSON-LD tĩnh, có escape `<`); email HTML-encode mọi giá trị; CSP `script-src 'self'` (+ domain analytics) | Đã kiểm thử email encode; CSP header đã kiểm thử |
| CSRF | API lead chỉ nhận JSON (form HTML chéo site không gửi được); API quản trị: cookie `SameSite=Strict` + bắt buộc header `X-Requested-With: conbase-admin` cho mọi thao tác thay đổi; không bật CORS | Đã kiểm thử (403 khi thiếu header; form-encoded bị từ chối) |
| Rate limiting | Lead: 5 lần/10 phút/IP; đăng nhập: 10 lần/15 phút/IP; toàn cục 300/phút/IP; trả 429. IP lấy từ `X-Forwarded-For` **chỉ** khi đến từ proxy tin cậy (`Security:KnownProxies`) | Đã kiểm thử 429 |
| Chống spam | Honeypot ẩn + thời gian điền tối thiểu 2 giây (không làm phiền người dùng). Có thể bổ sung CAPTCHA (Cloudflare Turnstile/reCAPTCHA) nếu spam tăng – chưa tích hợp vì cần khóa của doanh nghiệp | Đã kiểm thử |
| Không lộ API key / connection string | Frontend chỉ chứa biến `VITE_*` công khai; chuỗi kết nối, mật khẩu SMTP, salt, mật khẩu admin chỉ nằm trong cấu hình máy chủ (biến môi trường / user-secrets), `appsettings.json` để trống | Đã kiểm thử: quét 71 file build không có chuỗi nhạy cảm |
| Không lưu thông tin nhạy cảm ở frontend | Phiên quản trị là cookie HttpOnly; frontend chỉ lưu mã lead (sessionStorage) và UTM | Rà soát mã |
| Bảo vệ API lead | Mọi endpoint `/api/admin/*` yêu cầu đăng nhập (401 nếu không); mật khẩu PBKDF2-SHA256 210k vòng; khóa tài khoản 15 phút sau 5 lần sai; thời gian phản hồi đồng đều khi email không tồn tại; mật khẩu admin khởi tạo bắt buộc ≥ 12 ký tự đủ loại | Đã kiểm thử |
| Không để crawler vào trang quản trị | `robots.txt` Disallow `/admin`, `/api/`; `/admin` có meta noindex + header `X-Robots-Tag`; API trả `X-Robots-Tag: noindex` | Đã kiểm thử |
| Không hiển thị thông tin khách hàng | Dữ liệu lead chỉ đọc được qua API quản trị; trang cảm ơn chỉ hiển thị mã lead; sự kiện analytics không chứa dữ liệu cá nhân | Đã kiểm thử 401 |
| Header bảo mật | Website: CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy. API: nosniff, DENY, no-referrer, `Cache-Control: no-store`, CSP `default-src 'none'`, ẩn header `Server` | Đã kiểm thử |
| Lỗi | Trình xử lý lỗi chung trả `{success:false,error:"server_error"}`, không lộ stack trace | Rà soát mã |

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

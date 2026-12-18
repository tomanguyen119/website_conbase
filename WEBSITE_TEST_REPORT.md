# ConBase website – Báo cáo kiểm thử

Ngày chạy: 18/12/2026 (chạy lại toàn bộ sau đợt bổ sung phân hệ Tài sản & thiết bị, trang AI Agent + 13 trang riêng từng agent, menu Giải pháp mới, icon đồng bộ nhận diện, đơn giản hóa trang Kiến trúc công nghệ và Bảo mật hệ thống) · Môi trường: container Linux, Node 22, .NET 8.0.428, SQL Server 2022 (Docker), Chromium (Playwright 1.63).
Mọi kết quả dưới đây là kết quả **đã chạy thật**; mục không chạy được ghi rõ **NOT TESTED** kèm lý do.
Bằng chứng: `docs/test-evidence/e2e-results.json`, `docs/test-evidence/lighthouse-summary.json`, `docs/test-evidence/screens/`.

## Tổng hợp

| Hạng mục | Công cụ | Kết quả |
|---|---|---|
| Kiểm tra kiểu TypeScript (strict) | `tsc -b` | PASS – 0 lỗi |
| Build + prerender | `npm run build` | PASS – kiểm tra 153 bài viết (kèm ảnh OG): 0 lỗi. Build ngày 18/12/2026: 325 trang, sitemap 320 URL (50 bài hẹn giờ chưa đưa vào); build với `PUBLISH_DATE=2027-01-15`: 425 trang, sitemap 420 URL |
| Lead API – tích hợp trên SQL Server thật | xUnit + WebApplicationFactory (`dotnet test`) | **PASS 56/56** |
| End-to-end website + API + CSDL | `node e2e/run-all.mjs` (Playwright, Chromium) | **PASS 451/451** với build ngày 18/12/2026 (tại máy). Khi cả 153 bài đã đăng: **551/551** (tại máy và GitHub Actions run 50356400984) |
| Trợ năng | axe-core 4.10 (WCAG 2.0/2.1 A + AA), 29 trang | PASS – 0 vi phạm serious/critical |
| Hiệu năng / SEO / Best practices | Lighthouse 12, mobile, throttling mô phỏng | Performance 99 (6 trang đo, LCP 1,7–2,1 s), Accessibility 100, Best Practices 100, SEO 100 |
| Trình duyệt Chrome | Chromium (Playwright) | PASS (toàn bộ bộ E2E + `BROWSER=chromium e2e/smoke-browsers.mjs` 48/48) |
| Trình duyệt Edge | — | **NOT TESTED** – Edge không có trong môi trường; Edge dùng cùng engine Chromium nhưng chưa chạy thật |
| Trình duyệt Safari | `e2e/smoke-browsers.mjs` (WebKit) trong GitHub Actions | **PASS (WebKit, GitHub Actions run 50348168925)** – 20 trang × 2 khổ màn hình, menu di động, kiểm tra form, công cụ gợi ý gói, bảng so sánh. WebKit là engine của Safari, nhưng chưa chạy trên Safari thật/iPhone thật |
| Firefox | `e2e/smoke-browsers.mjs` (Firefox) trong GitHub Actions | **PASS (GitHub Actions run 50348168925)** – cùng bộ smoke test như WebKit |
| Gửi email qua SMTP thật | — | **NOT TESTED** – chưa có máy chủ SMTP; đã kiểm thử gửi qua thư mục pickup (.eml) |
| HTTPS / hosting / DNS production | — | **NOT TESTED** – chưa được cấp quyền triển khai production |

## 1. Lead API (xUnit)

Đợt rà soát bảo mật (18/12/2026) thêm 9 test (`SecurityHardeningTests`, `RateLimitTests`): vô hiệu hóa tài khoản → phiên đang mở bị từ chối (401); đổi mật khẩu hoặc vai trò → mọi phiên cũ bị từ chối; phiên có thời hạn tuyệt đối (`Security:AdminSessionMaxHours`); email xác nhận tới cùng một địa chỉ bị giới hạn theo ngày (lead vẫn được lưu); khóa giới hạn tần suất gom IPv6 theo /64 (4 trường hợp); đăng nhập bị giới hạn tần suất (429). Tổng 56/56 – PASS tại máy.

Đợt phân hệ mới (12/2026): test mã phân hệ mở rộng – gửi đủ 21 mã (`QUALITY`, `BIM`, `APPROVALS`, `ACCOUNTING`, `PORTALS`, `CARBON`, `SUBCONTRACTS`, `DOCUMENTS` mới) được lưu đủ trong cột `Modules`. Tổng 47/47 – PASS tại máy.

Đợt Tài sản & thiết bị (12/2026): test mã phân hệ mở rộng thêm `ASSETS` (lưu `WORK,PROJECT,ASSETS`). Tổng 47/47 – PASS tại máy.

Đợt Quản lý công việc (12/2026) thêm 1 test: mã phân hệ `WORK` được chấp nhận và lưu, mã lạ → 400. Tổng 47/47.

Đợt chuyển đổi (12/2026) thêm 11 test (`ShortFormAndExportTests`): lead `CALLBACK` chỉ cần tên + điện thoại, chỉ gửi email cho Sales; thiếu điện thoại → 400; lead `RESOURCE` hợp lệ / tài liệu lạ → 400; lọc theo loại và mức ưu tiên (điểm ≥ 50), mức ưu tiên sai → 400; xuất CSV: chưa đăng nhập → 401, tài khoản SALES → 403, ô bắt đầu bằng `=`/`+`/`-`/`@` bị vô hiệu hóa công thức. Tổng 46/46.

Đợt Bảng giá (12/2026) thêm 6 test: lead `QUOTE` lưu gói / số pháp nhân / nguồn `PRICING_PAGE`; thiếu hoặc sai gói → 400; lead thường mặc định nguồn `WEBSITE`; `leadSource`, `legalEntities` sai → 400. Tổng 35/35.

Chạy trên CSDL SQL Server thật `ConbaseWeb_Test` (migration chạy khi khởi động API).

| Nhóm | Test | Kết quả |
|---|---|---|
| Lưu lead | Lead hợp lệ được lưu: mã `LD-yyyy-nnnnnn`, email chuẩn hóa, phân hệ, UTM, landing page, phiên bản + thời điểm đồng ý, IP chỉ lưu dạng băm 64 ký tự, hoạt động CREATED, 2 email trong outbox | PASS |
| Email | Worker gửi email khách hàng + đội kinh doanh (pickup), trạng thái SENT, dữ liệu người dùng được HTML-encode | PASS |
| Kiểm tra dữ liệu | 5 trường hợp sai (tên rỗng, email sai, điện thoại sai, ngành không hợp lệ, loại không hợp lệ) → 400 với mã lỗi theo trường | PASS ×5 |
| Kiểm tra dữ liệu | Thiếu đồng ý chính sách / thiếu phân hệ → 400 | PASS |
| Chống spam | Honeypot có giá trị / điền form < 2 s → 400, không lưu | PASS ×2 |
| SQL injection | `Robert'); DROP TABLE web.Lead;--` lưu nguyên văn, bảng còn nguyên | PASS |
| CSRF | POST dạng form-urlencoded không được xử lý | PASS |
| Header bảo mật | nosniff, X-Frame-Options DENY, X-Robots-Tag noindex, không lộ header Server | PASS |
| Bảo vệ dữ liệu lead | 4 endpoint quản trị không đăng nhập → 401 | PASS ×4 |
| Đăng nhập | Sai mật khẩu / email không tồn tại → 401; cookie HttpOnly, SameSite=Strict, Path=/api/admin | PASS |
| CSRF quản trị | PATCH không có header `X-Requested-With: conbase-admin` → 403 | PASS |
| Quy trình kinh doanh | Danh sách theo trạng thái, đổi trạng thái + giao người phụ trách + ghi chú, ghi cuộc gọi, đi qua đủ 8 trạng thái, trạng thái sai → 400, hoạt động rỗng → 400, lead không tồn tại → 404, tìm kiếm với chuỗi injection → 0 kết quả, đăng xuất → 401 | PASS |
| Rate limit | Giới hạn 3 → request thứ 4, 5 nhận 429 | PASS |
| Mật khẩu | Băm có salt, xác minh đúng/sai, chính sách độ mạnh (3 trường hợp) | PASS ×4 |

## 2. End-to-end (Playwright, 451 kiểm tra; 551 khi cả 153 bài đã đăng)

Chạy trên bản build production (`scripts/serve.mjs` – clean URL, header bảo mật, gzip, proxy `/api`) + Lead API + SQL Server.

| Bộ | Số kiểm tra | Nội dung | Kết quả |
|---|---|---|---|
| pages | 324 | 323 URL (sitemap + `/` + 2 trang cảm ơn): HTTP 200, đúng 1 `<h1>`, title, description, `lang`, canonical, hreflang vi/en/x-default, OG/Twitter, JSON-LD hợp lệ, không lỗi console, mọi ảnh có `alt`, **không lẫn ngôn ngữ** (không có nhãn giao diện tiếng Việt trên trang EN và ngược lại); URL không tồn tại → 404 + noindex | PASS |
| links | 1 | Mọi link nội bộ duy nhất → tất cả 200 (không link gãy) | PASS |
| images | 2 | Tất cả ảnh sản phẩm khai báo trong `shots.ts` + bản 800px tồn tại, `image/webp`; 412 ảnh minh họa bài viết (+ bản 880px) tồn tại, `image/webp` | PASS |
| i18n | 6 | Chuyển VI ⇄ EN giữ đúng trang tương đương (trang chủ, giải pháp, ngành, bài viết, form, giới thiệu) và đổi `lang` | PASS |
| form | 7 | Gửi rỗng → 7 trường báo lỗi; email/điện thoại sai bị chặn; gửi form tư vấn VI → trang cảm ơn hiển thị mã lead; CTA trang giải pháp chọn sẵn phân hệ; đặt lịch demo EN; lead lưu đủ UTM/landing/consent (xem trong trang quản trị); đổi trạng thái + ghi lịch sử liên hệ trong trang quản trị | PASS |
| security | 9 | Chuyển hướng dấu `/` cuối không bao giờ trỏ sang site khác (`/%2F%2Fevil.example/`, `/%5Cevil.example/`); URL mã hóa sai → 400 và server vẫn chạy; Danh sách lead không đăng nhập → 401; `/admin` noindex; header CSP/XFO/nosniff/Referrer-Policy; không có chuỗi kết nối / mật khẩu trong 374 file build; API từ chối payload thiếu; từ chối POST dạng form; thao tác quản trị không phiên/CSRF → 403 | PASS |
| responsive | 9 | 360, 390, 768, 1024, 1440, 1920 px × 19 trang (thêm AI Agent, trang riêng Agent đấu thầu, Tài sản & thiết bị, Kế toán, Mô hình BIM): không tràn ngang; menu di động điều hướng được; thanh CTA cố định trên di động hiển thị | PASS |
| a11y | 40 | axe WCAG 2.1 AA trên 38 trang VI/EN (thêm AI Agent VI/EN, 2 trang agent riêng, Tài sản & thiết bị VI/EN, Kế toán, Phê duyệt, BIM, Chất lượng & An toàn, Cổng đối tác, Carbon VI/EN, Quản lý thầu phụ, Hồ sơ & Bản vẽ): 0 vi phạm serious/critical; phím Tab đầu tiên vào "Bỏ qua, tới nội dung chính"; lightbox ảnh mở và đóng bằng Escape | PASS |
| performance | 3 | Đo LCP/FCP/CLS trong trình duyệt với mạng ~1,6 Mbps + CPU chậm 4×: trang chủ LCP 340 ms (FCP 340 ms, ~346 KB), giải pháp 312 ms, bài viết `erp-xay-dung-la-gi` 832 ms (dưới ngưỡng 2,5 s); CLS = 0 | PASS |
| seo | 2 | robots.txt chặn /admin, /api, trang cảm ơn và trỏ sitemap; sitemap 274 URL kèm hreflang | PASS |
| pricing | 7 | Menu “Bảng giá” → `/vi/bang-gia` có 4 gói; không có giá cố định trên trang; bảng so sánh 10 tiêu chí + cấp phép vĩnh viễn + cấu trúc chi phí; CTA gói Enterprise mở form Nhận báo giá với “Gói quan tâm” = Enterprise; gửi báo giá → trang cảm ơn riêng; EN Professional → Professional; lead lưu `QUOTE`, gói, số pháp nhân, nguồn “Pricing Page” (xem trong trang quản trị) | PASS |
| growth | 41 | Trang Kiến thức: hiện 12 bài mỗi lần, “Xem thêm bài viết” mở thêm 12 bài và đưa focus tới bài đầu tiên vừa mở, đổi chủ đề thì quay về 12 bài đầu, mọi link bài viết vẫn có trong HTML prerender (103/103). 8 phân hệ mới (Kế toán, Quy trình phê duyệt, BIM, Chất lượng & An toàn, Cổng chủ đầu tư & nhà cung cấp, Phát triển bền vững & Carbon, Quản lý thầu phụ, Hồ sơ & Bản vẽ): ảnh chụp ERP thật tải được, nút tư vấn mang đúng mã `module=`; trang BIM ghi nguồn mô hình IFC công khai (BIM4LCA, CC BY-SA 4.0); trang Carbon nêu rõ số liệu nội bộ chưa kiểm toán, hệ số trong ảnh là minh họa; trang Agent phát thải carbon dẫn tới phân hệ Carbon; trang Hồ sơ & Bản vẽ nói rõ chưa có trình xem bản vẽ trực tuyến và bản vẽ trong ảnh là bản mẫu; trang Quản lý thầu phụ gắn nhãn lộ trình cho vi phạm / bảo hành thầu phụ. Menu Giải pháp liệt kê 13 AI Agent và mở đúng trang agent; mỗi thẻ agent dẫn tới trang riêng (giới hạn cứng, phân hệ liên quan, breadcrumb 5 cấp). Trang Tài sản & thiết bị: 4 ảnh chụp ERP thật tải được, nút tư vấn mang `module=ASSETS`; trang AI Agent: 13 thẻ agent, nhà cung cấp OpenAI/Anthropic/Gemini, breadcrumb Giải pháp › AI › AI Agent, FAQ JSON-LD; trang AI có banner dẫn tới trang AI Agent; trang Kiến trúc: sơ đồ 4 chặng + 6 điều yên tâm, không còn lát cắt kỹ thuật; trang Bảo mật: 8 phần chi tiết kỹ thuật thu gọn mặc định. Trang Quản lý công việc: 6 ảnh chụp ERP thật tải được, mục lộ trình có nhãn, nút tư vấn mang `module=WORK`; trang Quản lý dự án không còn ghi “chưa có Gantt”; trang Bảo mật: 8 lớp, FAQ JSON-LD, breadcrumb dưới Nền tảng; trang Nền tảng liên kết 2 trang mới. Form “Gọi lại cho tôi”: gửi rỗng báo lỗi, gửi tên + điện thoại → hiện mã yêu cầu; công cụ gợi ý gói: chưa đủ 4 câu không gợi ý, 201–1.000 người → Enterprise, không hiện giá, CTA mở form báo giá chọn sẵn gói; Tài liệu: link PDF ẩn tới khi gửi form, gửi xong tải được PDF (200, `%PDF`), đủ 4 PDF; trang So sánh VI/EN: bảng 10 dòng, product tour 6 ảnh giao diện thật, FAQ JSON-LD; CTA cuối bài trỏ phân hệ + demo + báo giá; ảnh OG riêng 1200×630 của bài trả 200; quản trị: lọc loại “Gọi lại”, huy hiệu ưu tiên, bộ lọc quá 24h, xuất CSV (ADMIN) có BOM + tiêu đề + lead vừa tạo; không lỗi trang | PASS |

Kiểm tra bổ sung khi thêm 50 bài viết: điều hướng trong ứng dụng tới bài viết (thân bài tải theo chunk) và mở trực tiếp URL bài viết
(hydrate sau khi tải thân bài) – nội dung + FAQ hiển thị, không lỗi/cảnh báo console. API `GET /api/articles` có 4 kiểm thử xUnit
(chỉ trả bài đã xuất bản, lọc danh mục, giới hạn pageSize, chỉ đọc). Script SQL chạy 2 lần trên CSDL dev → 106 dòng, lần 2 không ghi lại dòng nào.
Đợt 2 (thêm 50 bài, 12/2026): script SQL áp dụng 2 lần trên CSDL dev → 206 dòng, tất cả đã xuất bản; `GET /api/articles/vi/<slug>` trả bài mới kèm đường dẫn ảnh minh họa.
Đợt 3 (thêm 50 bài, 18/12/2026): script SQL áp dụng trên CSDL dev → 306 dòng (153 VI + 153 EN), `GET /api/articles` trả `total` 153; E2E tăng từ 451 lên 551 kiểm tra (mỗi URL bài mới được mở và kiểm tra), tất cả đạt. Sau đó 50 bài được hẹn giờ đăng 21/12/2026–15/01/2027: build hôm nay 325 trang, build `PUBLISH_DATE=2026-12-28` 361 trang, `PUBLISH_DATE=2027-01-15` 425 trang; script SQL hôm nay 206 dòng, áp dụng lên CSDL dev đã có 306 dòng → 100 dòng chuyển `IsPublished = 0`, API trả `total` 103; E2E 451/451.

Lỗi đã phát hiện và sửa trong quá trình kiểm thử (test chạy lại sau khi sửa):
- Đợt Quản lý công việc: lần chạy đầu 366/367 – kiểm tra mới lấy nhầm nút “Đăng ký tư vấn” ở header thay vì nút trong trang (lỗi của bộ chọn trong test, không phải của trang). Sửa bộ chọn về nút trong `<main>`, chạy lại toàn bộ: 367/367.
- Sau khi migration chạy, mức cô lập SERIALIZABLE của migrator “rò” sang kết nối trong pool → worker gửi email lỗi `READPAST` (SQL 650).
  Đã đặt lại READ COMMITTED sau migration và trong truy vấn outbox.
- axe: tương phản màu chữ cam nhỏ (4,07–4,49:1) → đổi tông chữ `accent-700` thành #9A4F00 (màu thương hiệu #FF8A00 giữ nguyên cho nút/nền).
- axe: tên truy cập của logo và nút chuyển ngôn ngữ không chứa chữ hiển thị → bỏ `aria-label`, thêm chữ ẩn cho trình đọc màn hình.
- Hàng đợi email: `DATETIME2(0)` làm tròn lên giây khiến email mới bị bỏ qua một chu kỳ → sửa điều kiện truy vấn.
- Cookie quản trị: kiểm thử xác nhận cookie `Secure` không gửi qua HTTP ngoài môi trường Development (đúng thiết kế).

## 3. Lighthouse 12 (mobile, throttling mô phỏng Slow 4G, server preview có gzip)

Đo lại ngày 18/12/2026, sau đợt 2: tách nội dung chữ và mã theo từng trang, hydrate trì hoãn. Đo đủ 4 hạng mục trên 4 trang (`docs/test-evidence/lighthouse-summary.json`): Accessibility, Best Practices và SEO đều 100. Các lần đo lặp chỉ đo Performance.

| Trang | Performance | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|
| `/vi` (3 lần đo) | 99 / 99 / 99 | 1,5 s | 2,0–2,1 s | 30–40 ms | 0 |
| `/en` | 99 | 1,5 s | 1,9 s | 40 ms | 0 |
| `/en/solutions/cost-management` | 99 | 1,5 s | 2,0 s | 20 ms | 0 |
| `/vi/dang-ky-tu-van` | 99 | 1,5 s | 1,7 s | 20 ms | 0 |
| `/vi/bang-gia` (2 lần đo) | 99 / 99 | 1,5 s | 1,7–1,9 s | 30 ms | 0 |
| `/en/insights/construction-cost-control-wbs-cbs` | 99 | 1,5 s | 2,1 s | 40 ms | 0 |

Diễn biến điểm Performance và LCP mô phỏng, đo trên cùng máy:

| Trang | Ban đầu (`41db4bb`) | Sau đợt 1: font, CSS (`c76f828`) | Sau đợt 2: tách theo trang |
|---|---|---|---|
| `/vi` | 83–84, LCP 3,5–3,6 s | 94–95, LCP 2,9 s | 99, LCP 2,0 s |
| `/en/solutions/cost-management` | 90, LCP 3,0 s | 94, LCP 3,0 s | 99, LCP 2,0 s |
| `/vi/dang-ky-tu-van` | 85, LCP 3,4 s | 96, LCP 2,8 s | 99, LCP 1,7 s |
| `/en/insights/construction-cost-control-wbs-cbs` | 89, LCP 3,2 s | 93, LCP 3,2 s | 99, LCP 2,1 s |

Những gì đợt 2 đã làm (chi tiết trong `WEBSITE_ARCHITECTURE.md` §1):
- Mỗi trang chỉ tải phần nội dung chữ nó cần: phần chung cộng với nhóm của trang (giải pháp, ngành, AI Agent, bảng giá…), thay vì toàn bộ văn bản của site.
- Mỗi trang chỉ tải mã của chính nó. JS trang chủ còn khoảng 124 KB gzip (trước khoảng 193 KB).
- Hydrate trì hoãn: script `boot` nhỏ (không inline, CSP vẫn `'self'`) chỉ tải React sau khi trang đã vẽ xong nội dung đầu tiên và đã `load`. Nếu người dùng chạm, bấm phím hoặc focus trước thời điểm đó thì tải ngay.
- Khi build, mỗi trang được render hai lần: một lần với toàn bộ nội dung và một lần chỉ với phần nội dung mà trình duyệt sẽ tải. Nếu hai bản khác nhau thì build dừng với lỗi. Đã thử bỏ nhóm "giải pháp" khỏi bản đồ: 42 trang báo lỗi và build thoát mã 1.

Đo trên Chrome thật, Playwright, màn 390 px, mạng 1,6 Mbps và độ trễ 150 ms, CPU chậm 4×, không cache, lấy trung vị 5 lần đo. So sánh bản `c76f828` với bản hiện tại:

| Trang | FCP | Font tải xong | Trang tương tác được (hydrate xong) |
|---|---|---|---|
| `/vi` | 324 → 336 ms | 1,89 → 1,03 s | 2,21 → 2,05 s |
| `/en` | ~như cũ | 1,89 → 1,03 s | 2,20 → 2,03 s |
| `/vi/giai-phap/quan-ly-chi-phi` | ~như cũ | 1,95 → 1,10 s | 2,24 → 2,22 s |
| `/vi/bang-gia` | ~như cũ | 1,77 → 0,93 s | 2,05 → 1,95 s |

Ghi nhận trung thực:
- Lần đo đầu của đợt 2 dao động 94–99, vì trên máy đo cục bộ sự kiện `load` đến trước lần vẽ đầu, nên JS hydrate bị tính vào chuỗi vẽ. Đã sửa: script `boot` chờ cả `load` lẫn lần vẽ nội dung đầu tiên. Sau khi sửa, 9 lần đo liên tiếp đều 99.
- Trước khi React hydrate xong (khoảng 2 s trên mạng chậm), các liên kết vẫn hoạt động như thẻ `<a>` thường. Menu thả xuống và form cần JS, nên lần chạm đầu tiên ở những chỗ này chỉ kích hoạt việc tải JS và có thể phải chạm lại.
- Sau `load`, trình duyệt tải ngầm (ưu tiên thấp) phần nội dung chữ còn lại, để chuyển trang trong site không phải chờ. Vì vậy tổng dung lượng tải về gần như không đổi so với trước; chỉ thứ tự tải thay đổi.
- Đã thử preload font và bỏ, vì Chrome giữ lần vẽ đầu lâu thêm khoảng 200 ms.
- Đợt 1 (font rút gọn) chỉ làm viền khử răng cưa của chữ tiếng Việt lệch khoảng 1 px, hình dạng chữ không đổi; trang tiếng Anh trùng khớp từng pixel.

## 4. Kiểm tra ảnh chụp sản phẩm

- 63 màn hình (60 desktop + 3 di động; 123 file WebP gồm bản 1600px và 800px, 6,4 MB; đợt 12/2026 thêm 4 ảnh Tài sản & thiết bị: danh sách, chi tiết tài sản, phiếu kiểm kê, xem trước khấu hao – không chạy khấu hao thật) được chụp bằng `web/scripts/capture-screenshots.cjs` từ ConBase ERP chạy thật
  (API .NET 8 + SQL Server + giao diện React), đăng nhập bằng tài khoản demo, dữ liệu demo hư cấu của repo ERP.
- Đã xem lại từng ảnh: không có dữ liệu cá nhân thật, không có ảnh minh họa/ảnh mua, không chụp chức năng chưa có.

## 5. Cách chạy lại

```bash
# API tests (cần SQL Server; mặc định localhost,1433 / CSDL ConbaseWeb_Test)
cd api && TEST_SQL_CONNECTION="Server=...;Database=ConbaseWeb_Test;..." dotnet test

# Website
cd web && npm ci && npm run build
API_URL=http://localhost:5090 node scripts/serve.mjs --port 4173 &
BASE=http://localhost:4173 ADMIN_EMAIL=<admin> ADMIN_PASSWORD=<mật khẩu> node e2e/run-all.mjs
```

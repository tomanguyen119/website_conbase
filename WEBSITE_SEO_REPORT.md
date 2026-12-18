# ConBase website – Báo cáo SEO

Trạng thái kiểm tra: tự động bằng `web/e2e/run-all.mjs` (bộ `pages`, `links`, `seo`) và Lighthouse SEO = 100 trên 4 trang mẫu (xem WEBSITE_TEST_REPORT.md).

## 1. Danh sách URL (320 URL ngày 18/12/2026, 420 URL từ 15/01/2027 được lập chỉ mục + 2 trang cảm ơn noindex)

| Nhóm | Tiếng Việt | English |
|---|---|---|
| Trang chủ | `/vi` (và `/`, canonical `/vi`) | `/en` |
| Giải pháp (mục lục) | `/vi/giai-phap` | `/en/solutions` |
| 21 giải pháp | `/vi/giai-phap/{dau-thau, du-toan, quan-ly-du-an, quan-ly-cong-viec, thi-cong, chat-luong-an-toan, mo-hinh-bim, quan-ly-ho-so-ban-ve, tai-san-thiet-bi, mua-hang, quan-ly-thau-phu, vat-tu-kho, quan-ly-hop-dong, quy-trinh-phe-duyet, quan-ly-chi-phi, tai-chinh, ke-toan, cong-chu-dau-tu-nha-cung-cap, phat-trien-ben-vung-carbon, bao-cao, ai}` | `/en/solutions/{bidding, estimation, project-management, task-management, construction, quality-safety, bim, document-drawing-management, assets-equipment, procurement, subcontract-management, materials-warehouse, contract-management, approval-workflows, cost-management, finance, accounting, client-supplier-portals, sustainability-carbon, reporting, ai}` |
| Ngành nghề (mục lục) | `/vi/nganh-nghe` | `/en/industries` |
| 7 ngành | `/vi/nganh-nghe/{tong-thau-xay-dung, nha-thau-thi-cong, xay-dung-dan-dung, xay-dung-cong-nghiep, ha-tang, co-dien-me, tu-van-quan-ly-du-an}` | `/en/industries/{general-contractors, construction-contractors, building-construction, industrial-construction, infrastructure, mep-contractors, consulting-project-management}` |
| Nền tảng | `/vi/nen-tang` | `/en/platform` |
| Bảo mật hệ thống | `/vi/nen-tang/bao-mat-he-thong` | `/en/platform/security` |
| Kiến trúc công nghệ (sơ đồ 4 chặng, ngôn ngữ dễ hiểu) | `/vi/nen-tang/kien-truc-cong-nghe` | `/en/platform/technology-architecture` |
| AI Agent (13 agent, nhà cung cấp AI) | `/vi/giai-phap/ai/ai-agent` | `/en/solutions/ai/ai-agents` |
| 13 trang AI Agent riêng | `/vi/giai-phap/ai/ai-agent/{agent-tong-hop-dieu-hanh, agent-bao-ve-loi-nhuan, agent-hien-truong, agent-mo-hinh-bim, agent-so-sanh-hieu-qua-du-an, agent-phat-thai-carbon, agent-dau-thau, agent-hop-dong, agent-vat-tu, agent-ngan-sach, agent-mua-hang, agent-nha-cung-cap, agent-dong-tien}` | `/en/solutions/ai/ai-agents/{executive-summary-agent, profit-protection-agent, field-agent, bim-model-agent, project-benchmark-agent, carbon-emissions-agent, bidding-agent, contract-agent, materials-agent, budget-agent, procurement-agent, supplier-agent, cash-flow-agent}` |
| Bảng giá | `/vi/bang-gia` | `/en/pricing` |
| Nhận báo giá | `/vi/bang-gia/nhan-bao-gia` | `/en/pricing/request-a-quote` |
| So sánh ConBase vs Excel | `/vi/so-sanh/conbase-va-excel` | `/en/compare/conbase-vs-spreadsheets` |
| Tài liệu miễn phí | `/vi/tai-lieu` | `/en/resources` |
| Giới thiệu | `/vi/gioi-thieu` | `/en/about` |
| Đăng ký tư vấn | `/vi/dang-ky-tu-van` | `/en/request-consultation` |
| Đặt lịch demo | `/vi/dat-lich-demo` | `/en/book-a-demo` |
| Kiến thức | `/vi/kien-thuc` + 153 bài (103 đã đăng, 50 hẹn giờ) | `/en/insights` + 153 bài |
| Chính sách bảo mật | `/vi/chinh-sach-bao-mat` | `/en/privacy-policy` |
| Cảm ơn (noindex) | `/vi/cam-on` | `/en/thank-you` |

URL dùng chữ thường, không dấu, gạch ngang, không có dấu `/` cuối (server preview chuyển hướng 301 khi có).

## 2. Thẻ trong `<head>` (mọi trang, sinh lúc build)

| Thẻ | Cách làm |
|---|---|
| `<html lang>` | `vi` hoặc `en` theo trang |
| `<title>` | riêng từng trang và từng ngôn ngữ, chứa từ khóa chính + "ConBase" |
| `meta description` | riêng từng trang/ngôn ngữ (kiểm tra độ dài 50–320 ký tự) |
| `canonical` | URL tuyệt đối của chính trang (`/` → `/vi`); trang noindex không có canonical |
| `hreflang` | `vi`, `en`, `x-default` (→ bản VI) trên mọi trang được lập chỉ mục |
| `robots` | `index, follow, max-image-preview:large`; trang cảm ơn và 404 `noindex` |
| Open Graph | `og:type` (website/article), `og:title`, `og:description`, `og:url`, `og:locale` (vi_VN / en_US), `og:image` = ảnh chụp thật của phân hệ (1600×1000) + `og:image:alt` |
| Twitter | `summary_large_image` + title/description/image |
| JSON-LD | `@graph`: **Organization** (mọi trang; `contactPoint` chỉ khi đã cấu hình email/điện thoại thật), **WebSite** + **SoftwareApplication** (trang chủ), **SoftwareApplication** (mỗi trang giải pháp), **BreadcrumbList** (mọi trang trừ trang chủ), **Article** (bài viết: headline, tác giả, ngày xuất bản, ảnh, chuyên mục) |

Không khai báo `aggregateRating`, `review` hay `offers` vì không có số liệu thật.

## 3. Sitemap & robots

- `sitemap.xml` sinh tự động khi build (`scripts/prerender.mjs`): 320 URL hiện tại, tăng dần tới 420 URL khi các bài hẹn giờ đến ngày, mỗi URL kèm `xhtml:link` hreflang vi/en/x-default và `lastmod`.
- `robots.txt`: cho phép toàn bộ, chặn `/admin`, `/api/`, trang cảm ơn; trỏ tới sitemap. API còn gửi `X-Robots-Tag: noindex`; trang `/admin` có `meta robots noindex, nofollow`.
- Domain trong sitemap/canonical lấy từ `VITE_SITE_URL` (mặc định `https://www.conbase.vn`).

## 4. Nội dung & cấu trúc

- Mỗi trang đúng một `<h1>`, các mục dùng `<h2>/<h3>` theo thứ tự; breadcrumb hiển thị + BreadcrumbList.
- HTML được prerender đầy đủ (không phụ thuộc JavaScript để hiển thị nội dung).
- Ảnh: WebP, `alt` mô tả đúng màn hình, `width/height`, `srcset` 800/1600, lazy-load ngoài màn hình đầu.
- Liên kết nội bộ: menu, footer, thẻ phân hệ liên quan, ngành → phân hệ, bài viết → phân hệ và bài liên quan; 106 link nội bộ đều trả 200.
- Từ khóa chính theo trang (ví dụ): "phần mềm ERP xây dựng", "phần mềm dự toán xây dựng", "quản lý chi phí công trình", "phần mềm quản lý đấu thầu", "construction ERP", "construction cost control".

## 5. Việc cần làm khi đưa lên production

1. Trỏ `www.conbase.vn` về hosting, bật HTTPS, chuyển hướng `conbase.vn` → `https://www.conbase.vn` (301).
2. Khai báo website và gửi `https://www.conbase.vn/sitemap.xml` trong Google Search Console và Bing Webmaster Tools.
3. Cấu hình GA4/GTM (biến môi trường) nếu doanh nghiệp muốn đo lường.
4. Bổ sung bài viết mới: thêm một file `web/src/content/articles/<key>.json` (xem docs/CONFIGURATION.md §6) – sitemap, JSON-LD và script SQL tự cập nhật khi build / `npm run articles:sql`.

## Trung tâm kiến thức – 153 bài song ngữ (12/2026)

- 3 bài trụ cột + 150 bài mới (3 đợt × 50), chia 9 chủ đề: Quản trị doanh nghiệp xây dựng (23), Quản lý dự án (18), Dự toán xây dựng (16),
  Quản lý chi phí (19), Quản lý thi công (18), Quản lý mua hàng (16), Tài chính & dòng tiền (20), Chuyển đổi số (17), AI trong ngành xây dựng (6).
- Đợt 3 (18/12/2026) tập trung vào các phân hệ trước đây ít bài: kế toán, quy trình phê duyệt, tài sản, BIM, hồ sơ & bản vẽ, cổng chủ đầu tư / nhà cung cấp,
  thầu phụ, chất lượng & an toàn, carbon, quản lý công việc; có 1 bài trụ cột mới (kiểm soát chi phí đa dự án, ~2.900 chữ). Đăng dần 21/12/2026–15/01/2027, lịch trong `docs/CONTENT_CALENDAR.md` §6.
- Mỗi bài có bản tiếng Việt và tiếng Anh với slug riêng, hreflang qua lại, canonical, tiêu đề ~50–75 ký tự chứa từ khóa chính,
  meta description ~140–165 ký tự, 4–8 mục H2, danh sách, 4 câu hỏi FAQ (JSON-LD `FAQPage`), JSON-LD `Article` (kèm `wordCount`),
  3 bài liên quan (liên kết nội bộ) và các phân hệ ConBase liên quan.
- Thân bài tiếng Việt 1.100–1.600 từ. Nội dung đối chiếu với `CONBASE_FEATURE_INVENTORY.md`: chức năng một phần / chưa có được ghi rõ
  là giới hạn hoặc lộ trình; không có khách hàng, số liệu hay trích dẫn điều luật cụ thể; ví dụ số đều ghi “ví dụ giả định”.
- Thân bài được tách thành chunk riêng cho trình duyệt (HTML prerender vẫn chứa toàn văn) để JS trang chủ không tăng theo số bài.
- Cùng nội dung được nạp vào bảng SQL `web.Article` (206 dòng hiện tại, 306 khi đăng đủ) và phục vụ qua `GET /api/articles`.
- Ảnh minh họa: mỗi bài có 2 sơ đồ khái niệm (quy trình, cây phân cấp, ma trận, so sánh, biểu đồ số liệu giả định, các lớp) ở cả hai ngôn ngữ –
  412 ảnh WebP (1760 px + 880 px, `srcset`, `width`/`height` cố định nên không gây CLS, `loading="lazy"`), có `alt` mô tả chứa từ khóa
  và chú thích `<figcaption>`; được đưa vào `image` của JSON-LD `Article` để Google Images lập chỉ mục. Sơ đồ không mô phỏng giao diện phần mềm.


## Trang Bảng giá (12/2026)

- `/vi/bang-gia` – title “Bảng giá phần mềm ERP xây dựng On-Premise – ConBase”; `/en/pricing` – “Construction ERP Pricing – On-Premise, Perpetual License | ConBase”.
  Từ khóa phủ trong tiêu đề, mô tả và nội dung: bảng giá phần mềm ERP xây dựng, chi phí phần mềm quản lý xây dựng, phần mềm ERP xây dựng On-Premise,
  báo giá / construction ERP pricing, on-premise construction ERP, construction ERP license, construction management software pricing.
- JSON-LD: `BreadcrumbList` + `FAQPage` (5 câu hỏi). Cố ý **không** dùng `Offer`/`price` vì giá không công khai.
- 4 gói (Standard, Professional – khuyến nghị, Enterprise, Corporate), bảng so sánh, mô hình On-Premise – cấp phép vĩnh viễn, cấu trúc chi phí A–E,
  CTA Nhận báo giá / Đăng ký tư vấn / Đặt lịch Demo / Trao đổi với chuyên gia. Không hiển thị giá cố định (có kiểm thử E2E).
- Phạm vi gói đối chiếu `CONBASE_FEATURE_INVENTORY.md`: “Quản lý công việc dự án” ghi **Lộ trình** (chưa có API/UI); tích hợp API, hợp nhất dữ liệu,
  dashboard tập đoàn, tích hợp ERP/HRM/CRM, tùy chỉnh, SLA ghi **Theo dự án**. Không cam kết miễn phí nâng cấp, khảo sát tại chỗ hay chuyển giao mã nguồn.

## Bổ sung 12/2026

- **Ảnh Open Graph riêng cho mỗi bài viết** (306 ảnh 1200×630, VI + EN): tiêu đề + nhóm chủ đề + ảnh giao diện thật làm bìa; `og:image:width/height` = 1200/630. Các trang khác giữ ảnh giao diện thật 1600×1000.
- **Trang so sánh** “Quản lý dự án xây dựng bằng Excel hay phần mềm?” nhắm nhóm từ khóa chuyển đổi (Excel vs phần mềm quản lý xây dựng), có `FAQPage` JSON-LD, không nêu tên đối thủ.
- **Trang Tài liệu** (checklist kiểm soát chi phí WBS–CBS, checklist chuẩn bị triển khai ERP): nội dung trang được lập chỉ mục; tệp PDF nằm sau form.
- **Liên kết nội bộ**: chân trang thêm “Tài liệu miễn phí”, “ConBase vs Excel”; mỗi bài viết có khối CTA trỏ tới phân hệ liên quan.
- **Hẹn giờ xuất bản**: bài chưa đến ngày không xuất hiện trong sitemap / HTML – tránh lộ bài nháp.
- Việc cần tài khoản doanh nghiệp (Google Business Profile, Search Console, backlink): xem `docs/GOOGLE_BUSINESS_PROFILE_AND_BACKLINKS.md`.

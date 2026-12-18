# ConBase website – Kiến trúc

Website giới thiệu ConBase Construction ERP (www.conbase.vn), song ngữ VI/EN, kèm hệ thống tiếp nhận và quản lý lead.
Hoàn toàn tách biệt với ứng dụng ConBase ERP: repo riêng, cơ sở dữ liệu riêng, không gọi vào API của ERP.

```
                    ┌──────────────────────────────────────────────┐
 Trình duyệt ──────▶│ Reverse proxy (IIS / nginx, HTTPS, gzip/br)   │
                    │  /            → web/dist (HTML tĩnh prerender) │
                    │  /admin       → web/dist/admin (SPA, noindex)  │
                    │  /api/*       → ConbaseWeb.Api (Kestrel :5090) │
                    └───────────────┬──────────────────────────────┘
                                    │
                     ┌──────────────▼───────────────┐      ┌───────────────┐
                     │ ConbaseWeb.Api (ASP.NET 8)   │─────▶│ SMTP (tùy chọn)│
                     │ Dapper + SQL tham số hóa      │      └───────────────┘
                     └──────────────┬───────────────┘
                                    │
                     ┌──────────────▼───────────────┐
                     │ SQL Server – schema `web`     │
                     │ Lead, LeadActivity, AdminUser,│
                     │ EmailOutbox, SchemaVersion    │
                     └──────────────────────────────┘
```

## 1. Frontend – `web/`

| Hạng mục | Lựa chọn |
|---|---|
| Framework | React 18 + TypeScript (strict) + Tailwind CSS 3, Vite 6 |
| Router | react-router-dom 7, URL không có dấu `/` cuối |
| Tốc độ | CSS nhúng thẳng vào HTML (một file CSS). Nội dung chữ và mã được **tách theo trang** (xem "Tải theo trang" bên dưới). React chỉ hydrate sau khi trang đã vẽ xong và đã `load`, hoặc ngay khi người dùng tương tác. Không preload font: đo trên Chrome thấy preload làm lần vẽ đầu chậm thêm khoảng 200 ms |
| Render | **Prerender toàn bộ** (SSR lúc build): `vite build --ssr src/entry-server.tsx` → `scripts/prerender.mjs` sinh `dist/<path>/index.html` cho 325 trang (425 khi 50 bài hẹn giờ đã đăng), sau đó React hydrate (`hydrateRoot`). Trình thu thập dữ liệu nhận HTML đầy đủ, không cần chạy JS |
| Font | Inter 4.001 + Manrope 4.505 (variable, tự host, `font-display: swap`). Mỗi họ font là 1 file rút gọn, chứa đủ ký tự tiếng Anh và tiếng Việt (`src/assets/fonts`, tổng 86 KB; trước đây 6 file, 196 KB). `@fontsource-variable` chỉ còn dùng trong script dựng ảnh OG và PDF |
| Icon | lucide-react (tree-shaken) |
| Ảnh | WebP, ảnh chụp thật từ ConBase, 1600px + 800px (`srcset`), `width/height` cố định (CLS = 0), `loading="lazy"` trừ ảnh hero |
| CSS | Một file ~33 KB (7 KB gzip) được **nhúng inline** vào HTML khi prerender → không có request chặn hiển thị |

### Tải theo trang (nội dung, mã, hydrate)

- **Nội dung chữ**: `src/content/<vi|en>/index.ts` vẫn là nguồn duy nhất.
  - Khi build, plugin `contentSplit` trong `vite.config.ts` chia nội dung theo các hàm của `src/content/split.ts`.
  - Phần `core` gồm nhãn giao diện, mã ảnh, các trang chung, và tóm tắt giải pháp, ngành, AI Agent dùng cho menu và thẻ.
  - Có 8 nhóm (section): `solutions`, `industries`, `agents`, `pricing`, `compare`, `resources`, `tech`, `legal`. Mỗi nhóm thành một chunk `content-<l>-<nhóm>`.
  - Bản đồ trang → nhóm nằm ở `pageSections` trong `src/content/index.ts`.
- **Mã trang**: `src/pages/registry.ts` nạp lười từng trang. Các thành phần dùng chung (thẻ, ảnh, hero, CTA) nằm trong chunk `shared`, icon nằm trong chunk `icons`.
- **Hydrate**: `prerender.mjs` thay script entry bằng `assets/boot-<hash>.js`.
  - Thuộc tính `data-hydrate` liệt kê main và các chunk của trang, lấy từ manifest của Vite. Manifest bị xóa khỏi `dist` sau khi dùng.
  - Script boot chờ `load` và lần vẽ nội dung đầu tiên (hoặc lần tương tác đầu tiên), thêm `modulepreload`, rồi import main.
  - `main.tsx` nạp nội dung và mã của trang trước khi gọi `hydrateRoot`, rồi đặt `performance.mark('conbase:hydrated')`.
  - Sau đó, khi trình duyệt rảnh, các nhóm nội dung còn lại được tải ngầm.
- **Kiểm tra lúc build**: mỗi trang được render với toàn bộ nội dung và với `core` + các nhóm của trang. Nếu hai bản khác nhau, build báo lỗi, tức là trang đang dùng chữ của một nhóm chưa khai báo.
  - Thêm trang mới: khai báo nhóm trong `pageSections` (nếu trang cần) và loader trong `src/pages/registry.ts`.
  - Thêm trường mới vào phần tóm tắt dùng cho menu: sửa `src/content/split.ts`.

### Cấu trúc thư mục

```
web/
  index.html               khuôn HTML (<!--head--> / <!--app--> được thay khi prerender)
  admin/index.html         entry riêng cho trang quản lý lead (không prerender, noindex)
  src/
    i18n/routes.ts         BẢNG ĐỊNH TUYẾN DUY NHẤT: mỗi trang có id + đường dẫn VI/EN
    i18n/context.tsx       LocaleProvider, useLocale()
    content/
      vi/*.ts, en/*.ts     TOÀN BỘ nội dung chữ (ui, pages, solutions, industries, articles, legal)
      shots.ts             danh mục 53 ảnh chụp sản phẩm
      types.ts             kiểu nội dung (FeatureStatus: live | partial | roadmap)
    seo/head.ts            title, description, canonical, hreflang, OG/Twitter, JSON-LD theo trang
    components/            Header, Footer, MobileCtaBar, Shot (khung + lightbox), CostAxes, CtaBand…
    pages/                 Home, Solutions, Industries, Insights/Article, Company (About/Platform/Privacy/404), LeadForm, Thanks
    lib/                   analytics (GA4/GTM/Pixel – chỉ khi cấu hình), attribution (UTM), api (gửi lead)
    admin/                 AdminApp (đăng nhập, danh sách, chi tiết, trạng thái, lịch sử liên hệ)
    entry-server.tsx       render(url) cho prerender
    main.tsx               hydrate phía client
  scripts/
    prerender.mjs          sinh HTML, 404.html, sitemap.xml, robots.txt
    serve.mjs              server tĩnh giống production (clean URL, 404, header bảo mật, gzip, proxy /api)
    capture-screenshots.cjs  chụp ảnh ERP thật bằng Playwright
    demo-data/seed-estimate-demo.mjs  tạo bộ dự toán demo qua API của ERP (chỉ dữ liệu demo)
  e2e/run-all.mjs          kiểm thử end-to-end + axe + hiệu năng
```

### Đa ngôn ngữ

- Mỗi trang là một bản ghi trong `i18n/routes.ts` với `paths.vi` và `paths.en`; nút chuyển ngôn ngữ dùng `alternatePath()` nên luôn tới **trang tương đương** (không về trang chủ).
- Nội dung không viết cứng trong component: mọi chuỗi nằm trong `content/vi` và `content/en`; `content/en/*.ts` được kiểu hóa bằng kiểu suy ra từ bản VI (`UiStrings`, `PagesContent`, `LegalContent`) nên TypeScript báo lỗi nếu thiếu khóa.
- `<html lang>`, title, description, canonical, `hreflang` (vi, en, x-default → VI) riêng cho từng ngôn ngữ.
- Ảnh chụp ERP là tiếng Việt (ERP chỉ có giao diện tiếng Việt); `alt` và chú thích ảnh được dịch.
- `/` hiển thị trang chủ tiếng Việt với canonical `/vi`.

### Trạng thái chức năng

`FeatureStatus` (`live` / `partial` / `roadmap`) được gán cho nhóm hoặc từng dòng chức năng trong `content/*/solutions.ts`
theo `CONBASE_FEATURE_INVENTORY.md`, và hiển thị bằng huy hiệu *Đã triển khai / Triển khai một phần / Lộ trình phát triển*.
Phần "Phạm vi & lưu ý" trên mỗi trang giải pháp ghi rõ giới hạn (ví dụ AI cần khóa API của khách hàng, không có OCR, không phát hành hóa đơn điện tử).

## 2. Lead API – `api/`

| Hạng mục | Lựa chọn |
|---|---|
| Nền tảng | ASP.NET Core 8 minimal API (cùng công nghệ với ERP), Dapper + Microsoft.Data.SqlClient |
| CSDL | SQL Server, schema `web`, migration SQL nhúng (`Migrations/*.sql`) chạy khi khởi động, **chỉ thêm** (không DROP/ghi đè dữ liệu), ghi lại trong `web.SchemaVersion` |
| Mã lead | `LD-<năm>-<6 số>` từ `SEQUENCE web.LeadCodeSeq` |
| Loại lead | `CONSULTATION`, `DEMO`, `QUOTE` (form Nhận báo giá trên trang Bảng giá). Migration `0003_pricing_quote.sql` thêm `Package` (STANDARD / PROFESSIONAL / ENTERPRISE / CORPORATE / UNSURE, bắt buộc với QUOTE), `LegalEntities`, `LeadSource` (`WEBSITE` / `PRICING_PAGE`) – chỉ thêm cột và nới ràng buộc loại. Migration `0004_callback_resource.sql` thêm `CALLBACK` (chỉ tên + điện thoại) và `RESOURCE` (tên, email, công ty + cột `Resource`), cho phép NULL các cột chỉ bắt buộc với form đầy đủ, thêm chỉ mục `IX_Lead_Type_CreatedAt` |
| Ưu tiên lead | Điểm 0–100 tính trong SQL (loại yêu cầu, gói, quy mô, số pháp nhân, số dự án): HIGH ≥ 50, MEDIUM ≥ 25, LOW; cờ “quá 24h” cho lead `NEW` tạo hơn 24 giờ. Lọc theo loại / gói / ưu tiên / quá hạn |
| Xuất CSV | `GET /api/admin/leads/export` – **chỉ ADMIN**, theo bộ lọc hiện tại, tối đa 5.000 dòng, UTF-8 BOM, vô hiệu hóa công thức (ô bắt đầu bằng `= + - @` được thêm `'`), ghi nhật ký người xuất + số dòng |
| Email | Ghi vào `web.EmailOutbox` trong cùng transaction với lead; `EmailOutboxWorker` (BackgroundService) gửi qua SMTP hoặc thư mục pickup, thử lại có backoff (30 s × n²), tối đa 5 lần |
| Xác thực quản trị | Cookie `cbw_admin` (HttpOnly, Secure, SameSite=Strict, Path=/api/admin, 8 giờ trượt), mật khẩu PBKDF2-SHA256 210.000 vòng, khóa 15 phút sau 5 lần sai |

### Endpoint

| Phương thức | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/health` | công khai | kiểm tra API + CSDL |
| POST | `/api/leads` | công khai, giới hạn 5 lần/10 phút/IP | tạo lead (tư vấn hoặc demo) |
| POST | `/api/admin/auth/login` | giới hạn 10 lần/15 phút/IP | đăng nhập |
| POST | `/api/admin/auth/logout` | đã đăng nhập | |
| GET | `/api/admin/auth/me` | đã đăng nhập | |
| GET | `/api/admin/users` | đã đăng nhập | người phụ trách |
| GET | `/api/admin/leads?status=&q=&page=&pageSize=` | đã đăng nhập | danh sách + đếm theo trạng thái |
| GET | `/api/admin/leads/{id}` | đã đăng nhập | chi tiết, lịch sử, trạng thái email |
| PATCH | `/api/admin/leads/{id}` | đã đăng nhập + header CSRF | đổi trạng thái / người phụ trách |
| POST | `/api/admin/leads/{id}/activities` | đã đăng nhập + header CSRF | ghi nhận cuộc gọi / email / cuộc họp / ghi chú |

Trạng thái lead: `NEW, CONTACTED, QUALIFIED, DEMO_SCHEDULED, PROPOSAL_SENT, NEGOTIATION, WON, LOST`
(Mới, Đã liên hệ, Đủ điều kiện, Đã hẹn demo, Đã gửi đề xuất, Đàm phán, Thành công, Thất bại). Mỗi thay đổi tạo một dòng `web.LeadActivity`.

### Dữ liệu lưu cho mỗi lead

Thông tin form (11 trường + ngày demo), loại yêu cầu, ngôn ngữ, trang gửi, landing page, referrer, UTM (source/medium/campaign/term/content),
phiên bản chính sách đã đồng ý + thời điểm đồng ý, **mã băm HMAC của IP** (không lưu IP gốc), user-agent, người phụ trách, thời điểm tạo/cập nhật.

## 3. Luồng gửi form

1. Người dùng mở form (có thể kèm `?module=COST` từ nút CTA của trang giải pháp → tự chọn phân hệ).
2. Kiểm tra phía client (bắt buộc, email, điện thoại 9–15 số, ≥1 phân hệ, đồng ý chính sách); lỗi được gắn `aria-invalid` + thông báo `role=alert`.
3. `POST /api/leads` với JSON: dữ liệu form + honeypot `website` + thời gian điền + UTM/landing page (sessionStorage, first-touch).
4. API: rate limit → chống spam (honeypot rỗng, thời gian ≥ 2 s) → kiểm tra lại toàn bộ (danh sách giá trị cho phép) → transaction: lead + hoạt động CREATED + 2 email trong outbox (khách hàng, đội kinh doanh nếu đã cấu hình).
5. Client lưu mã lead vào sessionStorage, chuyển tới trang cảm ơn (`/vi/cam-on`, `/en/thank-you`, noindex) và hiển thị mã.
6. Worker gửi email; trạng thái gửi xem được trong trang quản trị.

## 4. Analytics

`lib/analytics.ts` chỉ chèn script khi có `VITE_GTM_ID` / `VITE_GA4_ID` / `VITE_META_PIXEL_ID`. Không có ID → không tải gì.
Sự kiện: `page_view`, `view_solution`, `click_consultation`, `click_demo`, `click_phone`, `click_email`, `click_zalo`, `switch_language`, `submit_lead` (không gửi dữ liệu cá nhân trong sự kiện).

## 5. Những gì website **không** làm

- Không gọi, không ghi vào CSDL hay API của ConBase ERP. Ảnh chụp được tạo một lần bằng script trên môi trường demo cục bộ.
- Không có số điện thoại / email / Zalo / địa chỉ / mã tracking giả: mọi giá trị đến từ biến môi trường, thiếu thì ẩn.
- Không công bố khách hàng, logo khách hàng, số liệu kinh doanh hay chứng nhận pháp lý.

## Bổ sung 12/2026 – chuyển đổi & hiệu năng

- **Tách nội dung theo ngôn ngữ**: văn bản VI và EN là hai chunk riêng (`content/vi/index.ts`, `content/en/index.ts`) nạp động; `prerender.mjs` chèn `modulepreload` cho chunk của ngôn ngữ trang. Danh sách bài viết chỉ chứa meta (virtual module `virtual:article-meta-*`), thân bài nạp theo từng bài. JS mỗi trang ≈ 470 KB (trước 624 KB).
- **Hẹn giờ xuất bản**: bài có `published` sau `PUBLISH_DATE` (mặc định ngày build) không được build, không vào sitemap, không vào SQL seed – xem `docs/CONTENT_CALENDAR.md`.
- **Trang mới**: So sánh ConBase vs Excel (`/vi/so-sanh/conbase-va-excel`, có product tour bằng ảnh giao diện thật), Tài liệu miễn phí (`/vi/tai-lieu`, form → link PDF).
- **Thành phần mới**: `CallbackForm` (trong CtaBand mọi trang + cuối Bảng giá), `PackageQuiz` (chạy hoàn toàn trên trình duyệt, không gửi dữ liệu, không hiện giá), CTA theo ngữ cảnh cuối bài viết.
- **Tài sản sinh bằng script**: `npm run articles:og` (ảnh OG 1200×630 mỗi bài × ngôn ngữ, `public/images/og/`), `npm run resources:pdf` (checklist PDF, `public/resources/`). `articles:check` báo lỗi nếu thiếu ảnh OG.
- **CI**: `.github/workflows/ci.yml` – job `api` (dotnet test với SQL Server service), `web` (build + toàn bộ E2E Chromium với API thật), `browsers` (smoke Firefox + WebKit, `e2e/smoke-browsers.mjs`).

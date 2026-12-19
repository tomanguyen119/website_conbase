# ConBase website

Website giới thiệu **ConBase Construction ERP** – *Powered by xFlow AI* (www.conbase.vn), song ngữ Tiếng Việt / English,
kèm hệ thống tiếp nhận và quản lý yêu cầu tư vấn / đặt lịch demo.

> Quản trị toàn diện – Kiểm soát chi phí – Tối ưu hiệu quả · *Total Control. Cost Optimization. Operational Excellence.*

| Thư mục | Nội dung |
|---|---|
| `web/` | Website React + TypeScript + Tailwind, prerender HTML tĩnh (325 trang, 425 khi 50 bài hẹn giờ đã đăng, 21 phân hệ gồm Quản lý công việc, Tài sản & thiết bị, Chất lượng & An toàn, Mô hình BIM, Quy trình phê duyệt, Kế toán, Cổng chủ đầu tư & nhà cung cấp, Phát triển bền vững & Carbon, Quản lý thầu phụ, Hồ sơ & Bản vẽ, trang tổng quan AI Agent + 13 trang riêng cho từng agent (có trong menu Giải pháp), trang Bảo mật hệ thống và Kiến trúc công nghệ, 103 bài viết song ngữ có ảnh OG riêng, Bảng giá + công cụ gợi ý gói + form Nhận báo giá, trang So sánh ConBase vs Excel, Tài liệu miễn phí PDF, form “Gọi lại cho tôi”), trang quản trị lead `/admin`, kiểm thử E2E |
| `api/` | Lead API ASP.NET Core 8 + Dapper + SQL Server, kiểm thử tích hợp xUnit |
| `docs/` | Triển khai, cấu hình, bằng chứng kiểm thử |

## Tài liệu

- [CONBASE_FEATURE_INVENTORY.md](CONBASE_FEATURE_INVENTORY.md) – kiểm kê chức năng ConBase từ mã nguồn (cơ sở cho mọi nội dung website) + ảnh chụp tương ứng
- [WEBSITE_ARCHITECTURE.md](WEBSITE_ARCHITECTURE.md) – kiến trúc
- [WEBSITE_TEST_REPORT.md](WEBSITE_TEST_REPORT.md) – kết quả kiểm thử (46/46 API, 350/350 E2E, Lighthouse)
- [WEBSITE_SEO_REPORT.md](WEBSITE_SEO_REPORT.md) – SEO
- [WEBSITE_SECURITY_REPORT.md](WEBSITE_SECURITY_REPORT.md) – bảo mật & bảo vệ dữ liệu cá nhân
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) – hướng dẫn từng bước đưa lên www.conbase.vn (cấu hình mẫu và script trong `deploy/`)
- [docs/DEPLOYMENT_WINDOWS.md](docs/DEPLOYMENT_WINDOWS.md) – bản dành cho Windows Server + IIS (script trong `deploy/windows/`)
- [docs/CONFIGURATION.md](docs/CONFIGURATION.md) – cấu hình (liên hệ, analytics, email, quản trị)
- [docs/CONTENT_CALENDAR.md](docs/CONTENT_CALENDAR.md) – lịch nội dung & hẹn giờ xuất bản bài viết (`PUBLISH_DATE`)
- [docs/GOOGLE_BUSINESS_PROFILE_AND_BACKLINKS.md](docs/GOOGLE_BUSINESS_PROFILE_AND_BACKLINKS.md) – hướng dẫn Google Business Profile & backlink
- [docs/LEGAL_REVIEW_CHECKLIST.md](docs/LEGAL_REVIEW_CHECKLIST.md) – checklist rà soát pháp lý trước khi chạy production
- CI: `.github/workflows/ci.yml` – API tests trên SQL Server, build + E2E (Chromium), smoke Firefox / WebKit

## Bắt đầu nhanh

```bash
cd web && npm ci && npm run dev          # http://localhost:5175
cd api/src/ConbaseWeb.Api && dotnet run  # http://localhost:5090 (cần SQL Server, xem docs/DEPLOYMENT.md, Phụ lục B)
```

## Nguyên tắc nội dung

- Chỉ quảng bá chức năng có trong mã nguồn ConBase; chức năng một phần / lộ trình được gắn nhãn rõ.
- Mọi ảnh giao diện là ảnh chụp thật từ ConBase với dữ liệu demo hư cấu.
- Không có khách hàng, số liệu kinh doanh, chứng nhận, số điện thoại/email hay mã tracking giả.

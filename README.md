# ConBase website

Website giới thiệu **ConBase Construction ERP** – *Powered by xFlow AI* (www.conbase.vn), song ngữ Tiếng Việt / English,
kèm hệ thống tiếp nhận và quản lý yêu cầu tư vấn / đặt lịch demo.

> Quản trị toàn diện – Kiểm soát chi phí – Tối ưu hiệu quả · *Total Control. Cost Optimization. Operational Excellence.*

| Thư mục | Nội dung |
|---|---|
| `web/` | Website React + TypeScript + Tailwind, prerender HTML tĩnh (269 trang, 103 bài viết song ngữ, trang Bảng giá + form Nhận báo giá), trang quản trị lead `/admin`, kiểm thử E2E |
| `api/` | Lead API ASP.NET Core 8 + Dapper + SQL Server, kiểm thử tích hợp xUnit |
| `docs/` | Triển khai, cấu hình, bằng chứng kiểm thử |

## Tài liệu

- [CONBASE_FEATURE_INVENTORY.md](CONBASE_FEATURE_INVENTORY.md) – kiểm kê chức năng ConBase từ mã nguồn (cơ sở cho mọi nội dung website) + ảnh chụp tương ứng
- [WEBSITE_ARCHITECTURE.md](WEBSITE_ARCHITECTURE.md) – kiến trúc
- [WEBSITE_TEST_REPORT.md](WEBSITE_TEST_REPORT.md) – kết quả kiểm thử (35/35 API, 327/327 E2E, Lighthouse)
- [WEBSITE_SEO_REPORT.md](WEBSITE_SEO_REPORT.md) – SEO
- [WEBSITE_SECURITY_REPORT.md](WEBSITE_SECURITY_REPORT.md) – bảo mật & bảo vệ dữ liệu cá nhân
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) – triển khai
- [docs/CONFIGURATION.md](docs/CONFIGURATION.md) – cấu hình (liên hệ, analytics, email, quản trị)

## Bắt đầu nhanh

```bash
cd web && npm ci && npm run dev          # http://localhost:5175
cd api/src/ConbaseWeb.Api && dotnet run  # http://localhost:5090 (cần SQL Server, xem docs/DEPLOYMENT.md §6)
```

## Nguyên tắc nội dung

- Chỉ quảng bá chức năng có trong mã nguồn ConBase; chức năng một phần / lộ trình được gắn nhãn rõ.
- Mọi ảnh giao diện là ảnh chụp thật từ ConBase với dữ liệu demo hư cấu.
- Không có khách hàng, số liệu kinh doanh, chứng nhận, số điện thoại/email hay mã tracking giả.

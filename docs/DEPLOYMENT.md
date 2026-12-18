# Triển khai

> Chưa triển khai production: cần chủ sở hữu cấp quyền hosting/DNS. Tài liệu này mô tả các bước khi được phép.

## Yêu cầu

- Node.js ≥ 20 (chỉ để build website), .NET 8 SDK/Runtime (ASP.NET Core Hosting Bundle trên Windows), SQL Server 2019+.
- Reverse proxy có HTTPS: IIS (URL Rewrite + ARR) hoặc nginx.

## 1. Build website

```bash
cd web
npm ci
cp .env.example .env.production   # điền giá trị thật (xem docs/CONFIGURATION.md)
npm run build                     # tsc + vite build + SSR + prerender → web/dist
```

`web/dist` là thư mục tĩnh hoàn chỉnh: `<path>/index.html` cho mỗi trang, `404.html`, `en/404.html`, `admin/index.html`, `sitemap.xml`, `robots.txt`, `assets/` (tên file có hash), `images/`.

## 2. Build & chạy Lead API

```bash
cd api
dotnet publish src/ConbaseWeb.Api -c Release -o out
# Tạo CSDL trống riêng cho website, ví dụ ConbaseWebsite; migration tự chạy khi khởi động
ASPNETCORE_ENVIRONMENT=Production \
Database__ConnectionString="Server=...;Database=ConbaseWebsite;User Id=...;Password=...;Encrypt=true" \
Security__IpHashSalt="<random>" Admin__SeedEmail="<email>" Admin__SeedPassword="<mật khẩu mạnh>" \
Email__Mode=Smtp Email__From="<địa chỉ gửi>" Email__SmtpHost=... Email__SmtpUser=... Email__SmtpPassword=... \
Email__SalesRecipients__0="<email kinh doanh>" Email__AdminUrl="https://www.conbase.vn/admin" \
dotnet out/ConbaseWeb.Api.dll --urls http://127.0.0.1:5090
```

Chạy như Windows Service / IIS site (Hosting Bundle) hoặc systemd. API chỉ nghe trên 127.0.0.1; Internet đi qua reverse proxy.

## 3. Reverse proxy

### nginx (ví dụ)

Header bảo mật đặt trong một file riêng và `include` ở **mọi** khối có `add_header`. Lưu ý: nginx bỏ toàn bộ `add_header`
của cấp `server` khi một `location` có `add_header` của riêng nó. Nếu khai báo header một lần ở cấp `server` như bản cũ,
`/admin` và `/assets/` sẽ mất CSP, X-Frame-Options và HSTS.

```nginx
# /etc/nginx/snippets/conbase-security-headers.conf
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options DENY always;
add_header Referrer-Policy strict-origin-when-cross-origin always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://connect.facebook.net; img-src 'self' data: https://www.google-analytics.com https://www.facebook.com; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://www.facebook.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" always;
```

```nginx
server {
  listen 443 ssl http2;
  server_name www.conbase.vn;
  root /var/www/conbase/web/dist;
  server_tokens off;                 # không lộ phiên bản nginx
  client_max_body_size 64k;          # bằng giới hạn body của API
  absolute_redirect on;              # Location luôn kèm https://www.conbase.vn (mặc định của nginx; ghi rõ để không ai tắt)
  gzip on; gzip_types text/css application/javascript image/svg+xml application/xml text/plain;
  include snippets/conbase-security-headers.conf;

  location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; include snippets/conbase-security-headers.conf; }
  location /api/ {
    proxy_pass http://127.0.0.1:5090;
    proxy_set_header X-Forwarded-For $remote_addr;   # ghi đè, không nối thêm giá trị X-Forwarded-For do client tự gửi
    proxy_set_header X-Forwarded-Proto $scheme;
  }
  location /admin { add_header X-Robots-Tag "noindex, nofollow" always; include snippets/conbase-security-headers.conf; try_files /admin/index.html =404; }
  rewrite ^/(.+)/$ /$1 permanent;
  location / { try_files $uri $uri/index.html =404; }
  error_page 404 /404.html;
}
server { listen 80; server_name conbase.vn www.conbase.vn; return 301 https://www.conbase.vn$request_uri; }
server { listen 443 ssl; server_name conbase.vn; return 301 https://www.conbase.vn$request_uri; }
```

Kiểm tra sau khi triển khai: `curl -sI https://www.conbase.vn/admin | grep -i -E "content-security|x-frame|strict-transport"` phải in ra cả ba header.

### IIS

- Site trỏ tới `web\dist`; bật Static + Dynamic Compression.
- URL Rewrite: `^api/(.*)` → `http://127.0.0.1:5090/api/{R:1}` (ARR proxy); `^admin(/.*)?$` → `/admin/index.html`;
  với đường dẫn không phải file, rewrite tới `{R:0}/index.html`; 404 tùy chỉnh `/404.html`.
- Thêm các header bảo mật như nginx ở trên (HTTP Response Headers).

## 4. Kiểm tra sau triển khai

```bash
curl -I https://www.conbase.vn/vi            # 200 + header bảo mật
curl https://www.conbase.vn/api/health        # {"status":"ok"}
curl -I https://www.conbase.vn/api/admin/leads # 401
BASE=https://www.conbase.vn node web/e2e/run-all.mjs   # (bỏ bộ form nếu không muốn tạo lead thử trên production)
```

Sau đó gửi sitemap lên Google Search Console.

## 5. Cập nhật

- Website: build lại và thay thư mục `dist` (tên asset có hash nên không lo cache).
- API: dừng service, thay `out/`, khởi động – migration mới (nếu có) chỉ bổ sung, không xóa dữ liệu. Sao lưu CSDL trước khi cập nhật.
- Bảng giá: migration `0003_pricing_quote.sql` tự chạy khi API khởi động (thêm cột `Package`, `LegalEntities`, `LeadSource` vào `web.Lead`, nới ràng buộc `Type` thêm `QUOTE`); không cần thao tác tay.
- Gọi lại / tải tài liệu / ưu tiên lead: migration `0004_callback_resource.sql` tự chạy khi API khởi động (nới ràng buộc `Type` thêm `CALLBACK`, `RESOURCE`; cho phép NULL các cột chỉ bắt buộc với form đầy đủ; thêm cột `Resource` và chỉ mục `IX_Lead_Type_CreatedAt`). Chỉ bổ sung, không xóa dữ liệu.
- Ảnh OG bài viết và PDF tài liệu là tệp tĩnh đã commit trong `web/public/`; khi thêm/sửa bài chạy `npm run articles:og -- <key>`, khi sửa checklist chạy `npm run resources:pdf`.
- Hẹn giờ bài viết: build lại vào (hoặc sau) ngày `published` của bài – xem `docs/CONTENT_CALENDAR.md`.
- Bài viết: sau khi API đã khởi động (migration `0002_articles.sql` tạo bảng `web.Article`), nạp/cập nhật nội dung bằng
  `sqlcmd -S <server> -d <database> -i api/database/seed/articles.sql`. Script idempotent, chỉ ghi vào `web.Article`.

## 6. Môi trường phát triển

```bash
docker run -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD='<dev password>' -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
# tạo CSDL ConbaseWeb_Dev, rồi:
cd api/src/ConbaseWeb.Api && dotnet user-secrets set Database:ConnectionString "..." && dotnet run   # :5090, email → .mail-pickup
cd web && npm run dev                                                                                  # :5175, /api proxy → :5090
```

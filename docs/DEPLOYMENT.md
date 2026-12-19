# Hướng dẫn triển khai website lên www.conbase.vn (production)

> Hiện chưa triển khai production. Các bước dưới đây do người có quyền quản trị máy chủ, tên miền và email của
> công ty thực hiện. Website (và API nhận form) chạy **tách riêng** khỏi ứng dụng ConBase ERP. Không dùng chung
> cơ sở dữ liệu với ERP. Không sửa bản ghi DNS đang dùng cho ERP hoặc email.

Cấu hình và script trong thư mục `deploy/` đã được chạy thử ngày 19/12/2026 trên Ubuntu 24.04 với nginx 1.24 và
SQL Server 2022 (container):
- API chạy ở chế độ Production bằng login SQL quyền hạn chế: migration chạy, khóa đăng nhập quản trị được lưu lại.
- `publish.sh`: build, chuyển bản mới, nạp bài viết.
- nginx: redirect, 404 theo ngôn ngữ, header bảo mật, cache, proxy API. Bộ E2E chỉ đọc qua nginx: 385/385 kiểm tra đạt.
- Sao lưu (`backup-db.sh`) và khôi phục thử.

Chưa chạy thử được ở đây:
- Chứng chỉ Let's Encrypt thật (cần tên miền trỏ về máy chủ). Lúc thử dùng chứng chỉ tự ký.
- Các unit systemd: môi trường thử không có systemd.
- `update-api.sh`: script này cần systemd.

## Tổng quan

```
Internet ──443──► nginx ──► /srv/conbase/current/        (HTML tĩnh, build từ nhánh main)
                    └─────► 127.0.0.1:5090 /api/          (Lead API, ASP.NET Core 8, systemd)
                                   └──► 127.0.0.1:1433    (SQL Server 2022 Express, container, CSDL ConbaseWebsite)
Hằng ngày 06:05 (giờ VN): conbase-publish  → build lại, đăng bài đến ngày, nạp bài vào SQL
Hằng ngày 02:15:           conbase-backup   → sao lưu CSDL
```

| Thư mục / file trên máy chủ | Nội dung |
|---|---|
| `/srv/conbase/repo` | bản sao Git của repo (chỉ đọc, script tự cập nhật) |
| `/srv/conbase/releases/<thời điểm>-<commit>` | mỗi lần build là một thư mục; giữ 5 bản gần nhất |
| `/srv/conbase/current` | liên kết tới bản đang chạy (nginx đọc ở đây) |
| `/srv/conbase/api/current` | bản API đang chạy (`previous` = bản trước, để quay lại) |
| `/srv/conbase/shared/web.env.production` | cấu hình công khai của website (số điện thoại, mã GA…) |
| `/srv/conbase/sql/mssql` | dữ liệu SQL Server; `backup/` chứa file sao lưu |
| `/etc/conbase/api.env`, `publish.env`, `sql.env` | mật khẩu và cấu hình bí mật (chmod 600, không commit) |

## Bước 0. Chuẩn bị trước

- [ ] Quyền quản trị DNS của `conbase.vn` (tài khoản tại nhà đăng ký tên miền).
- [ ] Một máy chủ (VPS) **riêng cho website**. Tối thiểu Ubuntu 24.04 LTS, 2 vCPU, 4 GB RAM, 40 GB SSD, IP tĩnh.
  - SQL Server cần ít nhất 2 GB RAM.
  - Không nên cài chung lên máy chủ đang chạy ERP.
- [ ] Tài khoản SMTP thật để gửi email thông báo lead, ví dụ hộp thư `no-reply@conbase.vn` của hệ thống email công ty.
  - Một số nhà cung cấp VPS chặn cổng 25/587; hãy hỏi trước.
  - Cấu hình SPF/DKIM cho tên miền để email không rơi vào thư rác.
- [ ] Email thật của phòng kinh doanh (nhận thông báo lead) và email người quản trị website.
- [ ] Thông tin liên hệ thật (điện thoại, email, Zalo, địa chỉ) và mã GA4/GTM/Meta Pixel **của chính công ty**, nếu dùng.
  - Để trống nếu chưa có. Website sẽ không hiển thị mục đó và không nạp script.
- [ ] Hoàn tất `docs/LEGAL_REVIEW_CHECKLIST.md`, nhất là Chính sách bảo mật theo Nghị định 13/2023 và các bài viết về kế toán, thuế, an toàn lao động, ESG.
- [ ] Quyền đọc repo GitHub `tomanguyen119/website_conbase`. Máy chủ dùng một deploy key chỉ đọc (bước 5).

Các lệnh dưới đây chạy bằng một tài khoản có `sudo` trên máy chủ. Chỗ `<…>` là giá trị bạn tự điền.

## Bước 1. Bảo vệ máy chủ

```bash
sudo apt-get update && sudo apt-get -y upgrade
sudo apt-get install -y ufw unattended-upgrades
sudo ufw allow OpenSSH && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp
sudo ufw enable
sudo dpkg-reconfigure -plow unattended-upgrades      # tự cài bản vá bảo mật
sudo timedatectl set-timezone Asia/Ho_Chi_Minh
```

SSH chỉ nên cho đăng nhập bằng khóa:
1. Đặt khóa của mình vào `~/.ssh/authorized_keys`.
2. Trong `/etc/ssh/sshd_config`, đặt `PasswordAuthentication no` và `PermitRootLogin no`.
3. Chạy `sudo systemctl reload ssh`.

Giữ phiên SSH hiện tại cho đến khi đăng nhập thử bằng khóa thành công.

## Bước 2. Cài phần mềm

```bash
# nginx, certbot, git, docker
sudo apt-get install -y nginx certbot git curl gnupg docker.io

# .NET 8 SDK (dùng để build Lead API) – gói của Ubuntu
sudo apt-get install -y dotnet-sdk-8.0

# Node.js 22 LTS (dùng để build website)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# sqlcmd (mssql-tools18) từ kho của Microsoft; ghim để kho này KHÔNG thay gói .NET của Ubuntu
curl -fsSL https://packages.microsoft.com/keys/microsoft.asc | sudo gpg --dearmor -o /usr/share/keyrings/microsoft-prod.gpg
curl -fsSL https://packages.microsoft.com/config/ubuntu/24.04/prod.list | sudo tee /etc/apt/sources.list.d/mssql-release.list
printf 'Package: dotnet* aspnet* netstandard*\nPin: origin "packages.microsoft.com"\nPin-Priority: -10\n' | sudo tee /etc/apt/preferences.d/dotnet-ubuntu-only
sudo apt-get update && sudo ACCEPT_EULA=Y apt-get install -y mssql-tools18 unixodbc-dev

node -v; dotnet --version; nginx -v; /opt/mssql-tools18/bin/sqlcmd -? | head -1
```

## Bước 3. Tạo tài khoản dịch vụ và thư mục

```bash
sudo useradd --system --create-home --home-dir /var/lib/conbase --shell /bin/bash conbase
sudo mkdir -p /srv/conbase/{releases,api,shared,sql/mssql} /etc/conbase /var/www/letsencrypt
sudo chown -R conbase:conbase /srv/conbase/releases /srv/conbase/api /srv/conbase/shared
sudo chown conbase:conbase /srv/conbase
sudo chown -R 10001:10001 /srv/conbase/sql/mssql      # 10001 = người dùng mssql trong container
sudo chmod 755 /srv/conbase
```

## Bước 4. SQL Server (cơ sở dữ liệu riêng của website)

SQL Server 2022 bản **Express** miễn phí cho production; giới hạn 10 GB mỗi CSDL, đủ cho website. Container chỉ mở
cổng trên `127.0.0.1`, nên không truy cập được từ Internet.

```bash
# Mật khẩu sa: ≥ 8 ký tự, có chữ hoa, chữ thường, số, ký hiệu. Lưu vào trình quản lý mật khẩu của công ty.
sudo install -m 600 /dev/null /etc/conbase/sql.env
sudo nano /etc/conbase/sql.env
#   ACCEPT_EULA=Y
#   MSSQL_PID=Express
#   MSSQL_SA_PASSWORD=<mật khẩu sa>

sudo docker run -d --name conbase-sql --restart unless-stopped \
  --env-file /etc/conbase/sql.env -e MSSQL_MEMORY_LIMIT_MB=2048 \
  -p 127.0.0.1:1433:1433 -v /srv/conbase/sql/mssql:/var/opt/mssql \
  mcr.microsoft.com/mssql/server:2022-latest
sleep 30 && sudo docker exec conbase-sql mkdir -p /var/opt/mssql/backup
```

Tạo CSDL `ConbaseWebsite` và login `conbase_web` chỉ có quyền trên CSDL này. Lệnh sẽ hỏi mật khẩu `sa`:

```bash
/opt/mssql-tools18/bin/sqlcmd -C -S 127.0.0.1 -U sa -b -Q "
CREATE DATABASE ConbaseWebsite;
CREATE LOGIN conbase_web WITH PASSWORD = '<mật khẩu conbase_web>', CHECK_POLICY = ON;"
/opt/mssql-tools18/bin/sqlcmd -C -S 127.0.0.1 -U sa -d ConbaseWebsite -b -Q "
CREATE USER conbase_web FOR LOGIN conbase_web;
ALTER ROLE db_owner ADD MEMBER conbase_web;"
```

Login cần quyền `db_owner` trên chính CSDL này, vì API tự chạy migration (tạo bảng) khi khởi động. Login không có quyền
gì trên CSDL khác.

## Bước 5. Lấy mã nguồn

```bash
sudo -u conbase install -d -m 700 /var/lib/conbase/.ssh
sudo -u conbase ssh-keygen -t ed25519 -N "" -C "conbase-web-server" -f /var/lib/conbase/.ssh/id_ed25519
sudo -u conbase sh -c 'ssh-keyscan github.com >> ~/.ssh/known_hosts'
sudo cat /var/lib/conbase/.ssh/id_ed25519.pub
```

Thêm khóa công khai vừa in ra vào GitHub:
1. Vào repo `website_conbase`, chọn **Settings → Deploy keys → Add deploy key**.
2. **Không** tick *Allow write access*.

Sau đó clone repo:

```bash
sudo -u conbase git clone git@github.com:tomanguyen119/website_conbase.git /srv/conbase/repo
```

## Bước 6. Cấu hình

```bash
cd /srv/conbase/repo/deploy
sudo install -o conbase -g conbase -m 600 api.env.example     /etc/conbase/api.env
sudo install -o conbase -g conbase -m 600 publish.env.example /etc/conbase/publish.env
sudo install -o conbase -g conbase -m 644 web.env.production.example /srv/conbase/shared/web.env.production
sudo nano /etc/conbase/api.env                       # điền mọi <…>; Security__IpHashSalt: openssl rand -base64 32
sudo nano /etc/conbase/publish.env                   # SQLCMDPASSWORD = mật khẩu conbase_web
sudo nano /srv/conbase/shared/web.env.production     # chỉ thông tin thật; để trống nếu chưa có
```

- `web.env.production` là thông tin **công khai**, được đưa vào mã website. Không đặt mật khẩu hay khóa vào đây.
- `Security__IpHashSalt` dùng để băm IP người gửi form. Đặt một lần rồi **không đổi** về sau.

## Bước 7. Cài script, dịch vụ và chạy Lead API

```bash
cd /srv/conbase/repo/deploy
sudo install -m 755 publish.sh   /usr/local/bin/conbase-publish
sudo install -m 755 backup-db.sh /usr/local/bin/conbase-backup-db
sudo cp systemd/*.service systemd/*.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable conbase-api

sudo /srv/conbase/repo/deploy/update-api.sh          # build API, khởi động, kiểm tra /api/health
curl http://127.0.0.1:5090/api/health                # {"status":"ok"}
```

Lần khởi động đầu, API tự tạo bảng và tài khoản quản trị từ `Admin__SeedEmail` / `Admin__SeedPassword`. Sau đó:
1. Xóa hai dòng này khỏi `/etc/conbase/api.env`.
2. Chạy `sudo systemctl restart conbase-api`.

## Bước 8. Build website lần đầu

```bash
sudo systemctl start conbase-publish                 # khoảng 1–2 phút
journalctl -u conbase-publish -n 20 --no-pager       # dòng cuối: "published … N URLs in sitemap"
ls -l /srv/conbase/current
```

Script này cũng nạp bài viết vào SQL. Kiểm tra: `curl -s "http://127.0.0.1:5090/api/articles?locale=vi&pageSize=1"`.

## Bước 9. Trỏ tên miền (DNS)

Tại trang quản lý DNS của `conbase.vn`:

| Loại | Tên | Giá trị | Ghi chú |
|---|---|---|---|
| A | `@` (conbase.vn) | `<IP máy chủ>` | |
| A | `www` | `<IP máy chủ>` | hoặc CNAME `www` → `conbase.vn` |
| AAAA | `@`, `www` | `<IPv6 máy chủ>` | chỉ khi máy chủ có IPv6; nếu không có, xóa AAAA cũ đang trỏ nơi khác |

- **Không** sửa bản ghi MX, TXT (SPF, DKIM) hay bất kỳ tên miền con nào đang dùng cho ERP hoặc email.
- Nếu `conbase.vn` đang trỏ tới một website cũ, nên hạ TTL xuống 300 giây một ngày trước khi đổi.
- Kiểm tra: `dig +short conbase.vn www.conbase.vn` phải ra IP máy chủ. Thời gian cập nhật có thể vài phút đến vài giờ.

## Bước 10. Chứng chỉ HTTPS và nginx

Khi DNS đã trỏ đúng, tạo cấu hình tạm chỉ phục vụ xác minh Let's Encrypt:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
printf 'server { listen 80; server_name conbase.vn www.conbase.vn;\n  location /.well-known/acme-challenge/ { root /var/www/letsencrypt; }\n  location / { return 404; } }\n' \
  | sudo tee /etc/nginx/sites-available/acme-only.conf
sudo ln -sf /etc/nginx/sites-available/acme-only.conf /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx

sudo certbot certonly --webroot -w /var/www/letsencrypt -d conbase.vn -d www.conbase.vn \
  --email <email quản trị thật> --agree-tos --no-eff-email
```

Bật cấu hình chính thức:

```bash
cd /srv/conbase/repo/deploy/nginx
sudo cp conbase-security-headers.conf /etc/nginx/snippets/
sudo cp conbase.vn.conf /etc/nginx/sites-available/
sudo rm /etc/nginx/sites-enabled/acme-only.conf
sudo ln -sf /etc/nginx/sites-available/conbase.vn.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

- Nếu `nginx -t` báo `Address family not supported`, máy chủ không có IPv6. Xóa các dòng `listen [::]…` trong
  `/etc/nginx/sites-available/conbase.vn.conf` rồi chạy lại `nginx -t`.
- Nạp lại nginx sau mỗi lần gia hạn chứng chỉ. Certbot tự gia hạn bằng timer có sẵn.

```bash
printf '#!/bin/sh\nsystemctl reload nginx\n' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
sudo chmod 755 /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
sudo certbot renew --dry-run
```

## Bước 11. Kiểm tra sau triển khai

```bash
curl -sI http://conbase.vn/vi | grep -i location            # → https://www.conbase.vn/vi
curl -sI https://conbase.vn/vi | grep -i location           # → https://www.conbase.vn/vi
curl -sI https://www.conbase.vn/vi | head -1                # HTTP/2 200
curl -s  https://www.conbase.vn/api/health                  # {"status":"ok"}
curl -sI https://www.conbase.vn/api/admin/leads | head -1   # 401
curl -sI https://www.conbase.vn/admin | grep -ciE "content-security|x-frame|strict-transport"   # 3
curl -s  https://www.conbase.vn/en/khong-co | grep -o '<html lang="en"'                         # trang 404 tiếng Anh
```

Trên trình duyệt:
1. Mở `https://www.conbase.vn`, chuyển ngôn ngữ VI/EN, mở menu trên điện thoại.
2. Gửi **một** form thử, ghi rõ "TEST" trong nội dung, rồi kiểm tra email thông báo.
3. Đăng nhập `https://www.conbase.vn/admin` và xem lead vừa gửi.

Trang quản trị chưa có nút xóa lead, nên lead thử sẽ ở lại; nội dung "TEST" giúp nhận ra nó.

Kiểm tra tự động từ máy của lập trình viên (đã cài Node và Playwright). Chỉ chạy các bộ chỉ đọc, không tạo lead:

```bash
cd web && BASE=https://www.conbase.vn ONLY=pages,i18n,a11y,responsive,performance node e2e/run-all.mjs
```

## Bước 12. Bật lịch tự động (đăng bài, sao lưu)

```bash
sudo systemctl enable --now conbase-publish.timer conbase-backup.timer
systemctl list-timers 'conbase*'
sudo systemctl start conbase-backup && ls -l /srv/conbase/sql/mssql/backup
```

- `conbase-publish.timer` chạy 06:05 mỗi sáng (giờ Việt Nam):
  - build lại từ nhánh `main`;
  - bài có ngày đăng là hôm nay sẽ lên website và vào API, theo lịch trong `docs/CONTENT_CALENDAR.md` §6;
  - nếu build lỗi, website giữ nguyên bản cũ.
- `conbase-backup.timer` sao lưu CSDL lúc 02:15 và giữ 14 ngày.
  - **Bắt buộc sao chép thêm** thư mục `/srv/conbase/sql/mssql/backup` sang nơi khác (máy chủ khác, ổ lưu trữ của công ty hoặc dịch vụ lưu trữ đám mây).
  - Bản sao lưu nằm cùng máy chủ thì mất cùng máy chủ.

## Bước 13. Google Search Console

1. Thêm property dạng **Domain** `conbase.vn` và xác minh bằng bản ghi TXT trong DNS.
2. Gửi sitemap `https://www.conbase.vn/sitemap.xml`.
3. Dùng "Kiểm tra URL" cho trang chủ và vài trang giải pháp.
4. Khi bài hẹn giờ lên, sitemap tự cập nhật; Google sẽ đọc lại sitemap.

Xem thêm `docs/GOOGLE_BUSINESS_PROFILE_AND_BACKLINKS.md`.

## Vận hành hằng ngày

| Việc | Lệnh |
|---|---|
| Đưa thay đổi website lên ngay (sau khi push lên `main`) | `sudo systemctl start conbase-publish` |
| Xem log build | `journalctl -u conbase-publish -n 50 --no-pager` |
| Cập nhật Lead API (sao lưu → build → khởi động lại → tự quay lại nếu lỗi) | `sudo /srv/conbase/repo/deploy/update-api.sh` |
| Log API / nginx | `journalctl -u conbase-api -f` / `/var/log/nginx/error.log` |
| Quay lại bản website trước | xem mục bên dưới |
| Cập nhật cấu hình nginx, script, timer | `git pull` trong repo, rồi chạy lại lệnh `install`/`cp` của bước 7 và 10 |

**Quay lại bản website trước:**

```bash
ls -1t /srv/conbase/releases
sudo -u conbase ln -sfn /srv/conbase/releases/<bản cũ> /srv/conbase/current.new
sudo -u conbase mv -T /srv/conbase/current.new /srv/conbase/current
```

Lần chạy timer tiếp theo sẽ build lại từ `main`. Vì vậy hãy revert commit lỗi trên `main`, hoặc tạm tắt timer bằng
`sudo systemctl stop conbase-publish.timer`.

**Khôi phục CSDL thử, mỗi tháng một lần** (khôi phục sang CSDL tạm, không đụng CSDL đang chạy). Đã chạy thử lệnh này:

```bash
f=$(ls -t /srv/conbase/sql/mssql/backup/*.bak | head -1 | xargs basename)
/opt/mssql-tools18/bin/sqlcmd -C -S 127.0.0.1 -U sa -b -Q "
RESTORE DATABASE [ConbaseWebsite_RestoreTest] FROM DISK = N'/var/opt/mssql/backup/$f'
  WITH MOVE 'ConbaseWebsite' TO '/var/opt/mssql/data/ConbaseWebsite_RestoreTest.mdf',
       MOVE 'ConbaseWebsite_log' TO '/var/opt/mssql/data/ConbaseWebsite_RestoreTest_log.ldf', CHECKSUM;
SELECT COUNT(*) AS leads FROM ConbaseWebsite_RestoreTest.web.Lead;
DROP DATABASE ConbaseWebsite_RestoreTest;"
```

Khôi phục thật, khi CSDL hỏng:
1. `sudo systemctl stop conbase-api`.
2. Chạy lệnh `RESTORE DATABASE [ConbaseWebsite] … WITH REPLACE` bằng tài khoản `sa`.
3. `sudo systemctl start conbase-api`.

**Cập nhật SQL Server** (vài tháng một lần, sau khi sao lưu):
1. `sudo docker pull mcr.microsoft.com/mssql/server:2022-latest`.
2. `sudo docker rm -f conbase-sql`.
3. Chạy lại lệnh `docker run` ở bước 4. Dữ liệu nằm trong `/srv/conbase/sql/mssql` nên không mất.

**Phiên bản nền tảng cần lên kế hoạch:**
- **.NET 8** (Lead API) đã hết hỗ trợ từ ngày 10/11/2026. Nên nâng Lead API lên .NET 10 LTS. Đây là một thay đổi mã nguồn riêng, phải chạy lại toàn bộ kiểm thử, và chỉ liên quan website, không phải ERP.
- **Node.js 22** hết hỗ trợ tháng 4/2027. Khi đó chuyển sang Node 24 LTS và chạy lại build cùng kiểm thử.

## Phụ lục A. Windows Server + IIS (nếu công ty chỉ dùng Windows)

- Cài IIS kèm URL Rewrite, Application Request Routing (bật proxy), ASP.NET Core Hosting Bundle 8 và Node.js 22 (chỉ để build).
- **SQL Server:**
  - Tạo CSDL `ConbaseWebsite` và login `conbase_web` như bước 4, trên một instance riêng hoặc instance sẵn có.
  - **Không** dùng CSDL của ERP.
  - Cổng 1433 không mở ra Internet.
- **Website:** chạy `npm ci && npm run build` trong `web`. Đặt `PUBLISH_DATE` theo giờ Việt Nam nếu build trước 07:00. Site IIS trỏ tới `web\dist`; bật Static và Dynamic Compression.
- **Lead API:**
  - `dotnet publish api/src/ConbaseWeb.Api -c Release -o C:\conbase\api`.
  - Chạy như site IIS hoặc Windows Service, nghe `http://127.0.0.1:5090`.
  - Đặt biến môi trường như `deploy/api.env.example` cho app pool / service, với `ASPNETCORE_ENVIRONMENT=Production`.
- **URL Rewrite:**
  - `^api/(.*)` → `http://127.0.0.1:5090/api/{R:1}` (ARR proxy). Server variable `HTTP_X_FORWARDED_FOR` = `{REMOTE_ADDR}`, ghi đè giá trị client gửi.
  - `^admin(/.*)?$` → `/admin/index.html`.
  - Đường dẫn có dấu `/` cuối → 301 về bản không có `/`.
  - Đường dẫn không phải file → `{R:0}/index.html`.
  - 404 tùy chỉnh: `/404.html`, và `/en/404.html` cho `/en/*`.
- **Header:** thêm các header trong `deploy/nginx/conbase-security-headers.conf` (HTTP Response Headers), `X-Robots-Tag: noindex` cho `/admin`, và cache 1 năm cho `/assets/`.
- **Lịch:**
  - Task Scheduler chạy build lúc 06:05: `git pull`, build, chép `dist`, `npm run articles:sql`, `sqlcmd -i api\database\seed\articles.sql`.
  - Sao lưu lúc 02:15 bằng SQL Server Agent (bản Express không có Agent: dùng Task Scheduler gọi `sqlcmd … BACKUP DATABASE`).
- **HTTPS:** chứng chỉ từ nhà cung cấp hoặc win-acme (Let's Encrypt cho IIS).

## Phụ lục B. Môi trường phát triển

```bash
docker run -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD='<dev password>' -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
# tạo CSDL ConbaseWeb_Dev, rồi:
cd api/src/ConbaseWeb.Api && dotnet user-secrets set Database:ConnectionString "..." && dotnet run   # :5090, email → .mail-pickup
cd web && npm run dev                                                                                  # :5175, /api proxy → :5090
```

## Ghi chú về các migration

Migration chạy tự động khi API khởi động (`Database:RunMigrations=true`). Các migration chỉ bổ sung, không xóa dữ liệu.

| File | Nội dung |
|---|---|
| `0001_initial.sql` | bảng lead, tài khoản quản trị |
| `0002_articles.sql` | bảng `web.Article` |
| `0003_pricing_quote.sql` | yêu cầu báo giá |
| `0004_callback_resource.sql` | gọi lại, tải tài liệu |
| `0005_security.sql` | phiên quản trị, giới hạn email xác nhận |

Ảnh OG bài viết và PDF tài liệu là tệp tĩnh đã commit trong `web/public/`. Khi thêm hoặc sửa bài, chạy
`npm run articles:og -- <key>` trên máy phát triển rồi commit.

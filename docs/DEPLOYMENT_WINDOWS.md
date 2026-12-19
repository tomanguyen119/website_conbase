# Hướng dẫn triển khai www.conbase.vn trên Windows Server 2016 (IIS)

> Hiện chưa triển khai production. Người thực hiện phải có quyền quản trị máy chủ Windows, DNS và email của công ty.
> Website và API nhận form chạy **tách riêng** khỏi ConBase ERP:
> - site IIS riêng, app pool riêng;
> - cơ sở dữ liệu riêng (`ConbaseWebsite`), không dùng CSDL của ERP;
> - không sửa bản ghi DNS đang dùng cho ERP hoặc email.
>
> Bản dùng Linux + nginx: xem `docs/DEPLOYMENT.md`.

## ⚠️ Lưu ý quan trọng về Windows Server 2016

- **Windows Server 2016 hết hỗ trợ mở rộng ngày 12/01/2027.** Sau ngày đó Microsoft không phát hành bản vá bảo mật
  (trừ khi công ty mua gói Extended Security Updates, nếu Microsoft có bán cho bản này).
  - Một máy chủ web mở ra Internet mà không còn bản vá là rủi ro lớn.
  - Nên dùng **Windows Server 2022 hoặc 2025** (các bước dưới đây giữ nguyên), hoặc một VPS Linux theo `docs/DEPLOYMENT.md`.
  - Nếu buộc phải dùng 2016, hãy lên kế hoạch chuyển máy chủ trước 12/01/2027.
- IIS 10 trên Windows Server 2016 **không hỗ trợ TLS 1.3**, chỉ TLS 1.2. Như vậy vẫn an toàn nếu tắt TLS 1.0/1.1 (bước 10).
- **.NET 8** (Lead API) đã hết hỗ trợ ngày 10/11/2026. Nên nâng Lead API lên .NET 10 LTS:
  - đây là một thay đổi mã nguồn riêng, phải chạy lại toàn bộ kiểm thử;
  - trước khi nâng, kiểm tra danh sách hệ điều hành mà .NET 10 hỗ trợ: có thể không còn Windows Server 2016.
- **Node.js 22** (chỉ dùng để build website) hết hỗ trợ tháng 4/2027. Khi đó chuyển sang Node 24 LTS nếu bản này còn chạy được trên máy chủ.

## Cách nhanh: gói cài sẵn (khuyên dùng)

Không muốn build trên máy chủ thì dùng **gói cài sẵn** `conbase-iis-<ngày>-<commit>.zip`:
- website và API nhận form đã build sẵn;
- máy chủ **không** cần Node.js, .NET SDK hay Git.

Lấy gói ở một trong hai nơi:
- GitHub → tab **Actions** → workflow **IIS package** → **Run workflow** → mở lần chạy → tải artifact `conbase-iis-package`;
- tự build: `deploy/windows/build-package.sh`.

Cài đặt: làm theo file `DOC-TRUOC.txt` trong gói.
1. Cài 4 phần mềm: URL Rewrite, ARR, ASP.NET Core 8 Hosting Bundle, SQL Server Express. Khởi động lại máy.
2. Giải nén gói.
3. Chạy `cai-dat.ps1` bằng quyền Administrator. Script hỏi email và mật khẩu quản trị website rồi tự làm phần còn lại.
4. Trỏ DNS về máy chủ.
5. Bật HTTPS bằng win-acme.

Cập nhật: giải nén gói mới, chạy lại `cai-dat.ps1`.

SQL Server 2014 có sẵn (ví dụ của ERP) dùng được:
- chạy `cai-dat.ps1 -SqlInstance "."` (hoặc `".\<tên instance>"`);
- website tạo CSDL riêng `ConbaseWebsite`, không đụng CSDL của ERP;
- đã chạy thử với SQL Server 2014 SP3 Express: 451/451 kiểm tra đạt.

Tuy vậy, SQL Server 2014 đã hết hỗ trợ bảo mật từ 09/07/2024. Nên cài thêm SQL Server 2022 Express (miễn phí) làm instance riêng cho website.

Khác với cách build trên máy chủ (các bước bên dưới), bài viết hẹn giờ **không tự lên mỗi sáng**. Gói build ngày nào chỉ
có bài đã đến ngày đăng tính tới ngày đó; muốn bài mới lên thì cài gói mới hơn (ví dụ mỗi tuần một lần).

Các bước dưới đây là cách **build trên máy chủ**, có lịch đăng bài tự động mỗi sáng.

## Đã kiểm tra đến đâu

Các script trong `deploy/windows/` đã được chạy thử ngày 19/12/2026 trên **Windows Server 2022** (máy ảo GitHub
Actions), dùng IIS 10, URL Rewrite, ARR, ASP.NET Core 8 Hosting Bundle và SQL Server 2022 Express. Kết quả chi tiết ở mục
[Kết quả chạy thử](#kết-quả-chạy-thử) cuối tài liệu.

Chưa kiểm tra được:
- Chạy trực tiếp trên Windows Server 2016: không có máy 2016 để thử. IIS trên 2016 và 2022 đều là IIS 10 và dùng cùng
  các module, nhưng vẫn cần xem kỹ kết quả từng bước khi chạy thật.
- Chứng chỉ Let's Encrypt thật: cần tên miền trỏ về máy chủ. Lúc thử dùng chứng chỉ tự ký.
- Gửi email qua SMTP thật.

## Tổng quan

```
Internet ──443──► IIS site "conbase-web" ──► C:\conbase\releases\<bản build>\   (HTML tĩnh)
                        │  /api/*  (URL Rewrite + ARR)
                        └──────────► IIS site "conbase-api" chỉ nghe 127.0.0.1:5090  (Lead API, ASP.NET Core 8)
                                              └──► SQL Server 2022 Express .\SQLEXPRESS, CSDL ConbaseWebsite
                                                   (đăng nhập bằng tài khoản Windows của app pool, không có mật khẩu SQL)
Task Scheduler, 06:05 hằng ngày: "ConBase - publish website"  → build lại, đăng bài đến ngày, nạp bài vào SQL
Task Scheduler, 02:15 hằng ngày: "ConBase - backup database"  → sao lưu CSDL
```

| Thư mục / file | Nội dung |
|---|---|
| `C:\conbase\repo` | bản sao Git của repo (script tự cập nhật, không sửa tay) |
| `C:\conbase\releases\<thời điểm>-<commit>` | mỗi lần build là một thư mục; giữ 5 bản gần nhất |
| `C:\conbase\api\current` | Lead API đang chạy (`previous` = bản trước, để quay lại) |
| `C:\conbase\shared\web.env.production` | cấu hình công khai của website (số điện thoại, mã GA…) |
| `C:\conbase\secrets\` | `conbase.config.json`, `appsettings.Production.json`, deploy key. Chỉ Administrators và SYSTEM đọc được |
| `C:\conbase\backup\` | file sao lưu `.bak` |
| `C:\conbase\logs\` | log của các script (giữ 60 ngày) |

## Bước 0. Chuẩn bị trước

- [ ] Quyền quản trị DNS của `conbase.vn`.
- [ ] Máy chủ Windows Server (xem lưu ý về bản 2016 ở trên).
  - Tối thiểu 2 vCPU, 4 GB RAM (nên 8 GB), 60 GB SSD, IP tĩnh.
  - Nên là máy **riêng cho website**. Nếu buộc phải dùng chung máy với ERP, đọc mục [Dùng chung máy chủ với ERP](#dùng-chung-máy-chủ-với-erp) trước.
  - Đã cài đủ Windows Update.
- [ ] Tài khoản SMTP thật để gửi email thông báo lead (ví dụ `no-reply@conbase.vn`), có SPF/DKIM cho tên miền.
- [ ] Email thật của phòng kinh doanh (nhận thông báo lead) và email người quản trị website.
- [ ] Thông tin liên hệ thật và mã GA4/GTM/Meta Pixel **của chính công ty**, nếu dùng. Để trống nếu chưa có.
- [ ] Hoàn tất `docs/LEGAL_REVIEW_CHECKLIST.md`, nhất là Chính sách bảo mật theo Nghị định 13/2023.
- [ ] Quyền đọc repo GitHub `tomanguyen119/website_conbase`. Máy chủ dùng một deploy key chỉ đọc (bước 4).

Các lệnh chạy trong **Windows PowerShell mở bằng "Run as administrator"**. Chỗ `<…>` là giá trị bạn tự điền.

## Bước 1. Bảo vệ máy chủ

- Đổi cổng Remote Desktop hoặc chỉ cho phép RDP từ IP văn phòng / VPN. Không để RDP mở cho cả Internet.
- Tài khoản quản trị dùng mật khẩu mạnh, bật khóa tài khoản sau nhiều lần đăng nhập sai (Local Security Policy → Account Lockout Policy).
- Windows Firewall chỉ mở 80 và 443 từ Internet. `setup-iis.ps1` (bước 5) bật đúng hai rule này.
  - **Không** mở cổng 1433 (SQL Server) và 5090 (Lead API).
- Bật Windows Defender và Windows Update tự động tải bản vá.

## Bước 2. Cài phần mềm

Tải từ trang chính thức của từng nhà phát hành. **Thứ tự quan trọng:** cài IIS trước (bước 5 có thể tự cài; hoặc cài
sớm bằng lệnh dưới), sau đó mới cài Hosting Bundle.

```powershell
Install-WindowsFeature Web-Server,Web-Common-Http,Web-Static-Content,Web-Default-Doc,Web-Http-Errors,Web-Stat-Compression,Web-Filtering,Web-AppInit,Web-Mgmt-Console,Web-Scripting-Tools
```

| Phần mềm | Ghi chú |
|---|---|
| IIS URL Rewrite 2.1 (x64) | trang IIS của Microsoft |
| Application Request Routing 3.0 (x64) | trang IIS của Microsoft. Dùng để chuyển `/api/*` tới Lead API |
| ASP.NET Core 8 **Hosting Bundle** | trang tải .NET 8. Cài **sau** IIS. Nếu đã cài trước IIS, chạy lại bộ cài, chọn Repair |
| .NET 8 SDK (x64) | để build Lead API |
| Node.js 22 LTS (x64, bản .msi) | chỉ để build website |
| Git for Windows | để lấy mã nguồn. Giữ lựa chọn mặc định "Git from the command line and also from 3rd-party software" |
| SQL Server 2022 Express | chọn **Basic** hoặc **Custom** với tên instance `SQLEXPRESS`; xác thực Windows; thêm tài khoản quản trị đang dùng làm sysadmin |
| win-acme (x64, bản "pluggable") | lấy chứng chỉ Let's Encrypt, giải nén vào `C:\tools\win-acme` |

Sau khi cài xong, **khởi động lại máy chủ**. Task Scheduler và các cửa sổ PowerShell mới cần thấy PATH mới
(`node`, `npm`, `git`, `dotnet`).

Kiểm tra:

```powershell
node -v; npm -v; git --version; dotnet --list-sdks; dotnet --list-runtimes
Get-WebGlobalModule | Where-Object Name -in 'RewriteModule','ApplicationRequestRouting','AspNetCoreModuleV2' | Select-Object Name
Get-Service 'MSSQL$SQLEXPRESS'
```

Phải thấy đủ 3 module, `Microsoft.AspNetCore.App 8.x` trong danh sách runtime, và dịch vụ SQL ở trạng thái Running.

## Bước 3. Thư mục và cấu hình bí mật

```powershell
New-Item -ItemType Directory -Force C:\conbase\secrets, C:\conbase\shared | Out-Null
```

Mỗi app pool chạy bằng tài khoản ảo của chính nó và đăng nhập SQL bằng Windows. Vì vậy **không có mật khẩu SQL nào**
nằm trong file cấu hình.

## Bước 4. Lấy mã nguồn

Tạo deploy key chỉ đọc cho máy chủ:

```powershell
& 'C:\Program Files\Git\usr\bin\ssh-keygen.exe' -t ed25519 -N '""' -C 'conbase-web-server' -f C:\conbase\secrets\deploy_key
& 'C:\Program Files\Git\usr\bin\ssh-keyscan.exe' github.com | Out-File -Encoding ascii C:\conbase\secrets\known_hosts
Get-Content C:\conbase\secrets\deploy_key.pub
```

1. Trên GitHub: repo `website_conbase` → Settings → Deploy keys → Add deploy key.
2. Dán nội dung `deploy_key.pub`. **Không** tick "Allow write access".
3. Lấy mã nguồn:

```powershell
$env:GIT_SSH_COMMAND = 'ssh -i C:/conbase/secrets/deploy_key -o IdentitiesOnly=yes -o UserKnownHostsFile=C:/conbase/secrets/known_hosts'
git clone git@github.com:tomanguyen119/website_conbase.git C:\conbase\repo
```

## Bước 5. Cấu hình

```powershell
Copy-Item C:\conbase\repo\deploy\windows\conbase.config.example.json        C:\conbase\secrets\conbase.config.json
Copy-Item C:\conbase\repo\deploy\windows\appsettings.Production.example.json C:\conbase\secrets\appsettings.Production.json
Copy-Item C:\conbase\repo\deploy\web.env.production.example                  C:\conbase\shared\web.env.production
notepad C:\conbase\secrets\appsettings.Production.json
notepad C:\conbase\shared\web.env.production
```

**`conbase.config.json`** (cấu hình cho các script). Giá trị mặc định đã đúng cho máy chủ riêng:
- `SiteHost`: `www.conbase.vn`.
- `SqlConnection`: `.\SQLEXPRESS`, đăng nhập Windows.
- `BackupKeepDays`: 14.
- `OffsiteDir`: để trống hoặc đặt một thư mục mạng (ví dụ `\\nas\backup\conbase-web`) để mỗi bản sao lưu được chép thêm sang đó.
  Tài khoản máy chủ (`<TÊN-MÁY>$`) cần quyền ghi vào thư mục mạng đó.

**`appsettings.Production.json`** (cấu hình bí mật của Lead API):
- `Security:IpHashSalt`: một chuỗi ngẫu nhiên dài. Tạo bằng lệnh
  `$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)`. Đặt một lần, không đổi về sau.
- `Admin:SeedEmail`, `Admin:SeedPassword`: tài khoản quản trị đầu tiên (mật khẩu ≥ 12 ký tự). **Xóa hai dòng này sau lần chạy đầu** (bước 7).
- `Email`: thông tin SMTP thật và `SalesRecipients` là email thật của phòng kinh doanh.
  - Chưa có SMTP thì đặt `"Mode": "Disabled"`. Lead vẫn lưu vào CSDL và xem được ở trang quản trị.

**`web.env.production`**: chỉ điền thông tin **thật** và công khai. Mọi giá trị trong file này được đưa vào website, nên
**không** đặt mật khẩu hay khóa bí mật ở đây.

## Bước 6. Cài IIS site, app pool, CSDL và lịch chạy

```powershell
Set-ExecutionPolicy -Scope Process Bypass
C:\conbase\repo\deploy\windows\setup-iis.ps1
```

Script này chạy lại nhiều lần vẫn an toàn. Nó làm các việc sau:
1. Cài các thành phần IIS cần thiết và kiểm tra có đủ URL Rewrite, ARR, ASP.NET Core Module.
2. Tạo thư mục; phân quyền:
   - `secrets` chỉ Administrators và SYSTEM đọc được;
   - app pool API chỉ đọc `api`;
   - IIS chỉ đọc `releases`.
3. Tạo hai app pool `conbase-web` và `conbase-api` (No Managed Code). App pool API luôn chạy (AlwaysRunning, không tự tắt
   khi rảnh) để hàng đợi email hoạt động.
4. Tạo site `conbase-web` (cổng 80, tên miền `www.conbase.vn` và `conbase.vn`) và site `conbase-api` **chỉ nghe 127.0.0.1:5090**.
5. Bật proxy của ARR, cho phép biến `HTTP_X_FORWARDED_PROTO`, và mở firewall cho HTTP/HTTPS.
6. Tạo CSDL `ConbaseWebsite`. Cấp quyền `db_owner` **chỉ trên CSDL này** cho:
   - `IIS APPPOOL\conbase-api` (Lead API);
   - `NT AUTHORITY\SYSTEM` (dùng khi nạp bài viết và sao lưu).
7. Tạo 2 tác vụ trong Task Scheduler, chạy bằng SYSTEM:
   - "ConBase - publish website", 06:05;
   - "ConBase - backup database", 02:15.

Tùy chọn của script:
- SQL Server ở instance khác: `-SqlAdminConnection 'Server=<máy>\<instance>;Database=master;Integrated Security=True'`.
  Sửa luôn `SqlConnection` trong hai file cấu hình.
- Tài khoản dịch vụ SQL khác mặc định: `-SqlServiceAccount '<tài khoản>'`.
- Chưa muốn tạo lịch chạy: `-NoScheduledTasks`.

**Giờ của lịch chạy.** Task Scheduler dùng giờ của máy chủ.
- Nếu máy chủ đặt múi giờ `(UTC+07:00) Bangkok, Hanoi, Jakarta`, lịch chạy đúng 06:05 và 02:15 giờ Việt Nam.
- Nếu không, sửa giờ của tác vụ trong Task Scheduler. **Không** đổi múi giờ máy chủ nếu đang chạy ứng dụng khác (ERP có thể phụ thuộc vào nó).
- `publish.ps1` luôn tính ngày đăng bài theo giờ Việt Nam, bất kể múi giờ máy chủ.

## Bước 7. Chạy Lead API lần đầu

```powershell
C:\conbase\repo\deploy\windows\update-api.ps1 -SkipBackup
```

Script build Lead API vào `C:\conbase\api\current`, chép `appsettings.Production.json` vào, khởi động app pool rồi
kiểm tra `http://127.0.0.1:5090/api/health`. Lần đầu, API tự tạo bảng trong CSDL (migration) và tạo tài khoản quản trị.

```powershell
Invoke-RestMethod http://127.0.0.1:5090/api/health      # status = ok
```

Sau đó **xóa** hai dòng `SeedEmail` và `SeedPassword` khỏi `C:\conbase\secrets\appsettings.Production.json`, rồi chạy
lại `update-api.ps1` (lần này có sao lưu CSDL trước).

Nếu API không chạy:
- xem `C:\conbase\logs\update-api-<ngày>.log`;
- xem Event Viewer → Windows Logs → Application, nguồn `IIS AspNetCore Module V2`;
- nguyên nhân hay gặp: cài Hosting Bundle trước IIS (sửa bằng Repair), sai chuỗi kết nối SQL, chưa chạy `setup-iis.ps1`.

## Bước 8. Build website lần đầu

```powershell
C:\conbase\repo\deploy\windows\publish.ps1
```

Mất khoảng 1–3 phút. Script làm các việc:
1. cập nhật mã nguồn từ nhánh `main`;
2. build website với ngày đăng bài theo giờ Việt Nam;
3. chép bản build vào `C:\conbase\releases\<thời điểm>-<commit>` kèm `web.config`;
4. kiểm tra đủ file rồi chuyển site IIS sang bản mới (đổi `physicalPath`, không gián đoạn);
5. nạp bài viết vào CSDL;
6. xóa các bản build cũ, giữ 5 bản.

Nếu build lỗi, site giữ nguyên bản cũ. Log: `C:\conbase\logs\publish-<ngày>.log`.

`web.config` (trong `deploy/windows/`) đảm nhận các phần mà nginx làm ở bản Linux:
- chuyển `http://` và `conbase.vn` sang `https://www.conbase.vn`, bỏ dấu `/` cuối URL;
- chuyển `/api/*` tới Lead API;
- trang 404 tiếng Việt / tiếng Anh;
- header bảo mật (CSP, HSTS, X-Frame-Options…), bỏ `X-Powered-By`;
- header `Server` để trống: IIS 10 trên Windows Server 2016 không xóa hẳn được header này, chỉ xóa được giá trị;
- cache 1 năm cho `/assets`, 30 ngày cho `/images`, không cache HTML.

## Bước 9. Trỏ tên miền (DNS)

| Loại | Tên | Giá trị | Ghi chú |
|---|---|---|---|
| A | `@` (conbase.vn) | `<IP máy chủ>` | |
| A | `www` | `<IP máy chủ>` | hoặc CNAME `www` → `conbase.vn` |
| AAAA | `@`, `www` | `<IPv6 máy chủ>` | chỉ khi máy chủ có IPv6; nếu không, xóa AAAA cũ đang trỏ nơi khác |

- **Không** sửa bản ghi MX, TXT (SPF, DKIM) hay tên miền con đang dùng cho ERP hoặc email.
- Nếu `conbase.vn` đang trỏ tới website cũ, hạ TTL xuống 300 giây một ngày trước khi đổi.
- Kiểm tra: `Resolve-DnsName www.conbase.vn` và `Resolve-DnsName conbase.vn` phải ra IP máy chủ.

## Bước 10. Chứng chỉ HTTPS

Khi DNS đã trỏ về máy chủ:

```powershell
C:\tools\win-acme\wacs.exe
```

Trong menu của win-acme:
1. Chọn **N** (Create certificate, default settings).
2. Chọn site **conbase-web**, giữ cả hai tên `www.conbase.vn` và `conbase.vn`.
3. Nhập email quản trị thật để nhận cảnh báo hết hạn, đồng ý điều khoản.

win-acme tự thêm binding HTTPS (cổng 443, có SNI) cho cả hai tên và tạo tác vụ gia hạn tự động trong Task Scheduler.
`web.config` đã chừa đường dẫn `/.well-known/acme-challenge/` để việc xác minh và gia hạn không bị chuyển hướng.

**Tắt giao thức cũ.** Nếu máy chủ **chỉ** chạy website:
- tắt SSL 3.0, TLS 1.0, TLS 1.1 và các bộ mã yếu, ví dụ bằng IIS Crypto, mẫu "Best Practices";
- khởi động lại máy chủ.

Nếu máy chủ dùng chung với ERP hoặc phần mềm khác, cài đặt này ảnh hưởng **toàn bộ** máy chủ. Phải kiểm tra trước
rằng ERP, SQL Server, máy in, phần mềm kế toán… vẫn kết nối được bằng TLS 1.2.

## Bước 11. Kiểm tra sau triển khai

Từ một máy bất kỳ (PowerShell 5.1 trở lên có sẵn `curl.exe`):

```powershell
curl.exe -sI http://conbase.vn/vi | findstr /i location            # → https://www.conbase.vn/vi
curl.exe -sI https://conbase.vn/vi | findstr /i location           # → https://www.conbase.vn/vi
curl.exe -sI https://www.conbase.vn/vi | findstr /i "HTTP/"        # 200
curl.exe -s  https://www.conbase.vn/api/health                     # {"status":"ok"}
curl.exe -sI https://www.conbase.vn/api/admin/leads | findstr /i "HTTP/"   # 401
curl.exe -sI https://www.conbase.vn/admin | findstr /i "content-security x-frame strict-transport x-robots"
curl.exe -s  https://www.conbase.vn/en/khong-co | findstr /c:"<html lang=\"en\""   # trang 404 tiếng Anh
```

Trên trình duyệt:
1. Mở `https://www.conbase.vn`, chuyển ngôn ngữ VI/EN, mở menu trên điện thoại.
2. Gửi **một** form thử, ghi rõ "TEST" trong nội dung, rồi kiểm tra email thông báo.
3. Đăng nhập `https://www.conbase.vn/admin` và xem lead vừa gửi.

Trang quản trị chưa có nút xóa lead, nên lead thử sẽ ở lại; chữ "TEST" giúp nhận ra nó.

Kiểm tra tự động từ máy của lập trình viên (đã cài Node và Playwright). Chỉ chạy các bộ chỉ đọc, không tạo lead:

```bash
cd web && BASE=https://www.conbase.vn ONLY=pages,i18n,a11y,responsive,performance node e2e/run-all.mjs
```

## Bước 12. Lịch tự động và sao lưu

`setup-iis.ps1` đã tạo hai tác vụ. Chạy thử ngay:

```powershell
Start-ScheduledTask -TaskName 'ConBase - backup database'
Start-Sleep 30
Get-ScheduledTaskInfo -TaskName 'ConBase - backup database' | Select-Object LastRunTime, LastTaskResult   # 0 = thành công
Get-ChildItem C:\conbase\backup
```

- **"ConBase - publish website"** (06:05):
  - build lại từ `main`;
  - bài có ngày đăng là hôm nay lên website và vào API, theo lịch trong `docs/CONTENT_CALENDAR.md` §6;
  - nếu build lỗi, website giữ nguyên bản cũ.
- **"ConBase - backup database"** (02:15): sao lưu CSDL vào `C:\conbase\backup`, giữ 14 ngày.
  - **Bắt buộc** có bản sao ở nơi khác: đặt `OffsiteDir`, hoặc dùng phần mềm sao lưu của công ty chép thư mục này đi.
  - Bản sao lưu nằm cùng máy chủ thì mất cùng máy chủ.

Lần chạy đầu tiên của tác vụ publish (bằng tài khoản SYSTEM) nên xem log để chắc chắn SYSTEM tìm thấy `node`, `git`:

```powershell
Start-ScheduledTask -TaskName 'ConBase - publish website'
# đợi 2–3 phút
Get-ScheduledTaskInfo -TaskName 'ConBase - publish website' | Select-Object LastRunTime, LastTaskResult
Get-Content C:\conbase\logs\publish-*.log -Tail 20
```

## Bước 13. Google Search Console

1. Thêm property dạng **Domain** `conbase.vn`, xác minh bằng bản ghi TXT trong DNS.
2. Gửi sitemap `https://www.conbase.vn/sitemap.xml`.
3. Dùng "Kiểm tra URL" cho trang chủ và vài trang giải pháp.

Xem thêm `docs/GOOGLE_BUSINESS_PROFILE_AND_BACKLINKS.md`.

## Vận hành hằng ngày

| Việc | Lệnh (PowerShell quản trị) |
|---|---|
| Đưa thay đổi website lên ngay (sau khi push lên `main`) | `Start-ScheduledTask -TaskName 'ConBase - publish website'` |
| Xem log build | `Get-Content C:\conbase\logs\publish-*.log -Tail 50` |
| Cập nhật Lead API (sao lưu → build → khởi động lại → tự quay lại nếu lỗi) | `C:\conbase\repo\deploy\windows\update-api.ps1` |
| Log Lead API | Event Viewer → Application, nguồn `IIS AspNetCore Module V2`; log script ở `C:\conbase\logs` |
| Log IIS | `C:\inetpub\logs\LogFiles\W3SVC<id>` |
| Cập nhật cấu hình IIS sau khi `deploy/windows` thay đổi | `git -C C:\conbase\repo pull`, rồi chạy lại `setup-iis.ps1` |

**Quay lại bản website trước:**

```powershell
Import-Module WebAdministration
Get-ChildItem C:\conbase\releases | Sort-Object Name -Descending | Select-Object Name
Set-ItemProperty IIS:\Sites\conbase-web -Name physicalPath -Value C:\conbase\releases\<bản cũ>
```

Lần chạy tác vụ publish tiếp theo sẽ build lại từ `main`. Vì vậy hãy revert commit lỗi trên `main`, hoặc tạm tắt tác vụ:
`Disable-ScheduledTask -TaskName 'ConBase - publish website'`.

**Quay lại bản Lead API trước** (nếu `update-api.ps1` chưa tự quay lại):

```powershell
Stop-WebAppPool conbase-api
Rename-Item C:\conbase\api\current current-bad
Rename-Item C:\conbase\api\previous current
Start-WebAppPool conbase-api
```

**Khôi phục CSDL thử, mỗi tháng một lần.** Khôi phục sang CSDL tạm, không đụng CSDL đang chạy. Chạy trong SQL Server
Management Studio bằng tài khoản quản trị:

```sql
RESTORE DATABASE [ConbaseWebsite_RestoreTest] FROM DISK = N'C:\conbase\backup\<file>.bak'
  WITH MOVE 'ConbaseWebsite'     TO N'C:\conbase\backup\ConbaseWebsite_RestoreTest.mdf',
       MOVE 'ConbaseWebsite_log' TO N'C:\conbase\backup\ConbaseWebsite_RestoreTest_log.ldf', CHECKSUM;
SELECT COUNT(*) AS leads FROM ConbaseWebsite_RestoreTest.web.Lead;
DROP DATABASE ConbaseWebsite_RestoreTest;
```

Khôi phục thật, khi CSDL hỏng:
1. `Stop-WebAppPool conbase-api`.
2. `RESTORE DATABASE [ConbaseWebsite] FROM DISK = N'…' WITH REPLACE`.
3. `Start-WebAppPool conbase-api`.

**Cập nhật phần mềm** (sau khi sao lưu):
- Windows Update hằng tháng.
- Bản vá .NET 8 Hosting Bundle: cài bản mới rồi chạy `iisreset`.
- Bản vá SQL Server (Cumulative Update).

## Dùng chung máy chủ với ERP

Nên tránh. Nếu buộc phải dùng chung:
- Website chạy ở **site IIS và app pool riêng**; script chỉ tạo và sửa `conbase-web`, `conbase-api`, không đụng site khác.
- Binding:
  - site `conbase-web` chỉ nhận tên miền `www.conbase.vn` và `conbase.vn`;
  - binding HTTPS dùng SNI, nên không tranh chấp với chứng chỉ của ERP;
  - nếu ERP đang có binding không tên miền ở cổng 80/443 ("All Unassigned"), binding đó vẫn nhận các tên miền khác như cũ.
- Lead API chỉ nghe `127.0.0.1:5090`. Kiểm tra cổng 5090 chưa bị chương trình khác dùng: `netstat -ano | findstr :5090`.
- Cơ sở dữ liệu:
  - CSDL `ConbaseWebsite` riêng; login của website chỉ có quyền trên CSDL này;
  - nếu ERP dùng instance SQL khác, có thể dùng instance đó, nhưng **không** đặt bảng của website vào CSDL ERP.
- Thay đổi ảnh hưởng toàn máy chủ, cần thống nhất với người quản lý ERP trước:
  - cài thêm module IIS (URL Rewrite, ARR, Hosting Bundle);
  - bật proxy của ARR (chỉ dùng bởi rule trong `web.config` của website);
  - tắt TLS cũ;
  - khởi động lại máy chủ.
- **Không** đổi múi giờ máy chủ; nếu cần, sửa giờ của tác vụ trong Task Scheduler.
- Build website dùng CPU khoảng 1–3 phút mỗi sáng (06:05). Nếu ERP bận vào giờ đó, đổi giờ tác vụ.

## Kết quả chạy thử

Ngày 19/12/2026, trên Windows Server 2022 (máy ảo GitHub Actions, Windows PowerShell 5.1), theo đúng thứ tự các bước trong tài liệu này.
Cấu hình lúc thử: tên miền `localhost`, chứng chỉ tự ký.

| Hạng mục | Kết quả |
|---|---|
| `setup-iis.ps1` | tạo 2 app pool, 2 site (API chỉ nghe 127.0.0.1:5090), phân quyền thư mục, bật ARR, tạo CSDL và quyền `db_owner` chỉ trên CSDL website, 2 tác vụ lịch |
| `update-api.ps1` | sao lưu, build, khởi động, `/api/health` trả về ok; migration và tài khoản quản trị được tạo bằng tài khoản app pool (không mật khẩu SQL) |
| `publish.ps1` chạy tay | khoảng 1,5 phút; chuyển site sang bản mới; 206 bài vào SQL; sitemap 320 URL |
| `publish.ps1` qua Task Scheduler (tài khoản SYSTEM) | thành công (`LastTaskResult` = 0), cùng kết quả |
| Redirect | `http://` → `https://`; bỏ `/` cuối URL; `/%2F%2Fevil.example/` vẫn ở lại trang của mình |
| 404 | `/vi/…` và `/en/…` trả mã 404 với trang lỗi đúng ngôn ngữ; `/web.config` trả 404 |
| API qua IIS | `/api/health` 200; `/api/admin/leads` 401; lỗi 400 của API trả về nguyên JSON |
| Header | CSP, X-Frame-Options, HSTS, nosniff, Cache-Control có trên `/`, `/vi`, `/admin`; `X-Robots-Tag` trên `/admin`; `/assets` cache 1 năm; nén gzip |
| Bộ E2E đầy đủ qua IIS + HTTPS (gồm gửi form, đăng nhập quản trị, bảo mật) | 451/451 kiểm tra đạt |
| `backup-db.ps1` qua Task Scheduler + khôi phục thử sang CSDL tạm | sao lưu thành công; khôi phục được 206 bài viết |

Lỗi tìm thấy khi thử và đã sửa trong `web.config`: trang 404 ban đầu trả mã 200 (lỗi "soft 404", có hại cho SEO). Nguyên
nhân là chế độ `ExecuteURL` của IIS; đã chuyển sang chế độ `File`.

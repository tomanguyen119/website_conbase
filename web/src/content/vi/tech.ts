// Trang “Bảo mật hệ thống” và “Kiến trúc công nghệ”.
// Nguồn: tài liệu ERP ConBase docs/01-architecture, 05-security-rbac, 12-security, 13-deployment-guide, 14-backup-recovery,
// 15-incident-response, 16-security-final-report, 20-work-management và mã nguồn (đếm ngày 18/12/2026).
// Không nêu khách hàng, không nêu chứng nhận chưa có, không công bố cấu hình / bí mật / địa chỉ hạ tầng.

export type LayerIcon = 'identity' | 'access' | 'data' | 'app' | 'monitor' | 'ai' | 'workflow' | 'ops';
export interface SecurityLayer { icon: LayerIcon; title: string; summary: string; items: string[] }
export interface Stat { value: string; label: string }
export interface Faq { q: string; a: string }

export interface SecurityContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  principlesTitle: string; principles: { title: string; text: string }[];
  layersEyebrow: string; layersTitle: string; layersLead: string; layers: SecurityLayer[];
  verifyTitle: string; verifyLead: string; verifyStats: Stat[]; verifyItems: string[]; verifyNote: string;
  openTitle: string; open: string[];
  sharedTitle: string; sharedLead: string; shared: string[];
  architectureLink: string; privacyLink: string;
  faqTitle: string; faq: Faq[];
}

export type SliceTone = 'client' | 'edge' | 'api' | 'app' | 'infra' | 'data';
export interface Slice { id: string; tone: SliceTone; label: string; title: string; summary: string; tech: string[]; points: string[] }

export interface ArchitectureContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  stackEyebrow: string; stackTitle: string; stackLead: string; stackAria: string;
  slices: Slice[];
  crossTitle: string; cross: { title: string; text: string }[];
  outsideTitle: string; outside: { title: string; tech: string[]; text: string }[];
  detailTitle: string;
  flowTitle: string; flowLead: string; flow: string[];
  principlesTitle: string; principles: { title: string; text: string }[];
  numbersTitle: string; numbersNote: string; numbers: Stat[];
  notesTitle: string; notes: string[];
  securityLink: string;
  faqTitle: string; faq: Faq[];
}

export const security: SecurityContent = {
  metaTitle: 'Bảo mật hệ thống ConBase – MFA, passkey, phân quyền, mã hóa, nhật ký | ConBase',
  metaDescription: 'Cách ConBase bảo vệ dữ liệu doanh nghiệp xây dựng: MFA, passkey, phân quyền theo phạm vi dự án, cách ly doanh nghiệp, mã hóa bí mật, tài khoản CSDL quyền tối thiểu, nhật ký kiểm toán, giám sát bất thường và giới hạn cho AI.',
  eyebrow: 'Bảo mật hệ thống',
  title: 'Bảo mật nhiều lớp, kiểm tra ở máy chủ, có dấu vết cho mọi thao tác quan trọng.',
  lead: 'Dữ liệu dự án, giá vốn, hợp đồng và dòng tiền là tài sản nhạy cảm nhất của doanh nghiệp xây dựng. ConBase bảo vệ chúng bằng nhiều lớp độc lập – từ đăng nhập, phân quyền, cơ sở dữ liệu đến giám sát – để một lớp bị vượt qua không có nghĩa là lộ toàn bộ dữ liệu.',

  principlesTitle: 'Bốn nguyên tắc thiết kế',
  principles: [
    { title: 'Máy chủ quyết định', text: 'Quyền và phạm vi dữ liệu luôn được kiểm tra ở máy chủ cho mọi API; ẩn nút trên giao diện chỉ để dễ dùng, không phải để bảo vệ.' },
    { title: 'Quyền tối thiểu', text: 'Người dùng chỉ thấy dự án được giao; ứng dụng kết nối CSDL bằng tài khoản không có quyền sửa cấu trúc hay xóa nhật ký.' },
    { title: 'Không tin dữ liệu bên ngoài', text: 'Tệp tải lên, webhook, tài liệu đưa cho AI và tham số từ trình duyệt đều được kiểm tra trước khi dùng.' },
    { title: 'Có dấu vết', text: 'Thao tác quan trọng ghi nhật ký trước / sau; nhật ký đăng nhập và sự kiện bảo mật không thể sửa hay xóa bằng tài khoản ứng dụng.' },
  ],

  layersEyebrow: 'Các lớp bảo vệ',
  layersTitle: 'Tám lớp bảo vệ trong ConBase',
  layersLead: 'Mỗi lớp được kiểm thử tự động riêng. Các chức năng dưới đây đã có trong hệ thống hiện tại.',
  layers: [
    { icon: 'identity', title: 'Danh tính & đăng nhập', summary: 'Xác thực mạnh, phiên ngắn, phát hiện đánh cắp phiên.', items: [
      'Mật khẩu băm PBKDF2-SHA256 với 210.000 vòng lặp; mặc định khóa tạm 15 phút sau 5 lần sai',
      'Xác thực đa yếu tố: ứng dụng TOTP, OTP qua e-mail, mã khôi phục; khóa TOTP được mã hóa AES-GCM',
      'Passkey (WebAuthn) và đăng nhập bằng mã QR có đối chiếu số trên hai thiết bị',
      'Mã truy cập sống 15 phút và chỉ nằm trong bộ nhớ trình duyệt; mã làm mới nằm trong cookie HttpOnly, SameSite=Strict, xoay vòng mỗi lần dùng – dùng lại mã cũ sẽ thu hồi cả chuỗi phiên',
      'Đổi mật khẩu, khóa tài khoản hay thu hồi phiên có hiệu lực ngay ở yêu cầu kế tiếp (security stamp)',
      'Mỗi doanh nghiệp đăng nhập trên đường dẫn riêng; màn hình đăng nhập không hỏi và không đoán mã doanh nghiệp',
      'Chính sách bảo mật theo doanh nghiệp; xác thực lại (step-up) trước thao tác nhạy cảm và khi xuất dữ liệu nếu doanh nghiệp bật',
    ] },
    { icon: 'access', title: 'Phân quyền & cách ly dữ liệu', summary: 'Đúng người, đúng doanh nghiệp, đúng dự án.', items: [
      'Vai trò và 163 quyền chi tiết, cộng phạm vi dữ liệu theo công ty / chi nhánh / dự án',
      'Doanh nghiệp (tenant) chỉ lấy từ mã truy cập đã ký – không bao giờ lấy từ tham số trình duyệt gửi lên',
      'Kho dữ liệu dùng chung nhưng mọi truy vấn lọc theo doanh nghiệp và phạm vi ngay trong câu SQL',
      'Người ngoài phạm vi nhận “không tìm thấy” (404) thay vì “không có quyền” – không lộ cả sự tồn tại của bản ghi',
      'Cổng nhà cung cấp, thầu phụ và chủ đầu tư cách ly riêng: mỗi đối tác chỉ thấy dữ liệu của mình, chủ đầu tư không bao giờ thấy giá vốn hay lợi nhuận',
      'Mọi controller yêu cầu đăng nhập; danh sách điểm truy cập công khai được rà soát và kiểm thử tự động',
    ] },
    { icon: 'workflow', title: 'Kiểm soát nghiệp vụ', summary: 'Quy tắc “bốn mắt” và chống ghi đè ngay trong nghiệp vụ.', items: [
      'Người đề xuất không tự duyệt: áp dụng cho tiến độ, dự toán, BOQ, giá sàn, quyết định dự thầu, thanh toán và công việc cần duyệt',
      'Phê duyệt nhiều cấp với ngưỡng giá trị, SLA, leo thang và ủy quyền',
      'Khóa lạc quan: hai người sửa cùng lúc thì người lưu sau được báo xung đột, không âm thầm ghi đè',
      'Ràng buộc trong CSDL chặn ghi trùng: một nghiệm thu chỉ thanh toán một lần, khối lượng nghiệm thu không vượt hợp đồng',
    ] },
    { icon: 'data', title: 'Bảo vệ dữ liệu & cơ sở dữ liệu', summary: 'Tài khoản tối thiểu, bí mật mã hóa, nhật ký chỉ ghi thêm.', items: [
      'Tách tài khoản: tài khoản migration chỉ dùng khi nâng cấp; ứng dụng chạy bằng tài khoản không có quyền DDL, GRANT hay tạo người dùng',
      'Nhật ký kiểm toán, nhật ký đăng nhập và sự kiện bảo mật bị từ chối UPDATE / DELETE ở cấp CSDL',
      'Báo cáo tự thiết kế chạy dưới quyền đọc riêng, không đọc được bảng người dùng',
      'Toàn bộ truy vấn dùng tham số; tên cột sắp xếp lấy từ danh sách cho phép',
      'Bí mật tích hợp (khóa API, khóa webhook, khóa TOTP) mã hóa AES-GCM với vòng khóa có thể xoay; khóa ký JWT xoay được không làm rơi phiên',
      'Kịch bản sao lưu có CHECKSUM, kiểm tra RESTORE VERIFYONLY, diễn tập khôi phục vào CSDL tạm và DBCC CHECKDB; kho tệp sao lưu kèm SHA-256',
    ] },
    { icon: 'app', title: 'Ứng dụng, API & tệp', summary: 'Chặn các lỗi phổ biến của ứng dụng web.', items: [
      'Content-Security-Policy chặt, HSTS, Permissions-Policy, COOP/CORP, nosniff; API trả Cache-Control: no-store – kể cả khi lỗi',
      'Giới hạn tần suất cho đăng nhập, làm mới phiên và API',
      'Tệp tải lên kiểm tra phần mở rộng và chữ ký nhị phân (magic bytes), lưu bằng khóa do máy chủ sinh, luôn tải về dạng tệp đính kèm',
      'Chặn gọi ra mạng nội bộ (SSRF), kiểm tra cả sau khi phân giải tên miền',
      'Webhook giao dịch ngân hàng xác thực chữ ký HMAC-SHA256; một giao dịch chỉ ghi một lần dù webhook gửi lại',
      'Cảnh báo khi khởi động nếu khóa bí mật, chuỗi kết nối hoặc mật khẩu quản trị còn là giá trị mẫu – chỉ nêu tên khóa, không ghi giá trị',
    ] },
    { icon: 'monitor', title: 'Giám sát & ứng phó sự cố', summary: 'Phát hiện bất thường, cảnh báo, quy trình xử lý.', items: [
      'Quy tắc phát hiện: dò mật khẩu hàng loạt, tấn công dò từ một IP, đăng nhập thành công sau nhiều lần sai, đăng nhập bất thường, xuất dữ liệu hàng loạt, thay đổi đặc quyền',
      'Bảng giám sát bảo mật cho quản trị viên; người dùng xem và thu hồi phiên, thiết bị của mình',
      'Quy trình ứng phó sự cố có tài liệu: khoanh vùng, thu hồi phiên, xoay khóa, khôi phục',
    ] },
    { icon: 'ai', title: 'Giới hạn cho AI', summary: 'AI chỉ đề xuất, con người quyết định.', items: [
      'AI không truy cập trực tiếp cơ sở dữ liệu; chỉ gọi các công cụ trong danh sách cho phép, đi qua cùng lớp phân quyền như người dùng',
      'Không có công cụ AI nào phê duyệt, thanh toán hay ký; mọi thao tác ghi cần người xác nhận',
      'Tài liệu đưa vào mô hình được bọc trong vùng dữ liệu để giảm rủi ro chèn lệnh (prompt injection)',
      'Doanh nghiệp tự chọn nhà cung cấp AI và khóa API; không cấu hình thì các chức năng AI không gửi dữ liệu ra ngoài',
    ] },
    { icon: 'ops', title: 'Triển khai & vận hành', summary: 'Tách môi trường, nâng cấp có kiểm soát.', items: [
      'Triển khai on-premise trên hạ tầng của doanh nghiệp; dữ liệu nằm trong máy chủ doanh nghiệp quản lý',
      'TLS 1.2 trở lên ở reverse proxy / IIS; giao diện và API cùng một origin',
      'Nâng cấp cấu trúc CSDL bằng migration đánh số; nhiều phiên bản có kịch bản rollback từ chối chạy khi có thể làm mất dữ liệu',
      'Cấu hình mẫu cho môi trường phát triển không được nạp ở môi trường vận hành',
    ] },
  ],

  verifyTitle: 'Đã kiểm chứng như thế nào',
  verifyLead: 'Bảo mật được kiểm tra bằng kiểm thử tự động trên SQL Server thật và các công cụ quét chạy cục bộ trên mã nguồn – không quét hệ thống của khách hàng.',
  verifyStats: [
    { value: '0', label: 'phát hiện Critical / High / Medium còn mở sau kiểm toán nội bộ 5 giai đoạn' },
    { value: '801', label: 'thao tác API được kiểm tra hộp đen theo 8 nhóm tấn công' },
    { value: '600+', label: 'kiểm thử backend trên SQL Server thật, chạy bằng tài khoản CSDL quyền tối thiểu' },
    { value: '0', label: 'gói phụ thuộc có lỗ hổng đã biết (NuGet, npm) tại lần quét cuối' },
  ],
  verifyItems: [
    'Kiểm toán bảo mật nội bộ: 32 phát hiện ban đầu (4 High, 13 Medium, 12 Low); toàn bộ đã sửa hoặc giảm thiểu có lý do',
    'Phân tích tĩnh: bộ phân tích bảo mật Roslyn và Semgrep; quét bí mật trong mã nguồn bằng detect-secrets',
    'Kiểm tra hộp đen qua HTTP trên toàn bộ đặc tả OpenAPI: thiếu xác thực, vượt doanh nghiệp, vượt phạm vi, đầu vào độc hại, tiêu đề bảo mật',
    'Kiểm thử riêng cho cách ly doanh nghiệp, quyền tối thiểu CSDL, xoay khóa, step-up, giới hạn AI và quy tắc bốn mắt',
  ],
  verifyNote: 'Số liệu từ báo cáo bảo mật nội bộ của ConBase, chạy trên môi trường phát triển. Đây không phải chứng nhận của bên thứ ba; ConBase chưa có chứng nhận ISO 27001 hay báo cáo kiểm thử xâm nhập độc lập.',

  openTitle: 'Những điểm chúng tôi công khai còn hạn chế',
  open: [
    'MFA là tùy chọn theo chính sách doanh nghiệp, chưa bắt buộc mặc định – chúng tôi khuyến nghị bật cho quản trị viên và kế toán.',
    'Kịch bản sao lưu chưa mã hóa bản sao lưu (WITH ENCRYPTION); cần lưu bản sao lưu ở nơi được bảo vệ.',
    'Chưa tích hợp sẵn hệ thống SIEM; sự kiện bảo mật xem trên bảng giám sát của ConBase.',
    'OTP qua e-mail phụ thuộc vào an toàn hộp thư của người dùng; nên ưu tiên ứng dụng TOTP hoặc passkey.',
    'Chưa có kiểm thử xâm nhập độc lập (ví dụ OWASP ZAP / pentest bên thứ ba).',
  ],

  sharedTitle: 'Trách nhiệm của doanh nghiệp khi vận hành on-premise',
  sharedLead: 'Vì ConBase chạy trên hạ tầng của doanh nghiệp, một số lớp bảo vệ thuộc về đội vận hành của doanh nghiệp. Đội ConBase hướng dẫn và kiểm tra cùng khi triển khai.',
  shared: [
    'Tường lửa, cập nhật hệ điều hành, chứng chỉ TLS và quyền truy cập máy chủ',
    'Lịch sao lưu, nơi lưu bản sao lưu và diễn tập khôi phục định kỳ',
    'Quản lý khóa bí mật của hệ thống và tài khoản quản trị',
    'Chính sách mật khẩu, MFA và rà soát quyền người dùng định kỳ',
  ],
  architectureLink: 'Xem kiến trúc công nghệ',
  privacyLink: 'Chính sách bảo mật thông tin của website',

  faqTitle: 'Câu hỏi thường gặp về bảo mật',
  faq: [
    { q: 'Dữ liệu của doanh nghiệp được lưu ở đâu?', a: 'ConBase triển khai on-premise: cơ sở dữ liệu và kho tệp nằm trên máy chủ do doanh nghiệp quản lý. Đội ConBase chỉ truy cập khi được doanh nghiệp cấp quyền hỗ trợ.' },
    { q: 'Nhân viên có xem được dự án không được giao không?', a: 'Không. Phạm vi dữ liệu theo công ty / chi nhánh / dự án được áp dụng ngay trong truy vấn ở máy chủ; người ngoài phạm vi nhận kết quả “không tìm thấy”.' },
    { q: 'AI có tự phê duyệt hay thanh toán được không?', a: 'Không. AI chỉ gọi công cụ trong danh sách cho phép, đi qua cùng phân quyền như người dùng và không có công cụ phê duyệt, thanh toán hay ký. Mọi thao tác ghi cần người xác nhận.' },
    { q: 'ConBase đã có chứng nhận bảo mật chưa?', a: 'Chưa. Các kết quả trên trang này đến từ kiểm thử và kiểm toán nội bộ. Khi có chứng nhận hoặc kiểm thử độc lập, chúng tôi sẽ công bố kèm phạm vi.' },
  ],
};

export const architecture: ArchitectureContent = {
  metaTitle: 'Kiến trúc công nghệ ConBase – ASP.NET Core 8, React 18, SQL Server | ConBase',
  metaDescription: 'Kiến trúc công nghệ ConBase theo từng lát cắt: giao diện React 18 + TypeScript, ASP.NET Core 8 Web API, Clean Architecture, Dapper, SQL Server với 358 bảng trong 27 schema, migration có rollback, kiểm thử tự động và triển khai on-premise.',
  eyebrow: 'Kiến trúc công nghệ',
  title: 'Kiến trúc công nghệ ConBase theo từng lát cắt.',
  lead: 'Một ứng dụng web, một cơ sở dữ liệu thống nhất, phân lớp rõ ràng theo Clean Architecture. Mỗi lát cắt có trách nhiệm riêng, công nghệ riêng và được kiểm thử riêng.',

  stackEyebrow: 'Lát cắt công nghệ',
  stackTitle: 'Từ màn hình người dùng đến cơ sở dữ liệu',
  stackLead: 'Yêu cầu đi từ trên xuống: giao diện → lớp biên → API → nghiệp vụ → hạ tầng → dữ liệu. Ba lát cắt dọc – bảo mật, kiểm toán, kiểm thử – áp dụng cho mọi lớp.',
  stackAria: 'Sơ đồ lát cắt công nghệ của ConBase',
  slices: [
    { id: 'client', tone: 'client', label: 'Lát cắt 1', title: 'Giao diện người dùng', summary: 'Ứng dụng web một trang chạy trên máy tính, máy tính bảng và điện thoại.',
      tech: ['React 18', 'TypeScript 5.6', 'Vite', 'Tailwind CSS 3', 'React Query', 'Zustand', 'React Router 7', 'Recharts', 'three.js + web-ifc'],
      points: ['Lưới nhập liệu kiểu Excel cho dự toán, BOQ hàng chục nghìn dòng', 'Biểu đồ, dashboard và Gantt vẽ bằng SVG', 'Xem mô hình BIM IFC 3D ngay trên trình duyệt (WebAssembly)', 'Điều hướng riêng cho di động; báo vấn đề hiện trường khi mất mạng', 'Thao tác thay kéo thả bằng bàn phím cho Kanban và Gantt'] },
    { id: 'edge', tone: 'edge', label: 'Lát cắt 2', title: 'Lớp biên', summary: 'Điểm vào duy nhất từ Internet hoặc mạng nội bộ.',
      tech: ['IIS / reverse proxy', 'TLS 1.2+', 'HSTS', 'CSP'],
      points: ['Giao diện và API phục vụ trên cùng một origin', 'Mỗi doanh nghiệp có đường dẫn đăng nhập riêng', 'Tiêu đề bảo mật đặt trên mọi phản hồi'] },
    { id: 'api', tone: 'api', label: 'Lát cắt 3', title: 'API', summary: 'ASP.NET Core 8 Web API, controller mỏng, middleware dùng chung.',
      tech: ['ASP.NET Core 8', 'JWT', 'Rate limiting', 'OpenAPI / Swagger'],
      points: ['Hơn 800 thao tác API có đặc tả OpenAPI', 'Middleware: lỗi chuẩn, giới hạn tần suất, ngữ cảnh doanh nghiệp / công ty, kiểm tra phiên', 'Controller không chứa nghiệp vụ'] },
    { id: 'app', tone: 'app', label: 'Lát cắt 4', title: 'Nghiệp vụ (Application & Domain)', summary: 'Nơi đặt quy tắc nghiệp vụ, quyền, phạm vi dữ liệu, giao dịch và nhật ký.',
      tech: ['Clean Architecture', 'Workflow engine', 'Gantt / CPM engine', 'Report Studio'],
      points: ['Mọi kiểm tra quyền nằm ở lớp nghiệp vụ – gọi từ đâu cũng bị kiểm tra', 'Quy trình phê duyệt cấu hình trên giao diện', 'Engine lịch công việc: phụ thuộc, đường găng, dự báo', 'Report Studio: nguồn dữ liệu có kiểm soát quyền cho báo cáo tự thiết kế', 'AI OS: tác tử AI với danh sách công cụ cho phép'] },
    { id: 'infra', tone: 'infra', label: 'Lát cắt 5', title: 'Hạ tầng (Infrastructure)', summary: 'Truy cập dữ liệu, tệp, tác vụ nền và thư viện tài liệu.',
      tech: ['Dapper', 'Microsoft.Data.SqlClient', 'ClosedXML / OpenXML', 'ExcelDataReader', 'PdfPig'],
      points: ['SQL viết tay, tham số hóa, tối ưu cho báo cáo lớn', 'Tác vụ nền: hàng đợi e-mail (outbox), SLA phê duyệt, nhắc việc – chống gửi trùng', 'Kho tệp có phiên bản, khóa lưu do máy chủ sinh', 'Nhập / xuất Excel, Word, đọc PDF theo trang'] },
    { id: 'data', tone: 'data', label: 'Lát cắt 6', title: 'Dữ liệu', summary: 'Một cơ sở dữ liệu SQL Server lấy dự án làm trung tâm.',
      tech: ['SQL Server 2019+', '358 bảng', '27 schema', 'Migration V001–V085'],
      points: ['Mỗi nghiệp vụ ghi một lần ở bảng sở hữu, phân hệ khác chỉ tham chiếu', 'Khóa ngoại, UNIQUE, CHECK chống ghi trùng ngay trong CSDL', 'Sổ kho chỉ ghi thêm; sổ chi phí điều chỉnh bằng bút toán đảo, không sửa đè', 'Migration đánh số chạy bằng tài khoản migration riêng; 60 kịch bản rollback'] },
  ],
  crossTitle: 'Lát cắt dọc',
  cross: [
    { title: 'Bảo mật', text: 'Xác thực, phân quyền, cách ly doanh nghiệp và nhật ký ở mọi lớp.' },
    { title: 'Kiểm toán & giám sát', text: 'Nhật ký trước / sau, sự kiện bảo mật, phát hiện bất thường.' },
    { title: 'Kiểm thử tự động', text: 'Backend trên SQL Server thật, kiểm thử giao diện, kịch bản E2E trên trình duyệt.' },
  ],
  outsideTitle: 'Kết nối bên ngoài',
  outside: [
    { title: 'HrOnline', tech: ['REST API'], text: 'Đồng bộ phòng ban, nhân viên và chi phí nhân công theo kỳ; lương và bảo hiểm vẫn ở HrOnline.' },
    { title: 'Ngân hàng', tech: ['Webhook HMAC-SHA256'], text: 'Nhận giao dịch qua SePay, ghi một lần, đối chiếu với sổ quỹ.' },
    { title: 'E-mail', tech: ['SMTP', 'Outbox'], text: 'Thông báo, OTP và nhắc việc qua hàng đợi có thử lại.' },
    { title: 'Nhà cung cấp AI', tech: ['OpenAI', 'Anthropic', 'Azure OpenAI', 'API tương thích'], text: 'Doanh nghiệp tự chọn và cấp khóa API; không cấu hình thì không gửi dữ liệu ra ngoài.' },
  ],
  detailTitle: 'Chi tiết từng lát cắt',

  flowTitle: 'Một yêu cầu đi qua các lát cắt',
  flowLead: 'Ví dụ: kỹ sư chuyển một công việc sang “Chờ kiểm tra” trên Kanban.',
  flow: [
    'Giao diện gửi yêu cầu HTTPS kèm mã truy cập và phiên bản bản ghi (rowVersion)',
    'Lớp biên và middleware kiểm tra giới hạn tần suất, phiên, doanh nghiệp từ mã truy cập',
    'Lớp nghiệp vụ kiểm tra quyền, phạm vi dự án, bước chuyển trạng thái và giới hạn WIP',
    'Hạ tầng ghi thay đổi, lịch sử trạng thái và nhật ký kiểm toán trong cùng một giao dịch',
    'CSDL từ chối nếu rowVersion đã cũ – người dùng được báo xung đột thay vì ghi đè',
  ],

  principlesTitle: 'Nguyên tắc kiến trúc',
  principles: [
    { title: 'Một nguồn sự thật', text: 'Đối tác, vật tư, khối lượng nghiệm thu, công nợ, sổ chi phí đều có một bảng sở hữu duy nhất.' },
    { title: 'Phân lớp một chiều', text: 'Shared → Domain → Application → Infrastructure → API; lớp trong không phụ thuộc lớp ngoài.' },
    { title: 'Ràng buộc ở CSDL', text: 'Dù ứng dụng có lỗi, cơ sở dữ liệu vẫn chặn ghi trùng và vượt giới hạn.' },
    { title: 'Nâng cấp không phá dữ liệu', text: 'Migration chỉ thêm, idempotent; rollback từ chối chạy khi có thể mất dữ liệu.' },
  ],

  numbersTitle: 'Con số của hệ thống',
  numbersNote: 'Đếm trên mã nguồn và CSDL demo ngày 18/12/2026.',
  numbers: [
    { value: '358', label: 'bảng dữ liệu trong 27 schema' },
    { value: '85', label: 'phiên bản migration, 60 kịch bản rollback' },
    { value: '163', label: 'quyền chi tiết' },
    { value: '600+', label: 'kiểm thử backend trên SQL Server thật' },
    { value: '77', label: 'tệp kiểm thử giao diện' },
    { value: '64', label: 'kịch bản E2E trên trình duyệt' },
  ],

  notesTitle: 'Phạm vi và lưu ý',
  notes: [
    'ConBase là một ứng dụng nguyên khối có phân lớp (modular monolith), không phải kiến trúc microservices.',
    'Mô hình triển khai hiện tại là on-premise (Windows Server + IIS hoặc hạ tầng tương đương); bộ nhớ đệm theo từng máy chủ.',
    'Chưa có ứng dụng di động riêng: hệ thống chạy trên trình duyệt di động.',
    'Giao diện phần mềm hiện bằng tiếng Việt.',
  ],
  securityLink: 'Xem chi tiết bảo mật hệ thống',

  faqTitle: 'Câu hỏi thường gặp về công nghệ',
  faq: [
    { q: 'ConBase có chạy trên hạ tầng hiện có của doanh nghiệp không?', a: 'ConBase cần Windows Server với IIS (hoặc reverse proxy tương đương chạy ASP.NET Core 8) và SQL Server 2019 trở lên. Đội ConBase khảo sát hạ tầng trước khi đề xuất cấu hình.' },
    { q: 'Doanh nghiệp có nhận mã nguồn không?', a: 'Phụ thuộc vào hợp đồng. Quyền chuyển giao mã nguồn chỉ có khi hợp đồng ghi rõ.' },
    { q: 'Tích hợp với phần mềm khác như thế nào?', a: 'Qua API có đặc tả OpenAPI và webhook có chữ ký. Phạm vi tích hợp được báo giá theo từng hệ thống.' },
  ],
};

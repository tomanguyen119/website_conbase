// Trang “Bảo mật hệ thống” và “Kiến trúc công nghệ”.
// Nguồn: tài liệu ERP ConBase docs/01-architecture, 05-security-rbac, 12-security, 13-deployment-guide, 14-backup-recovery,
// 15-incident-response, 16-security-final-report, 20-work-management và mã nguồn (đếm ngày 18/12/2026).
// Không nêu khách hàng, không nêu chứng nhận chưa có, không công bố cấu hình / bí mật / địa chỉ hạ tầng.

export type LayerIcon = 'identity' | 'access' | 'data' | 'app' | 'monitor' | 'ai' | 'workflow' | 'ops';
export interface SecurityLayer { icon: LayerIcon; title: string; summary: string; plain: string; items: string[] }
export interface Stat { value: string; label: string }
export interface Faq { q: string; a: string }

export interface SecurityContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  principlesTitle: string; principles: { title: string; text: string }[];
  layersEyebrow: string; layersTitle: string; layersLead: string; techDetails: string; layers: SecurityLayer[];
  verifyTitle: string; verifyLead: string; verifyStats: Stat[]; verifyItems: string[]; verifyNote: string;
  openTitle: string; open: string[];
  sharedTitle: string; sharedLead: string; shared: string[];
  architectureLink: string; privacyLink: string;
  faqTitle: string; faq: Faq[];
}

export type ArchIcon = 'users' | 'gate' | 'server' | 'database' | 'log' | 'radar' | 'backup' | 'test' | 'home' | 'eye' | 'key' | 'ai';
export interface ArchBlock { icon: ArchIcon; step: string; title: string; text: string; tech: string }

export interface ArchitectureContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  diagramTitle: string; diagramLead: string; diagramAria: string;
  blocks: ArchBlock[];
  shieldTitle: string; shield: { icon: ArchIcon; text: string }[];
  connectTitle: string; connects: { title: string; text: string }[];
  assurancesTitle: string; assurancesLead: string; assurances: { icon: ArchIcon; title: string; text: string }[];
  numbersTitle: string; numbersNote: string; numbers: Stat[];
  stackTitle: string; stackLead: string; stack: { label: string; items: string }[];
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
  techDetails: 'Chi tiết kỹ thuật (dành cho bộ phận CNTT)',
  layers: [
    { icon: 'identity', title: 'Danh tính & đăng nhập', summary: 'Xác thực mạnh, phiên ngắn, phát hiện đánh cắp phiên.', plain: 'Kẻ gian có mật khẩu của nhân viên cũng khó đăng nhập được; phiên bị đánh cắp sẽ bị thu hồi.', items: [
      'Mật khẩu băm PBKDF2-SHA256 với 210.000 vòng lặp; mặc định khóa tạm 15 phút sau 5 lần sai',
      'Xác thực đa yếu tố: ứng dụng TOTP, OTP qua e-mail, mã khôi phục; khóa TOTP được mã hóa AES-GCM',
      'Passkey (WebAuthn) và đăng nhập bằng mã QR có đối chiếu số trên hai thiết bị',
      'Mã truy cập sống 15 phút và chỉ nằm trong bộ nhớ trình duyệt; mã làm mới nằm trong cookie HttpOnly, SameSite=Strict, xoay vòng mỗi lần dùng – dùng lại mã cũ sẽ thu hồi cả chuỗi phiên',
      'Đổi mật khẩu, khóa tài khoản hay thu hồi phiên có hiệu lực ngay ở yêu cầu kế tiếp (security stamp)',
      'Mỗi doanh nghiệp đăng nhập trên đường dẫn riêng; màn hình đăng nhập không hỏi và không đoán mã doanh nghiệp',
      'Chính sách bảo mật theo doanh nghiệp; xác thực lại (step-up) trước thao tác nhạy cảm và khi xuất dữ liệu nếu doanh nghiệp bật',
    ] },
    { icon: 'access', title: 'Phân quyền & cách ly dữ liệu', summary: 'Đúng người, đúng doanh nghiệp, đúng dự án.', plain: 'Nhân viên chỉ thấy dự án được giao; dữ liệu doanh nghiệp này không bao giờ lẫn sang doanh nghiệp khác.', items: [
      'Vai trò và 163 quyền chi tiết, cộng phạm vi dữ liệu theo công ty / chi nhánh / dự án',
      'Doanh nghiệp (tenant) chỉ lấy từ mã truy cập đã ký – không bao giờ lấy từ tham số trình duyệt gửi lên',
      'Kho dữ liệu dùng chung nhưng mọi truy vấn lọc theo doanh nghiệp và phạm vi ngay trong câu SQL',
      'Người ngoài phạm vi nhận “không tìm thấy” (404) thay vì “không có quyền” – không lộ cả sự tồn tại của bản ghi',
      'Cổng nhà cung cấp, thầu phụ và chủ đầu tư cách ly riêng: mỗi đối tác chỉ thấy dữ liệu của mình, chủ đầu tư không bao giờ thấy giá vốn hay lợi nhuận',
      'Mọi controller yêu cầu đăng nhập; danh sách điểm truy cập công khai được rà soát và kiểm thử tự động',
    ] },
    { icon: 'workflow', title: 'Kiểm soát nghiệp vụ', summary: 'Quy tắc “bốn mắt” và chống ghi đè ngay trong nghiệp vụ.', plain: 'Không ai tự đề xuất rồi tự duyệt; hai người sửa cùng lúc không làm mất dữ liệu của nhau.', items: [
      'Người đề xuất không tự duyệt: áp dụng cho tiến độ, dự toán, BOQ, giá sàn, quyết định dự thầu, thanh toán và công việc cần duyệt',
      'Phê duyệt nhiều cấp với ngưỡng giá trị, SLA, leo thang và ủy quyền',
      'Khóa lạc quan: hai người sửa cùng lúc thì người lưu sau được báo xung đột, không âm thầm ghi đè',
      'Ràng buộc trong CSDL chặn ghi trùng: một nghiệm thu chỉ thanh toán một lần, khối lượng nghiệm thu không vượt hợp đồng',
    ] },
    { icon: 'data', title: 'Bảo vệ dữ liệu & cơ sở dữ liệu', summary: 'Tài khoản tối thiểu, bí mật mã hóa, nhật ký chỉ ghi thêm.', plain: 'Ngay cả khi ứng dụng bị khai thác, kẻ tấn công cũng không xóa được nhật ký hay đọc được khóa bí mật.', items: [
      'Tách tài khoản: tài khoản migration chỉ dùng khi nâng cấp; ứng dụng chạy bằng tài khoản không có quyền DDL, GRANT hay tạo người dùng',
      'Nhật ký kiểm toán, nhật ký đăng nhập và sự kiện bảo mật bị từ chối UPDATE / DELETE ở cấp CSDL',
      'Báo cáo tự thiết kế chạy dưới quyền đọc riêng, không đọc được bảng người dùng',
      'Toàn bộ truy vấn dùng tham số; tên cột sắp xếp lấy từ danh sách cho phép',
      'Bí mật tích hợp (khóa API, khóa webhook, khóa TOTP) mã hóa AES-GCM với vòng khóa có thể xoay; khóa ký JWT xoay được không làm rơi phiên',
      'Kịch bản sao lưu có CHECKSUM, kiểm tra RESTORE VERIFYONLY, diễn tập khôi phục vào CSDL tạm và DBCC CHECKDB; kho tệp sao lưu kèm SHA-256',
    ] },
    { icon: 'app', title: 'Ứng dụng, API & tệp', summary: 'Chặn các lỗi phổ biến của ứng dụng web.', plain: 'Tệp độc hại, liên kết giả mạo và các kiểu tấn công web phổ biến bị chặn từ đầu.', items: [
      'Content-Security-Policy chặt, HSTS, Permissions-Policy, COOP/CORP, nosniff; API trả Cache-Control: no-store – kể cả khi lỗi',
      'Giới hạn tần suất cho đăng nhập, làm mới phiên và API',
      'Tệp tải lên kiểm tra phần mở rộng và chữ ký nhị phân (magic bytes), lưu bằng khóa do máy chủ sinh, luôn tải về dạng tệp đính kèm',
      'Chặn gọi ra mạng nội bộ (SSRF), kiểm tra cả sau khi phân giải tên miền',
      'Webhook giao dịch ngân hàng xác thực chữ ký HMAC-SHA256; một giao dịch chỉ ghi một lần dù webhook gửi lại',
      'Cảnh báo khi khởi động nếu khóa bí mật, chuỗi kết nối hoặc mật khẩu quản trị còn là giá trị mẫu – chỉ nêu tên khóa, không ghi giá trị',
    ] },
    { icon: 'monitor', title: 'Giám sát & ứng phó sự cố', summary: 'Phát hiện bất thường, cảnh báo, quy trình xử lý.', plain: 'Đăng nhập lạ, xuất dữ liệu hàng loạt được phát hiện và báo cho quản trị viên.', items: [
      'Quy tắc phát hiện: dò mật khẩu hàng loạt, tấn công dò từ một IP, đăng nhập thành công sau nhiều lần sai, đăng nhập bất thường, xuất dữ liệu hàng loạt, thay đổi đặc quyền',
      'Bảng giám sát bảo mật cho quản trị viên; người dùng xem và thu hồi phiên, thiết bị của mình',
      'Quy trình ứng phó sự cố có tài liệu: khoanh vùng, thu hồi phiên, xoay khóa, khôi phục',
    ] },
    { icon: 'ai', title: 'Giới hạn cho AI', summary: 'AI chỉ đề xuất, con người quyết định.', plain: 'AI chỉ giúp đọc và đề xuất – không bao giờ tự duyệt, chi tiền hay ký.', items: [
      'AI không truy cập trực tiếp cơ sở dữ liệu; chỉ gọi các công cụ trong danh sách cho phép, đi qua cùng lớp phân quyền như người dùng',
      'Không có công cụ AI nào phê duyệt, thanh toán hay ký; mọi thao tác ghi cần người xác nhận',
      'Tài liệu đưa vào mô hình được bọc trong vùng dữ liệu để giảm rủi ro chèn lệnh (prompt injection)',
      'Doanh nghiệp tự chọn nhà cung cấp AI và khóa API; không cấu hình thì các chức năng AI không gửi dữ liệu ra ngoài',
    ] },
    { icon: 'ops', title: 'Triển khai & vận hành', summary: 'Tách môi trường, nâng cấp có kiểm soát.', plain: 'Dữ liệu nằm trên máy chủ của doanh nghiệp; nâng cấp không làm mất dữ liệu.', items: [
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
  metaTitle: 'Kiến trúc hệ thống ConBase – dữ liệu của bạn được bảo vệ thế nào | ConBase',
  metaDescription: 'ConBase hoạt động thế nào, nói ngắn gọn: người dùng truy cập qua cổng an toàn, máy chủ kiểm tra quyền mọi thao tác, dữ liệu nằm trên máy chủ của doanh nghiệp, có nhật ký, giám sát, sao lưu. Nền tảng Microsoft .NET, SQL Server, React.',
  eyebrow: 'Kiến trúc hệ thống',
  title: 'ConBase hoạt động thế nào – và vì sao dữ liệu của bạn an toàn.',
  lead: 'Không cần là chuyên gia CNTT: mọi thao tác trên ConBase đi qua bốn chặng, và chặng nào cũng có kiểm soát. Dữ liệu nằm trên máy chủ của chính doanh nghiệp.',

  diagramTitle: 'Một thao tác đi qua 4 chặng',
  diagramLead: 'Ví dụ: kế toán mở hồ sơ thanh toán của một dự án.',
  diagramAria: 'Sơ đồ kiến trúc ConBase gồm 4 chặng và lớp bảo vệ bao quanh',
  blocks: [
    { icon: 'users', step: '1', title: 'Người dùng', text: 'Đăng nhập từ máy tính, máy tính bảng hoặc điện thoại – chỉ cần trình duyệt.', tech: 'React · TypeScript' },
    { icon: 'gate', step: '2', title: 'Cổng truy cập an toàn', text: 'Kết nối được mã hóa; đăng nhập có thể thêm lớp xác thực thứ hai hoặc passkey.', tech: 'HTTPS / TLS · MFA' },
    { icon: 'server', step: '3', title: 'Máy chủ ConBase', text: 'Kiểm tra người này có quyền với dự án này không – ở mọi thao tác, không có ngoại lệ.', tech: 'Microsoft .NET 8' },
    { icon: 'database', step: '4', title: 'Dữ liệu của doanh nghiệp', text: 'Nằm trên máy chủ do doanh nghiệp quản lý, một cơ sở dữ liệu thống nhất cho mọi phân hệ.', tech: 'Microsoft SQL Server' },
  ],
  shieldTitle: 'Lớp bảo vệ bao quanh cả 4 chặng',
  shield: [
    { icon: 'log', text: 'Ghi nhật ký mọi thao tác quan trọng – không ai sửa hay xóa được' },
    { icon: 'radar', text: 'Tự phát hiện đăng nhập, xuất dữ liệu bất thường và cảnh báo' },
    { icon: 'backup', text: 'Sao lưu, kiểm tra bản sao lưu và diễn tập khôi phục' },
    { icon: 'test', text: 'Hàng nghìn kiểm thử tự động trước mỗi lần cập nhật' },
  ],
  connectTitle: 'Kết nối với hệ thống khác',
  connects: [
    { title: 'HrOnline', text: 'Nhân sự, chi phí nhân công' },
    { title: 'Ngân hàng (SePay)', text: 'Giao dịch có chữ ký xác thực' },
    { title: 'E-mail', text: 'Thông báo, mã OTP, nhắc việc' },
    { title: 'AI: OpenAI, Anthropic, Gemini…', text: 'Do doanh nghiệp chọn và cấp khóa' },
  ],

  assurancesTitle: '6 điều giúp bạn yên tâm',
  assurancesLead: 'Tóm tắt những gì kiến trúc ConBase đảm bảo – chi tiết kỹ thuật ở trang Bảo mật hệ thống.',
  assurances: [
    { icon: 'home', title: 'Dữ liệu ở nhà của bạn', text: 'ConBase cài trên máy chủ của doanh nghiệp. Đội ConBase chỉ truy cập khi được cho phép để hỗ trợ.' },
    { icon: 'eye', title: 'Ai thấy gì, đã định rõ', text: 'Mỗi người chỉ thấy dự án và chức năng được giao. Chủ đầu tư, nhà cung cấp chỉ thấy phần của họ.' },
    { icon: 'key', title: 'Đăng nhập khó bị đánh cắp', text: 'Mật khẩu được mã hóa một chiều, có xác thực hai lớp, passkey, tự khóa khi nhập sai nhiều lần.' },
    { icon: 'log', title: 'Mọi thay đổi đều có dấu vết', text: 'Ai sửa gì, lúc nào, giá trị trước – sau đều được lưu; số liệu đã duyệt không bị sửa đè.' },
    { icon: 'backup', title: 'Có phương án khi sự cố', text: 'Kịch bản sao lưu – khôi phục đã chạy thử; quy trình xử lý sự cố được viết sẵn.' },
    { icon: 'ai', title: 'AI không tự quyết', text: 'AI chỉ đọc phần dữ liệu được phép và đưa đề xuất; phê duyệt, chi tiền luôn do con người.' },
  ],

  numbersTitle: 'Một nền tảng đã được kiểm chứng',
  numbersNote: 'Đếm trên mã nguồn và CSDL demo ngày 18/12/2026.',
  numbers: [
    { value: '21', label: 'phân hệ trên một cơ sở dữ liệu' },
    { value: '163', label: 'quyền chi tiết để phân quyền đúng người' },
    { value: '600+', label: 'kiểm thử tự động cho máy chủ, chạy trên SQL Server thật' },
    { value: '85', label: 'lần nâng cấp cơ sở dữ liệu có kiểm soát' },
  ],

  stackTitle: 'Nền tảng công nghệ',
  stackLead: 'Các công nghệ phổ biến, được hỗ trợ lâu dài – doanh nghiệp dễ tìm người vận hành.',
  stack: [
    { label: 'Giao diện', items: 'React 18, TypeScript – chạy trên mọi trình duyệt hiện đại, máy tính và điện thoại' },
    { label: 'Máy chủ ứng dụng', items: 'Microsoft ASP.NET Core 8' },
    { label: 'Cơ sở dữ liệu', items: 'Microsoft SQL Server 2019 trở lên' },
    { label: 'Triển khai', items: 'Windows Server + IIS hoặc hạ tầng tương đương, trên máy chủ của doanh nghiệp' },
  ],

  notesTitle: 'Lưu ý',
  notes: [
    'Mô hình triển khai hiện tại là cài đặt tại doanh nghiệp (on-premise).',
    'Chưa có ứng dụng di động riêng: hệ thống chạy trên trình duyệt điện thoại.',
    'Giao diện phần mềm hiện bằng tiếng Việt.',
  ],
  securityLink: 'Xem chi tiết bảo mật hệ thống',

  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    { q: 'Doanh nghiệp cần chuẩn bị hạ tầng gì?', a: 'Một máy chủ Windows Server với IIS (hoặc hạ tầng tương đương) và SQL Server 2019 trở lên. Đội ConBase khảo sát và đề xuất cấu hình trước khi triển khai.' },
    { q: 'Doanh nghiệp có nhận mã nguồn không?', a: 'Phụ thuộc vào hợp đồng. Quyền chuyển giao mã nguồn chỉ có khi hợp đồng ghi rõ.' },
    { q: 'Có kết nối được phần mềm khác không?', a: 'Có, qua API chuẩn và webhook có chữ ký. Phạm vi tích hợp được báo giá theo từng hệ thống.' },
  ],
};

// Trang so sánh “ConBase và Excel / phần mềm rời rạc”.
// Mọi nội dung về ConBase đối chiếu với CONBASE_FEATURE_INVENTORY.md; không nêu khách hàng, số liệu thị trường hay tên đối thủ.
export const compare = {
  metaTitle: 'Quản lý dự án xây dựng bằng Excel hay phần mềm? | ConBase',
  metaDescription: 'Quản lý dự án xây dựng bằng Excel đến đâu là đủ, khi nào nên chuyển sang phần mềm quản lý xây dựng? So sánh thẳng thắn, dấu hiệu cần chuyển và lộ trình chuyển.',
  eyebrow: 'So sánh',
  title: 'ConBase và Excel / phần mềm rời rạc: khi nào nên chuyển?',
  lead: 'Excel linh hoạt, quen tay và nhiều doanh nghiệp xây dựng đã vận hành ổn với nó suốt nhiều năm. Trang này so sánh thẳng thắn hai cách làm, chỉ ra lúc Excel vẫn đủ dùng và cách chuyển sang phần mềm quản lý xây dựng mà không làm gián đoạn công việc.',

  tableTitle: 'Excel / phần mềm rời rạc và ConBase, theo từng việc',
  colTopic: 'Nội dung',
  colSheets: 'Excel / phần mềm rời rạc',
  colConbase: 'ConBase',
  rows: [
    {
      topic: 'Nguồn dữ liệu',
      sheets: 'Mỗi phòng một file: dự toán, mua hàng, kho, kế toán. Số liệu chép qua lại nên dễ lệch giữa các bản.',
      conbase: 'Một cơ sở dữ liệu chung cho dự toán, ngân sách, mua hàng, kho, hợp đồng, tài chính; dùng chung danh mục và mã chi phí.',
    },
    {
      topic: 'Phiên bản',
      sheets: 'File “bản cuối”, “bản cuối sửa 2” gửi qua email, nhóm chat; khó biết ai sửa gì, sửa lúc nào.',
      conbase: 'Dự toán có phiên bản và so sánh theo hạng mục; ngân sách gốc / điều chỉnh; WBS có baseline để đối chiếu.',
    },
    {
      topic: 'Phê duyệt',
      sheets: 'Ký tay hoặc nhắn “ok anh”; không còn dấu vết ai duyệt, duyệt theo ngưỡng nào.',
      conbase: 'Luồng duyệt nhiều bước cấu hình theo ngưỡng giá trị, có ủy quyền; lưu lịch sử duyệt trên từng chứng từ.',
    },
    {
      topic: 'Ngân sách – cam kết – thực tế',
      sheets: 'Thường chỉ so dự toán với chi phí đã có hóa đơn; khoản đã đặt hàng mà chưa về dễ bị bỏ sót.',
      conbase: 'Tách Ngân sách / Cam kết / Thực tế / Dự báo theo WBS × mã chi phí; có thể cảnh báo hoặc chặn cam kết vượt ngân sách.',
    },
    {
      topic: 'Tiến độ',
      sheets: 'Khối lượng tự khai, tổng hợp tay cuối tuần; khó đối chiếu với chi phí đã phát sinh.',
      conbase: 'Báo cáo tiến độ theo WBS do người thứ hai xác nhận rồi mới cộng dồn; so kế hoạch với thực tế. Công việc có Gantt với phụ thuộc, đường găng và so sánh phiên bản kế hoạch.',
    },
    {
      topic: 'Mua hàng & kho',
      sheets: 'Đề nghị mua, báo giá, phiếu nhập xuất nằm rải rác; tồn kho công trường cập nhật chậm.',
      conbase: 'Đề nghị mua kiểm tra tồn kho, RFQ niêm phong, đơn hàng, nhập – xuất kho; xuất cho công trình ghi chi phí vào WBS.',
    },
    {
      topic: 'Dòng tiền',
      sheets: 'Bảng dòng tiền lập riêng, phụ thuộc người giữ file; khó tách số đã chắc chắn với số dự kiến.',
      conbase: 'Dự báo dòng tiền dự án và công ty, gắn nhãn thực tế / đã xác nhận / dự báo; kế hoạch chi tuần theo số dư khả dụng.',
    },
    {
      topic: 'Phân quyền & dấu vết',
      sheets: 'Đặt mật khẩu file hoặc ẩn sheet; ai có file là xem được tất cả, kể cả giá vốn và lãi.',
      conbase: 'Phân quyền theo vai trò và phạm vi dữ liệu (công ty, chi nhánh, dự án), kiểm tra ở máy chủ; có nhật ký thao tác.',
    },
    {
      topic: 'Tốc độ báo cáo',
      sheets: 'Báo cáo tháng mất nhiều ngày gom file, dò công thức; số liệu đến tay lãnh đạo có thể đã cũ.',
      conbase: 'Bảng điều khiển, báo cáo đọc từ dữ liệu đang vận hành; tự thiết kế báo cáo, lập lịch gửi; xuất Excel, PDF, CSV.',
    },
    {
      topic: 'Dữ liệu hiện trường',
      sheets: 'Ảnh và ghi chép nằm trong điện thoại, nhóm chat; khó tìm lại khi nghiệm thu hay khi có tranh chấp.',
      conbase: 'Nhật ký công trường; vấn đề hiện trường kèm ảnh trước/sau, ghi được khi mất mạng. Web chạy trên điện thoại, chưa có app riêng.',
    },
  ],

  hiddenTitle: 'Chi phí ẩn của việc quản lý bằng bảng tính',
  hidden: [
    {
      title: 'Thời gian gom và đối chiếu số liệu',
      text: 'Kỹ sư, QS, kế toán dành nhiều giờ mỗi tháng để chép số và dò chênh lệch giữa các file. Thời gian đó không tạo thêm giá trị cho công trình, lại dồn đúng vào lúc cần báo cáo gấp.',
    },
    {
      title: 'Lỗi công thức khó phát hiện',
      text: 'Một ô bị gõ đè, một vùng cộng thiếu dòng hay một liên kết file bị gãy có thể làm lệch cả bảng tổng hợp. Excel không báo lỗi, nên sai sót thường chỉ lộ ra khi quyết toán.',
    },
    {
      title: 'Phụ thuộc vào người giữ file',
      text: 'Khi người lập bảng nghỉ việc hoặc chuyển dự án, cách tính trong file đi theo họ. Người tiếp nhận phải đoán lại logic, hoặc làm lại từ đầu.',
    },
    {
      title: 'Quyết định dựa trên số liệu trễ',
      text: 'Khi chi phí, cam kết và tiến độ chỉ được tổng hợp sau vài tuần, việc phát hiện vượt ngân sách cũng trễ theo – lúc đó đã khó điều chỉnh mua hàng hay phương án thi công.',
    },
  ],

  signsTitle: '6 dấu hiệu đã đến lúc rời bảng tính',
  signs: [
    'Cùng một chỉ tiêu nhưng mỗi phòng báo một con số khác nhau.',
    'Báo cáo chi phí dự án hằng tháng mất nhiều ngày để tổng hợp và vẫn phải sửa đi sửa lại.',
    'Doanh nghiệp chạy song song nhiều công trình, lãnh đạo không biết chắc dự án nào đang lỗ.',
    'Vượt ngân sách được phát hiện khi quyết toán, không phải lúc còn kịp xử lý.',
    'Duyệt mua hàng, duyệt chi diễn ra qua tin nhắn, không truy lại được ai đã duyệt và dựa trên số nào.',
    'Vài người giữ “file gốc” và cả bộ máy phải chờ họ.',
  ],

  stillFineTitle: 'Khi nào Excel vẫn đủ dùng',
  stillFine: [
    'Doanh nghiệp chỉ làm một, hai công trình nhỏ cùng lúc và chủ doanh nghiệp trực tiếp nắm mọi khoản chi.',
    'Quy trình còn thay đổi liên tục, các bộ phận chưa thống nhất cách làm – nên chuẩn hóa trước, đưa lên phần mềm sau.',
    'Nhu cầu chủ yếu là lập dự toán đơn lẻ hoặc tính nhanh, chưa cần theo dõi chi phí, mua hàng, dòng tiền theo dự án.',
    'Chưa có ai đủ thời gian làm đầu mối triển khai: khi đó một bộ Excel tổ chức tốt vẫn hiệu quả hơn phần mềm không ai dùng.',
  ],

  migrationTitle: 'Chuyển từ Excel sang phần mềm quản lý xây dựng: 5 bước hợp lý',
  migration: [
    {
      title: 'Khoanh phạm vi',
      text: 'Chọn vài bài toán gây đau nhất (ví dụ ngân sách – chi phí dự án, mua hàng – kho) thay vì đưa mọi thứ lên cùng lúc. Ghi rõ ai chịu trách nhiệm và thế nào là thành công.',
    },
    {
      title: 'Chuẩn hóa dữ liệu danh mục',
      text: 'Làm sạch danh mục đối tác, vật tư, đơn vị tính, mã chi phí (CBS) và mẫu WBS; gộp mã trùng trước khi nhập. Bước này tốn công nhất nhưng quyết định chất lượng số liệu về sau.',
    },
    {
      title: 'Chốt số dư đầu kỳ và ngân sách',
      text: 'Chọn một ngày chuyển đổi: công nợ, tồn kho, hợp đồng đang chạy, ngân sách còn lại của từng dự án. Ngân sách có thể nhập từ Excel theo WBS × mã chi phí.',
    },
    {
      title: 'Chạy thử một dự án',
      text: 'Chọn một dự án đang thi công có đội ngũ sẵn lòng thử. Đi đủ một vòng: đề nghị mua → duyệt → đặt hàng → nhập kho → xuất cho công trình → báo cáo chi phí.',
    },
    {
      title: 'Chạy song song rồi chuyển hẳn',
      text: 'Giữ Excel song song một đến hai kỳ báo cáo để đối chiếu. Khi số liệu khớp, chốt ngày ngừng cập nhật file cũ và đưa các dự án còn lại vào hệ thống.',
    },
  ],

  limitsTitle: 'Nói rõ phạm vi của ConBase',
  limits: [
    'Giao diện ConBase hiện chỉ có tiếng Việt.',
    'Gantt công việc tính theo ngày lịch (chưa có lịch làm việc, ngày nghỉ lễ) và chưa nhập / xuất tệp Microsoft Project hoặc Primavera.',
    'Không cài sẵn định mức, đơn giá Nhà nước: doanh nghiệp nhập các bộ định mức, bảng giá đã công bố từ file Excel và tự kiểm tra.',
    'Excel vẫn có chỗ đứng: dán dữ liệu dự toán qua lại với Excel, nhập định mức, ngân sách, WBS từ Excel và xuất báo cáo ra Excel.',
  ],

  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    {
      q: 'Chuyển từ Excel sang phần mềm quản lý xây dựng mất bao lâu?',
      a: 'Tùy phạm vi và mức độ sạch của dữ liệu danh mục. Cách an toàn là bắt đầu với một dự án thử, chạy song song một đến hai kỳ báo cáo rồi mới mở rộng.',
    },
    {
      q: 'Có phải bỏ hẳn Excel không?',
      a: 'Không. Excel vẫn hữu ích để tính nhanh và phân tích riêng. ConBase cho nhập một số dữ liệu từ Excel (định mức, ngân sách, WBS, sao kê ngân hàng) và xuất báo cáo ra Excel.',
    },
    {
      q: 'Dự toán đang làm trên Excel có dùng lại được không?',
      a: 'Bảng dự toán trong ConBase cho sao chép – dán qua lại với Excel, còn bộ định mức nhập được từ file Excel kèm xem trước lỗi từng dòng. Với dữ liệu lịch sử lớn, nên thử trên một mẫu trước khi chốt phạm vi chuyển.',
    },
    {
      q: 'Đội công trường có phải cài ứng dụng không?',
      a: 'Không có ứng dụng riêng; ConBase là web dùng được trên trình duyệt điện thoại. Ghi vấn đề hiện trường kèm ảnh làm được khi mất mạng và tự đồng bộ lại; nhật ký và báo cáo tiến độ cần có mạng.',
    },
    {
      q: 'Doanh nghiệp nhỏ có cần ERP không?',
      a: 'Không phải lúc nào cũng cần. Nếu làm ít công trình và chủ doanh nghiệp nắm trực tiếp mọi khoản chi, một bộ Excel tổ chức tốt có thể vẫn đủ. ERP phát huy khi có nhiều dự án, nhiều người cùng nhập số và cần kiểm soát phê duyệt.',
    },
  ],

  ctaTitle: 'Xem ConBase trên nghiệp vụ giống công việc của bạn',
  ctaText: 'Đặt lịch demo để xem dự toán, ngân sách, mua hàng và báo cáo chi phí chạy trên cùng một hệ thống – và cùng đánh giá thẳng thắn Excel của bạn đã đủ dùng hay chưa.',
};

export type CompareContent = typeof compare;

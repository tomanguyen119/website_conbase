// Detail content for each AI agent page (/vi/giai-phap/ai/ai-agent/<slug>).
// Source of truth: agent templates in the ConBase ERP (src/Conbase.Application/AiOs/*Pilot.cs, UnifiedIntelligence.cs).
// Only describe what the template actually does: its trigger event, its read tools, its output and its hard limits.
import type { AgentCode, SolutionKey } from '../../i18n/routes';

export interface AgentDetail {
  /** One or two sentences: used as hero lead and meta description. */
  summary: string;
  /** Who receives / benefits from the result. */
  who: string;
  /** Data the agent is allowed to read (plain language). */
  reads: string[];
  /** What the person receives after a run. */
  result: string[];
  /** A short illustrative scenario (demo-style, no real customer). */
  example: string[];
  /** The ConBase module this agent belongs to. */
  related: SolutionKey;
}

export interface AgentDetailLabels {
  breadcrumb: string;
  who: string; reads: string; result: string; example: string; exampleNote: string;
  guardTitle: string; guardLead: string; guards: string[];
  levelTitle: string; levelNote: string;
  providersTitle: string;
  related: string; sameGroup: string; allAgents: string; metaSuffix: string; more: string;
}

export const agentDetailLabels: AgentDetailLabels = {
  breadcrumb: 'AI Agent',
  who: 'Ai nhận kết quả',
  reads: 'Dữ liệu agent được đọc',
  result: 'Bạn nhận được gì sau mỗi lần chạy',
  example: 'Ví dụ minh họa',
  exampleNote: 'Tình huống minh họa với dữ liệu mẫu, không phải dữ liệu khách hàng.',
  guardTitle: 'Giới hạn cứng của agent này',
  guardLead: 'Những giới hạn dưới đây nằm trong cấu hình agent và phân quyền của hệ thống – không phụ thuộc vào việc AI “tự giác”.',
  guards: [
    'Được cài ở trạng thái NHÁP – không tự chạy cho tới khi quản trị viên xem lại và kích hoạt',
    'Chạy bằng tài khoản hệ thống riêng, chỉ có vai trò chỉ-đọc theo đúng phạm vi được giao',
    'Chỉ gọi được các công cụ có trong danh sách của agent; có giới hạn số bước và số lần gọi công cụ mỗi lần chạy',
    'Ghi đầy đủ mỗi lần chạy: sự kiện kích hoạt, công cụ đã gọi, token, chi phí; có nút dừng khẩn cấp',
  ],
  levelTitle: 'Mức tự chủ mặc định',
  levelNote: 'Chỉ quản trị viên mới thay đổi mức tự chủ, kèm lý do; mọi thay đổi được ghi nhật ký.',
  providersTitle: 'Chạy trên mô hình AI doanh nghiệp chọn',
  related: 'Thuộc phân hệ',
  sameGroup: 'Agent cùng nhóm',
  allAgents: 'Xem tất cả 13 AI Agent',
  metaSuffix: 'AI Agent trong ConBase – mẫu cài đặt, quyền tối thiểu, con người quyết định.',
  more: 'Xem chi tiết',
};

export const agentDetails: Record<AgentCode, AgentDetail> = {
  UNIFIED_INTELLIGENCE_AGENT: {
    summary: 'Khi rủi ro của một dự án tăng lên, agent tổng hợp đọc bức tranh 360° của dự án và trả lời một câu hỏi: “dự án này đang có chuyện gì, và nên làm gì trước?” – mỗi nhận định đều ghi rõ nguồn và thời điểm dữ liệu.',
    who: 'Ban giám đốc, giám đốc dự án.',
    reads: [
      'Tổng quan dự án: tiến độ, chi phí, dòng tiền, rủi ro hợp đồng, vấn đề hiện trường, so sánh chuẩn',
      'Bức tranh rủi ro của danh mục dự án',
      'Ý kiến của các agent chuyên trách đã được cài (chi phí, hiện trường, dòng tiền, hợp đồng, BIM, so sánh dự án) – mỗi agent chạy bằng quyền riêng của nó',
    ],
    result: [
      'Bản tóm tắt theo từng mảng, mỗi ý ghi rõ là số THỰC TẾ, KẾ HOẠCH, DỰ BÁO hay NHẬN ĐỊNH',
      'Nguồn và thời điểm của từng số liệu',
      '1–3 hành động đề xuất cho người phụ trách',
    ],
    example: [
      'Dự án mẫu chuyển sang mức rủi ro cao',
      'Agent đọc tổng quan dự án, thấy chi phí vượt ngân sách và một sự kiện hợp đồng đang chờ xử lý',
      'Agent hỏi thêm agent hợp đồng về hạn gửi thông báo',
      'Giám đốc dự án nhận bản tóm tắt kèm 2 việc cần làm trong tuần',
    ],
    related: 'reporting',
  },
  PROFIT_PROTECTION_AGENT: {
    summary: 'Khi hệ thống phát hiện chi phí bất thường mức trung bình hoặc cao, agent bảo vệ lợi nhuận giải thích vì sao cảnh báo đáng chú ý, ước tính ảnh hưởng tới lợi nhuận dự kiến và gợi ý việc cần kiểm tra.',
    who: 'Giám đốc dự án, kế toán / kiểm soát chi phí dự án.',
    reads: [
      'Danh sách cảnh báo bất thường chi phí của dự án',
      'Bức tranh lợi nhuận dự án: ngân sách, chi phí thực tế, dự báo chi phí hoàn thành',
    ],
    result: [
      'Giải thích ngắn gọn vì sao cảnh báo đáng chú ý',
      'Ảnh hưởng ước tính tới lợi nhuận dự kiến – luôn ghi rõ là ước tính',
      '1–3 việc cụ thể người phụ trách nên kiểm tra',
    ],
    example: [
      'Chi phí thép của một hạng mục vượt mức thường thấy',
      'Agent đối chiếu với ngân sách và dự báo của dự án',
      'Người phụ trách nhận gợi ý: kiểm tra khối lượng nhập kho và đơn giá hợp đồng mua thép',
    ],
    related: 'cost',
  },
  FIELD_AGENT: {
    summary: 'Mỗi khi có vấn đề hiện trường mới, agent hiện trường nhận định mức ưu tiên và nhắc những tồn đọng liên quan của dự án – để ban chỉ huy không bỏ sót.',
    who: 'Giám đốc dự án, chỉ huy trưởng công trường.',
    reads: [
      'Chi tiết vấn đề hiện trường vừa được ghi nhận',
      'Tình hình hiện trường của dự án: vấn đề / NCR đang mở, nhật ký, ảnh',
    ],
    result: [
      'Mức ưu tiên đề xuất: thấp / trung bình / cao',
      'Các vấn đề, NCR liên quan đang mở',
      'Nhật ký hoặc ảnh còn thiếu, việc cần kiểm tra',
    ],
    example: [
      'Kỹ sư ghi nhận vết nứt trên tường gạch tầng 3',
      'Agent thấy dự án đang có 1 NCR mở cùng khu vực và nhật ký ngày hôm đó chưa có ảnh',
      'Chỉ huy trưởng nhận nhắc nhở; agent khuyến nghị người có chuyên môn kiểm tra – không tự kết luận về an toàn kết cấu',
    ],
    related: 'construction',
  },
  DIGITAL_TWIN_AGENT: {
    summary: 'Khi một phiên bản mô hình IFC xử lý xong, agent BIM kiểm tra “sức khỏe” mô hình và đối chiếu với tiến độ, chi phí, khối lượng trong ERP.',
    who: 'Bộ phận BIM, giám đốc dự án, bộ phận dự toán.',
    reads: [
      'Cảnh báo khi xử lý mô hình và các liên kết cấu kiện – ERP bị mất',
      'Tiến độ 4D: hạng mục chậm, hạng mục trên đường găng (chỉ dựa trên số liệu hiện trường đã xác nhận)',
      'Chi phí 5D: chênh lệch chi phí theo mô hình',
      'Khối lượng mô hình so với BOQ',
    ],
    result: [
      'Số cảnh báo, số liên kết bị mất kèm gợi ý gán lại',
      'Hạng mục chậm, hạng mục găng bị chậm',
      'Chênh lệch chi phí, số dòng khối lượng lệch BOQ và việc cần làm',
    ],
    example: [
      'Phiên bản mô hình mới được tải lên sau khi điều chỉnh thiết kế',
      'Agent phát hiện 12 cấu kiện mất liên kết với hạng mục WBS',
      'Bộ phận BIM nhận danh sách và gợi ý gán lại – người phụ trách quyết định gán',
    ],
    related: 'project',
  },
  BENCHMARK_AGENT: {
    summary: 'Khi bộ chỉ số so sánh được tính lại, agent so sánh hiệu quả cho biết dự án nào có nguy cơ vượt chi phí so với các dự án tương tự, dự án nào làm tốt nhất – kèm số mẫu làm bằng chứng.',
    who: 'Ban giám đốc, phòng kế hoạch – kỹ thuật.',
    reads: [
      'Rủi ro chi phí so với chuẩn của các dự án đang thi công',
      'Xếp hạng theo chi phí / m², ngày công / m², tỷ lệ nghiệm thu đạt ngay lần đầu',
      'Vị trí của dự án và hạng mục chi phí cao nhất',
      'Nhà cung cấp có chất lượng tốt',
    ],
    result: [
      'Dự án có nguy cơ vượt chuẩn, kèm số mẫu, trung vị, phân vị',
      'Dự án hiệu quả nhất, dự án năng suất thấp hơn chuẩn',
      'Chỉ số chưa đủ mẫu được nói rõ thay vì suy đoán',
    ],
    example: [
      'Bộ chỉ số được tính lại cuối tháng',
      'Agent thấy chi phí / m² của một dự án nhà xưởng cao hơn phân vị 75 của nhóm cùng loại, cùng quy mô',
      'Ban giám đốc nhận danh sách hạng mục chi phí cao nhất để rà soát',
    ],
    related: 'reporting',
  },
  SUSTAINABILITY_AGENT: {
    summary: 'Khi số liệu phát thải được tính, agent carbon tổng hợp phát thải theo phạm vi, nguồn, dự án, vật liệu, thiết bị – và luôn nói rõ dữ liệu đã đầy đủ đến đâu.',
    who: 'Ban giám đốc, bộ phận ESG / môi trường.',
    reads: [
      'Bảng tổng hợp phát thải theo Scope, nguồn, dự án, vật liệu, thiết bị',
      'Tiêu hao nhiên liệu / điện bất thường',
      'Nguồn hệ số phát thải đã cấu hình',
      'Phương án vật liệu thay thế (khi được yêu cầu)',
    ],
    result: [
      'Tổng phát thải (tCO2e) và theo từng Scope, nguồn lớn nhất',
      'Tỷ lệ bản ghi đã tính, đã xác minh, ước tính; hệ số còn thiếu',
      'Bất thường, gợi ý tiết kiệm và các giả định',
    ],
    example: [
      'Số liệu nhiên liệu máy thi công tháng được tính phát thải',
      'Agent thấy một máy đào tiêu hao dầu cao bất thường và 8 bản ghi vật liệu chưa có hệ số',
      'Bộ phận ESG nhận danh sách để bổ sung hệ số – agent không tự đặt hệ số',
    ],
    related: 'carbon',
  },
  TENDER_AGENT: {
    summary: 'Khi gói thầu sắp đến hạn nộp, agent đấu thầu rà lại hồ sơ: yêu cầu nào còn chờ xác nhận, yêu cầu bắt buộc nào chưa đáp ứng, việc gì phải làm trước hạn – và không bao giờ nhìn thấy giá.',
    who: 'Phòng kinh doanh – đấu thầu.',
    reads: [
      'Tóm tắt gói thầu: yêu cầu đã trích từ hồ sơ mời thầu và checklist hồ sơ',
      'Đánh giá Bid / No-Bid',
      'Kiểm tra BOQ (khi gói thầu có BOQ)',
    ],
    result: [
      'Hạn nộp, số yêu cầu còn chờ xác nhận',
      'Yêu cầu bắt buộc chưa đáp ứng hoặc chưa đánh giá, nhóm yêu cầu còn thiếu – mỗi ý kèm số trang và trích dẫn',
      'Danh sách việc cần làm trước hạn nộp',
    ],
    example: [
      'Gói thầu còn 5 ngày đến hạn nộp',
      'Agent thấy 3 yêu cầu năng lực chưa được xác nhận và thiếu bảo lãnh dự thầu trong checklist',
      'Phòng đấu thầu nhận danh sách việc cần làm; quyết định dự thầu và giá vẫn do người có thẩm quyền',
    ],
    related: 'bidding',
  },
  CONTRACT_AGENT: {
    summary: 'Khi có sự kiện hợp đồng mới, agent hợp đồng đọc các điều khoản đã được xác nhận, nêu hạn gửi thông báo và rủi ro – có thể đề xuất soạn NHÁP hồ sơ khiếu nại để người có thẩm quyền xem.',
    who: 'Phòng hợp đồng, giám đốc dự án, pháp chế.',
    reads: [
      'Tóm tắt hợp đồng và các điều khoản ĐÃ XÁC NHẬN (điều khoản AI đọc nhưng chưa xác nhận không được dùng)',
      'Sự kiện hợp đồng vừa được ghi nhận',
    ],
    result: [
      'Căn cứ điều khoản kèm trích dẫn nguyên văn và số trang',
      'Hạn gửi thông báo (nếu có) và số ngày còn lại; mâu thuẫn giữa các điều khoản',
      'Đề xuất soạn NHÁP hồ sơ khiếu nại khi có căn cứ – chờ người duyệt',
    ],
    example: [
      'Ghi nhận sự kiện: chủ đầu tư bàn giao mặt bằng trễ 10 ngày',
      'Agent tìm điều khoản về bàn giao mặt bằng đã xác nhận và hạn gửi thông báo 14 ngày',
      'Phòng hợp đồng nhận đề xuất hồ sơ khiếu nại gia hạn thời gian dạng NHÁP; agent khuyến nghị pháp chế xem xét',
    ],
    related: 'contracts',
  },
  MATERIAL_AGENT: {
    summary: 'Bước đầu tiên của quy trình bổ sung tồn kho: agent vật tư phát hiện vật tư dưới định mức tại kho / dự án được giao và đề xuất số lượng cần mua.',
    who: 'Thủ kho, bộ phận vật tư; kết quả chuyển cho agent ngân sách.',
    reads: [
      'Danh sách vật tư dưới định mức theo kho / dự án',
      'Thông tin danh mục vật tư (mã, đơn vị tính)',
    ],
    result: [
      'Danh sách vật tư thiếu kèm số lượng đề xuất mua và đơn vị tính',
      'Danh sách rỗng nếu không thiếu – quy trình dừng',
    ],
    example: [
      'Xi măng PCB40 ở kho công trình còn dưới định mức',
      'Agent đề xuất số lượng cần mua để về mức đặt hàng lại',
      'Kết quả được chuyển sang agent ngân sách',
    ],
    related: 'materials',
  },
  FINANCE_AGENT: {
    summary: 'Bước thứ hai của quy trình bổ sung tồn kho: agent ngân sách ước tính giá trị cần mua và kiểm tra dự án còn đủ ngân sách hay không.',
    who: 'Kế toán dự án; kết quả chuyển cho agent mua hàng.',
    reads: [
      'Ngân sách và chi phí đã phát sinh của dự án',
      'Giá mua gần nhất của từng vật tư',
    ],
    result: [
      'Giá trị mua ước tính, ngân sách còn lại',
      'Kết luận còn trong ngân sách hay không – thiếu dữ liệu thì mặc định là KHÔNG, để chuyển người duyệt',
    ],
    example: [
      'Nhận danh sách xi măng, thép cần mua từ agent vật tư',
      'Agent ước tính giá trị theo giá gần nhất và so với ngân sách còn lại',
      'Kết quả “vượt ngân sách” khiến đề nghị mua bắt buộc chờ người duyệt',
    ],
    related: 'cost',
  },
  PROCUREMENT_AGENT: {
    summary: 'Bước thứ ba của quy trình bổ sung tồn kho: agent mua hàng lập MỘT đề nghị mua NHÁP cho vật tư còn thiếu – luôn chờ người xác nhận, không gửi duyệt, không đặt hàng.',
    who: 'Bộ phận mua hàng.',
    reads: [
      'Đề nghị mua đang mở của dự án (để tránh lập trùng)',
      'Giá gần nhất của vật tư để ước tính đơn giá',
    ],
    result: [
      'Một đề nghị mua NHÁP với số lượng và đơn giá ước tính',
      'Danh sách vật tư bỏ qua vì đã có đề nghị mua đang mở',
    ],
    example: [
      'Có danh sách thiếu và kết quả kiểm tra ngân sách',
      'Agent thấy thép đã có đề nghị mua đang mở nên bỏ qua, chỉ lập đề nghị NHÁP cho xi măng',
      'Bộ phận mua hàng xem lại, chỉnh sửa và gửi duyệt theo quy trình thông thường',
    ],
    related: 'procurement',
  },
  SUPPLIER_AGENT: {
    summary: 'Khi một đề nghị mua được gửi duyệt, agent nhà cung cấp so sánh đơn giá ước tính với lịch sử giá và nhà cung cấp đã đăng ký – chỉ lên tiếng khi có phát hiện cụ thể.',
    who: 'Người lập đề nghị mua, bộ phận mua hàng.',
    reads: [
      'Đề nghị mua vừa được gửi',
      'Lịch sử giá và nhà cung cấp đã đăng ký của từng vật tư',
    ],
    result: [
      'Các phát hiện theo từng vật tư (ví dụ đơn giá cao hơn lịch sử, chưa có nhà cung cấp đã đăng ký)',
      'Thông báo gửi người lập đề nghị khi có phát hiện',
    ],
    example: [
      'Đề nghị mua cát vàng được gửi duyệt',
      'Agent thấy đơn giá ước tính cao hơn rõ rệt so với 3 lần mua gần nhất',
      'Người lập đề nghị nhận thông báo để kiểm tra lại trước khi duyệt',
    ],
    related: 'procurement',
  },
  FINANCING_AGENT: {
    summary: 'Khi dự báo dòng tiền cho thấy sắp thiếu tiền, agent dòng tiền cho biết thiếu khi nào, thiếu bao nhiêu, vì sao – và gợi ý thứ tự ưu tiên thanh toán. Agent không bao giờ động vào tiền.',
    who: 'Giám đốc tài chính, kế toán trưởng.',
    reads: [
      'Dự báo dòng tiền 90 ngày theo tuần',
      'Vốn lưu động: phải thu quá hạn, vốn bị chiếm dụng',
      'Danh sách khoản phải trả để gợi ý thứ tự ưu tiên',
    ],
    result: [
      'Ngày bắt đầu thiếu tiền, số tiền thiếu và các khoản gây ra',
      'Phải thu quá hạn cần đôn đốc, khoản chi có thể lùi',
      'Số liệu tách bạch THỰC TẾ / ĐÃ XÁC NHẬN / DỰ BÁO và các chỗ thiếu dữ liệu',
    ],
    example: [
      'Dự báo cho thấy tuần thứ 6 thiếu tiền do đợt thanh toán thầu phụ lớn',
      'Agent chỉ ra 2 khoản phải thu từ chủ đầu tư đã quá hạn',
      'Giám đốc tài chính nhận gợi ý đôn đốc thu và lùi các khoản chi ưu tiên thấp – quyết định vẫn do con người',
    ],
    related: 'finance',
  },
};

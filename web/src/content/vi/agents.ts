// Trang “AI Agent” – mô tả từng agent mẫu có trong ConBase AI OS.
// Nguồn: tài liệu ERP docs/02-modules-and-flows (Pilot S1–S7, agent tổng hợp), docs/09-ai-os-architecture (pilot mua hàng),
// mã nguồn AiModels.cs / LlmClient.cs (nhà cung cấp). Agent được cài ở trạng thái NHÁP; doanh nghiệp xem lại rồi mới kích hoạt.

import type { AgentCode } from '../../i18n/routes';
import { agentDetailLabels, agentDetails, type AgentDetail, type AgentDetailLabels } from './agentDetails';

export type AgentLevel = 'observe' | 'recommend' | 'propose' | 'execute';
export type AgentIcon = 'intel' | 'profit' | 'field' | 'bim' | 'benchmark' | 'carbon' | 'tender' | 'contract' | 'material' | 'budget' | 'purchase' | 'supplier' | 'cash';
export interface AgentCard { code: AgentCode; icon: AgentIcon; name: string; trigger: string; does: string[]; never: string; level: AgentLevel }
export interface AgentGroup { title: string; lead: string; agents: AgentCard[] }
export interface Provider { name: string; models: string; how: string; note?: string }

export interface AgentsContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  heroProviders: string;
  levelsTitle: string; levelsLead: string; levels: Record<AgentLevel, { name: string; text: string }>;
  labels: { trigger: string; does: string; never: string; level: string };
  groupsTitle: string; groupsLead: string; groups: AgentGroup[];
  workflowTitle: string; workflowLead: string; workflow: string[];
  providersTitle: string; providersLead: string; providers: Provider[]; providersNote: string;
  safetyTitle: string; safety: { title: string; text: string }[];
  otherTitle: string; other: string[];
  notesTitle: string; notes: string[];
  backToAi: string;
  banner: { title: string; text: string; cta: string };
  faqTitle: string; faq: { q: string; a: string }[];
  detailLabels: AgentDetailLabels; details: Record<AgentCode, AgentDetail>;
}

/** Looks up an agent card by its code in a locale's agents content. */
export const agentCard = (c: { agents: AgentsContent }, code: AgentCode): AgentCard => c.agents.groups.flatMap(g => g.agents).find(a => a.code === code)!;

export const agents: AgentsContent = {
  metaTitle: 'AI Agent trong ConBase – 13 agent cho dự án, mua hàng, tài chính, đấu thầu | ConBase',
  metaDescription: 'Chi tiết 13 AI Agent mẫu của ConBase: agent tổng hợp, bảo vệ lợi nhuận, hiện trường, BIM, đấu thầu, hợp đồng, vật tư, mua hàng, nhà cung cấp, dòng tiền, carbon. Dùng API AI của OpenAI, Anthropic (Claude), Azure OpenAI, Google Gemini.',
  eyebrow: 'AI Agent',
  title: 'Các AI Agent của ConBase: mỗi agent một việc, quyền tối thiểu, con người quyết định.',
  lead: 'AI Agent là “trợ lý chuyên trách” chạy khi có sự kiện nghiệp vụ – tồn kho xuống thấp, gói thầu sắp hết hạn, dòng tiền dự báo thiếu hụt… Mỗi agent chỉ đọc đúng phần dữ liệu cần cho việc của nó, chỉ dùng các công cụ được cho phép và không bao giờ tự phê duyệt, thanh toán hay ký.',
  heroProviders: 'Chạy trên API AI của: OpenAI · Anthropic (Claude) · Azure OpenAI · Google Gemini và API tương thích',

  levelsTitle: 'Bốn mức tự chủ – doanh nghiệp quyết định agent được làm đến đâu',
  levelsLead: 'Agent mới cài luôn ở trạng thái nháp và mức thấp. Chỉ quản trị viên mới nâng mức, kèm lý do; có nút dừng khẩn cấp cho mọi agent.',
  levels: {
    observe: { name: 'Quan sát', text: 'Chỉ đọc và tóm tắt, ghi nhận kết quả. Không gửi gì, không tạo gì.' },
    recommend: { name: 'Khuyến nghị', text: 'Gửi gợi ý cho đúng người phụ trách. Không tạo chứng từ.' },
    propose: { name: 'Đề xuất', text: 'Tạo đề xuất chờ người có thẩm quyền xem và đồng ý hoặc từ chối.' },
    execute: { name: 'Thực thi có giới hạn', text: 'Tự tạo chứng từ NHÁP trong giới hạn đã đặt (ví dụ trong ngân sách). Duyệt, chi tiền vẫn do con người.' },
  },
  labels: { trigger: 'Khi nào chạy', does: 'Làm gì', never: 'Không bao giờ', level: 'Mức mặc định' },

  groupsTitle: '13 AI Agent mẫu',
  groupsLead: 'Các agent dưới đây có sẵn trong ConBase dưới dạng mẫu cài đặt. Doanh nghiệp chọn agent cần dùng, xem lại cấu hình và kích hoạt.',
  groups: [
    { title: 'Điều hành & dự án', lead: 'Giúp ban giám đốc và giám đốc dự án thấy sớm vấn đề.', agents: [
      { code: 'UNIFIED_INTELLIGENCE_AGENT', icon: 'intel', name: 'Agent tổng hợp điều hành', trigger: 'Khi một dự án tăng mức rủi ro, hoặc khi được hỏi.', does: ['Tóm tắt tổng quan dự án và rủi ro của danh mục dự án', 'Chuyển việc chi tiết cho agent chuyên trách phù hợp'], never: 'Chỉ có quyền xem; chạy bằng quyền của người yêu cầu.', level: 'observe' },
      { code: 'PROFIT_PROTECTION_AGENT', icon: 'profit', name: 'Agent bảo vệ lợi nhuận', trigger: 'Khi phát hiện bất thường chi phí mức trung bình hoặc cao.', does: ['Giải thích bất thường dựa trên dữ liệu chi phí, ngân sách', 'Gợi ý hướng xử lý cho người phụ trách'], never: 'Không sửa ngân sách, không tạo hay hủy chứng từ.', level: 'recommend' },
      { code: 'FIELD_AGENT', icon: 'field', name: 'Agent hiện trường', trigger: 'Khi có vấn đề hiện trường mới được ghi nhận.', does: ['Nhận định mức ưu tiên của vấn đề', 'Nhắc các vấn đề / NCR liên quan còn mở, nhật ký hoặc ảnh còn thiếu'], never: 'Không đóng sự cố, không thay đổi dữ liệu hiện trường.', level: 'observe' },
      { code: 'DIGITAL_TWIN_AGENT', icon: 'bim', name: 'Agent mô hình BIM', trigger: 'Khi một phiên bản mô hình IFC xử lý xong.', does: ['Kiểm tra “sức khỏe” mô hình, liên kết bị mất kèm gợi ý', 'Đối chiếu tiến độ 4D, chi phí 5D, khối lượng'], never: 'Không tạo hay gán lại liên kết, không xác nhận khối lượng, chất lượng hay nghiệm thu.', level: 'observe' },
      { code: 'BENCHMARK_AGENT', icon: 'benchmark', name: 'Agent so sánh hiệu quả dự án', trigger: 'Khi bộ chỉ số so sánh được tính lại.', does: ['Cho biết dự án đứng ở đâu so với các dự án tương tự', 'Xếp hạng, rủi ro chi phí, đánh giá nhà cung cấp'], never: 'Không sửa số liệu; kết quả theo đúng quyền của người hỏi.', level: 'observe' },
      { code: 'SUSTAINABILITY_AGENT', icon: 'carbon', name: 'Agent phát thải carbon', trigger: 'Khi số liệu phát thải được tính.', does: ['Tóm tắt phát thải, bất thường, hệ số còn thiếu', 'So sánh phương án vật liệu; luôn nêu giả định và mức đầy đủ dữ liệu'], never: 'Không tạo hệ số, không xác minh số liệu, không tuyên bố đạt chứng nhận xanh.', level: 'observe' },
    ] },
    { title: 'Kinh doanh, đấu thầu & hợp đồng', lead: 'Hỗ trợ đọc nhanh hồ sơ, không thay người quyết định giá.', agents: [
      { code: 'TENDER_AGENT', icon: 'tender', name: 'Agent đấu thầu', trigger: 'Khi gói thầu sắp đến hạn nộp.', does: ['Tóm tắt yêu cầu đã được xác nhận và checklist hồ sơ', 'Xem lại đánh giá Bid / No-Bid, kiểm tra BOQ'], never: 'Không xem được giá; không nộp hồ sơ, không quyết định dự thầu, không xác nhận giá.', level: 'observe' },
      { code: 'CONTRACT_AGENT', icon: 'contract', name: 'Agent hợp đồng', trigger: 'Khi được giao việc hoặc có sự kiện hợp đồng.', does: ['Tóm tắt điều khoản đã được xác nhận', 'Soạn NHÁP hồ sơ khiếu nại / claim dưới dạng đề xuất'], never: 'Không duyệt, không gửi cho đối tác, không ghi nhận đã gửi.', level: 'observe' },
    ] },
    { title: 'Vật tư & mua hàng', lead: 'Bốn agent phối hợp trong quy trình bổ sung tồn kho: từ lúc tồn kho xuống dưới định mức đến đề nghị mua nháp.', agents: [
      { code: 'MATERIAL_AGENT', icon: 'material', name: 'Agent vật tư', trigger: 'Khi tồn kho xuống dưới định mức.', does: ['Lập danh sách vật tư thiếu và số lượng cần mua đến mức đặt hàng lại'], never: 'Chỉ đọc tồn kho và danh mục vật tư.', level: 'observe' },
      { code: 'FINANCE_AGENT', icon: 'budget', name: 'Agent ngân sách', trigger: 'Bước tiếp theo của quy trình bổ sung tồn kho.', does: ['Ước tính giá trị cần mua và kiểm tra còn trong ngân sách dự án hay không'], never: 'Không sửa ngân sách, không duyệt chi.', level: 'observe' },
      { code: 'PROCUREMENT_AGENT', icon: 'purchase', name: 'Agent mua hàng', trigger: 'Khi đã có danh sách thiếu và kết quả kiểm tra ngân sách.', does: ['Tạo đề nghị mua hàng NHÁP', 'Vượt ngân sách thì luôn chuyển người duyệt'], never: 'Không gửi duyệt, không đặt hàng, không thanh toán.', level: 'propose' },
      { code: 'SUPPLIER_AGENT', icon: 'supplier', name: 'Agent nhà cung cấp', trigger: 'Khi một đề nghị mua được gửi.', does: ['So sánh đơn giá ước tính với lịch sử giá và nhà cung cấp đã đăng ký', 'Chỉ gửi khuyến nghị cho người lập đề nghị khi có phát hiện cụ thể'], never: 'Không sửa đề nghị mua, không liên hệ nhà cung cấp, không tiết lộ báo giá của nhà cung cấp này cho nhà cung cấp khác.', level: 'recommend' },
    ] },
    { title: 'Tài chính', lead: 'Cảnh báo sớm về tiền, không bao giờ động vào tiền.', agents: [
      { code: 'FINANCING_AGENT', icon: 'cash', name: 'Agent dòng tiền', trigger: 'Khi dự báo dòng tiền cho thấy thiếu hụt.', does: ['Tóm tắt dòng tiền, vốn lưu động', 'Gợi ý thứ tự ưu tiên thanh toán'], never: 'Không vay vốn, không cam kết tín dụng, không chuyển tiền.', level: 'observe' },
    ] },
  ],

  workflowTitle: 'Ví dụ: tồn kho xuống thấp → đề nghị mua nháp',
  workflowLead: 'Một quy trình mẫu cho thấy các agent phối hợp nhưng quyết định cuối vẫn thuộc về con người.',
  workflow: [
    'Tồn kho xi măng ở kho công trình xuống dưới định mức',
    'Agent vật tư lập danh sách và số lượng cần mua',
    'Agent ngân sách kiểm tra giá trị so với ngân sách dự án',
    'Agent mua hàng tạo đề nghị mua NHÁP – vượt ngân sách thì bắt buộc chờ duyệt',
    'Bộ phận mua hàng nhận thông báo; gửi duyệt, đặt hàng, thanh toán vẫn qua quy trình phê duyệt thông thường',
  ],

  providersTitle: 'ConBase dùng API AI của nhà cung cấp nào?',
  providersLead: 'ConBase không tự xây mô hình ngôn ngữ. Doanh nghiệp chọn một nhà cung cấp, dùng khóa API của chính mình và có thể đổi nhà cung cấp mà không ảnh hưởng dữ liệu.',
  providers: [
    { name: 'OpenAI', models: 'Các mô hình GPT', how: 'Kết nối trực tiếp API của OpenAI.' },
    { name: 'Anthropic', models: 'Các mô hình Claude', how: 'Kết nối trực tiếp API của Anthropic.' },
    { name: 'Azure OpenAI', models: 'Mô hình OpenAI trên hạ tầng Microsoft Azure', how: 'Dùng deployment trong tài khoản Azure của doanh nghiệp.' },
    { name: 'Google Gemini & nhà cung cấp khác', models: 'Gemini và các mô hình có API tương thích OpenAI', how: 'Kết nối qua chế độ “API tương thích” với địa chỉ máy chủ của nhà cung cấp.', note: 'Cần chạy thử trên tài khoản của doanh nghiệp khi triển khai.' },
  ],
  providersNote: 'Khóa API được mã hóa trong cơ sở dữ liệu; doanh nghiệp đặt ngân sách token / chi phí theo tháng và xem chi phí theo agent, theo mô hình. Chi phí sử dụng AI do doanh nghiệp thanh toán trực tiếp cho nhà cung cấp. Khi chưa cấu hình nhà cung cấp, các chức năng AI không gửi dữ liệu ra ngoài.',

  safetyTitle: 'Vì sao có thể yên tâm khi bật AI Agent',
  safety: [
    { title: 'Quyền tối thiểu', text: 'Mỗi agent có danh tính và vai trò riêng, chỉ đọc đúng phần dữ liệu cần thiết – ví dụ agent đấu thầu không xem được giá.' },
    { title: 'Không có “nút nguy hiểm”', text: 'Không agent nào có công cụ phê duyệt, thanh toán, ký, nộp thầu hay vay vốn.' },
    { title: 'Kiểm chứng trước khi tin', text: 'Bộ đánh giá đo độ chính xác, tỷ lệ gọi công cụ đúng và tỷ lệ “bịa” dữ liệu; đạt điểm cũng không tự nâng mức.' },
    { title: 'Dấu vết đầy đủ', text: 'Mỗi lần chạy ghi lại sự kiện, công cụ đã gọi, token, chi phí; có nút dừng khẩn cấp.' },
  ],

  otherTitle: 'Các chức năng AI khác (không phải agent)',
  other: [
    'Trợ lý AI trả lời bằng dữ liệu người hỏi được xem',
    'Đọc hồ sơ mời thầu và hợp đồng: đề xuất yêu cầu, điều khoản kèm trích dẫn nguyên văn và số trang',
    'Tạo báo cáo từ yêu cầu tiếng Việt trong Report Studio',
    'Đề xuất chứng từ nháp (phiếu yêu cầu mua, kế hoạch chi tuần) chờ người xác nhận',
  ],

  notesTitle: 'Lưu ý',
  notes: [
    'Agent được cài ở trạng thái nháp, không tự chạy; doanh nghiệp xem lại vai trò, công cụ và kích hoạt từng agent.',
    'Hiệu quả của agent phụ thuộc vào dữ liệu thật của doanh nghiệp và mô hình AI đã chọn; cần đo lại bằng bộ đánh giá trên dữ liệu của doanh nghiệp trước khi mở rộng.',
    'Giao diện phần mềm hiện bằng tiếng Việt.',
  ],
  backToAi: 'Xem phân hệ Trí tuệ nhân tạo',
  banner: { title: 'Xem chi tiết từng AI Agent', text: '13 agent mẫu: khi nào chạy, làm gì, không bao giờ làm gì, mức tự chủ mặc định – và ConBase dùng API AI của OpenAI, Anthropic (Claude), Azure OpenAI, Google Gemini như thế nào.', cta: 'Xem 13 AI Agent' },

  faqTitle: 'Câu hỏi thường gặp về AI Agent',
  faq: [
    { q: 'Dữ liệu của doanh nghiệp có được gửi cho nhà cung cấp AI không?', a: 'Chỉ phần dữ liệu cần cho từng lần chạy, sau khi đã lọc theo quyền của agent. Doanh nghiệp nên xem chính sách dữ liệu của nhà cung cấp đã chọn (OpenAI, Anthropic, Azure, Google…). Khi chưa cấu hình nhà cung cấp, không có dữ liệu nào được gửi đi.' },
    { q: 'Có dùng được Gemini không?', a: 'Có thể kết nối qua chế độ API tương thích OpenAI mà Google cung cấp. Chúng tôi khuyến nghị chạy thử bộ đánh giá trên tài khoản của doanh nghiệp trước khi dùng chính thức.' },
    { q: 'AI Agent có tự đặt hàng hay chuyển tiền không?', a: 'Không. Mức cao nhất chỉ cho phép tạo chứng từ NHÁP trong giới hạn đã đặt; gửi duyệt, phê duyệt, đặt hàng và thanh toán vẫn do con người thực hiện.' },
    { q: 'Chi phí AI được kiểm soát thế nào?', a: 'Doanh nghiệp đặt giới hạn token và chi phí theo tháng; mỗi agent có giới hạn số lần chạy mỗi giờ; báo cáo chi phí theo agent và theo mô hình.' },
  ],
  detailLabels: agentDetailLabels,
  details: agentDetails,
};

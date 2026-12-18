// Bảng giá / gói thương mại. Phạm vi từng gói đối chiếu với CONBASE_FEATURE_INVENTORY.md:
// 'live' = chức năng đã có trong mã nguồn; 'roadmap' = lộ trình phát triển; 'service' = dịch vụ / hạng mục làm theo dự án, báo giá riêng.
export type PackageKey = 'standard' | 'professional' | 'enterprise' | 'corporate';
export const packageKeys: PackageKey[] = ['standard', 'professional', 'enterprise', 'corporate'];
export type ScopeNote = 'live' | 'roadmap' | 'service';
export interface PackageItem { text: string; note?: ScopeNote }
export interface PackageContent { name: string; tagline: string; audience: string; includesPrev?: string; items: PackageItem[]; cta: string; recommended?: boolean }

export const pricing = {
  metaTitle: 'Bảng giá phần mềm ERP xây dựng On-Premise – ConBase',
  metaDescription: 'Bảng giá ConBase: 4 gói phần mềm ERP xây dựng On-Premise, cấp phép vĩnh viễn, cài trên máy chủ doanh nghiệp. Cấu trúc chi phí minh bạch, nhận báo giá theo nhu cầu.',
  eyebrow: 'Bảng giá',
  title: 'Phần mềm ERP xây dựng On-Premise, cấp phép vĩnh viễn',
  lead: 'Mỗi doanh nghiệp xây dựng có quy mô, mô hình quản trị và quy trình vận hành khác nhau. ConBase xây dựng phương án cấp phép và triển khai phù hợp với nhu cầu thực tế của từng doanh nghiệp.',
  heroPoints: ['Triển khai trên máy chủ của doanh nghiệp', 'Cấp quyền sử dụng vĩnh viễn theo hợp đồng', 'Không bắt buộc thuê bao SaaS hằng tháng'],
  ctaQuote: 'Nhận báo giá',
  ctaConsult: 'Đăng ký tư vấn',
  ctaDemo: 'Đặt lịch Demo',
  ctaExpert: 'Trao đổi với chuyên gia',

  modelEyebrow: 'Mô hình thương mại',
  modelTitle: 'On-Premise – Perpetual License',
  modelLead: 'ConBase được cung cấp theo mô hình cấp phép vĩnh viễn và cài đặt trên hạ tầng của doanh nghiệp, kèm dịch vụ triển khai, đào tạo và bảo trì.',
  model: [
    { title: 'Triển khai On-Premise', text: 'Cài đặt trên máy chủ của doanh nghiệp (Windows Server + IIS hoặc hạ tầng tương đương, SQL Server 2019+).' },
    { title: 'Cấp phép vĩnh viễn', text: 'Quyền sử dụng phần mềm không giới hạn thời gian, trong phạm vi phân hệ, công ty và người dùng ghi trong hợp đồng.' },
    { title: 'Không bắt buộc thuê bao', text: 'Không bán theo hình thức thuê bao SaaS bắt buộc hằng tháng.' },
    { title: 'Doanh nghiệp chủ động dữ liệu', text: 'Doanh nghiệp quản lý hạ tầng, sao lưu và dữ liệu theo kiến trúc triển khai đã thống nhất.' },
    { title: 'Triển khai & chuyển giao', text: 'Khảo sát, cài đặt, cấu hình, chuyển đổi dữ liệu, đào tạo và chuyển giao tài liệu.' },
    { title: 'Bảo trì & hỗ trợ', text: 'Bảo trì hằng năm, hỗ trợ kỹ thuật và cập nhật theo phạm vi hợp đồng.' },
  ],
  modelNote: 'Quyền sử dụng phần mềm không bao gồm quyền sở hữu hay chuyển giao mã nguồn, trừ khi hợp đồng có điều khoản riêng về việc này.',

  packagesEyebrow: 'Các gói giải pháp',
  packagesTitle: '4 gói ConBase theo quy mô và mô hình quản trị',
  packagesLead: 'Giá không công khai cố định: mỗi phương án được báo giá theo phạm vi phân hệ, số công ty, số người dùng và mức độ triển khai.',
  priceLabel: 'Liên hệ báo giá',
  recommended: 'Khuyến nghị',
  scopeNotes: { live: 'Có sẵn', roadmap: 'Lộ trình', service: 'Theo dự án' } as Record<ScopeNote, string>,
  scopeLegend: '“Lộ trình”: chức năng đang trong lộ trình phát triển, chưa có trong phiên bản hiện tại. “Theo dự án”: hạng mục tùy chỉnh, tích hợp hoặc dịch vụ, được báo giá theo phạm vi.',
  packages: {
    standard: {
      name: 'ConBase Standard', tagline: 'Chuẩn hóa quản trị',
      audience: 'Doanh nghiệp xây dựng vừa và nhỏ muốn chuẩn hóa quy trình quản trị.',
      items: [
        { text: 'Quản lý doanh nghiệp: công ty, chi nhánh, phòng ban, người dùng' },
        { text: 'Quản lý dự án: thông tin dự án, thành viên, WBS' },
        { text: 'Quản lý hồ sơ dự án có phiên bản' },
        { text: 'Tiến độ cơ bản theo WBS và khối lượng đã xác nhận' },
        { text: 'Quản lý vật tư cơ bản: danh mục, nhập – xuất kho' },
        { text: 'Báo cáo tổng hợp' },
        { text: 'Dashboard quản trị cơ bản' },
        { text: 'Quản lý công việc dự án', note: 'roadmap' },
      ],
      cta: 'Đăng ký tư vấn',
    },
    professional: {
      name: 'ConBase Professional', tagline: 'Kiểm soát nghiệp vụ chuyên sâu', recommended: true,
      audience: 'Doanh nghiệp xây dựng có nhiều dự án và nhu cầu kiểm soát nghiệp vụ chuyên sâu.',
      includesPrev: 'Toàn bộ Standard, mở rộng:',
      items: [
        { text: 'Quản lý đấu thầu' },
        { text: 'Quản lý dự toán' },
        { text: 'Thư viện định mức và đơn giá của doanh nghiệp' },
        { text: 'Quản lý thi công: nhật ký, nghiệm thu, chất lượng, an toàn' },
        { text: 'Quản lý mua hàng và nhà cung cấp' },
        { text: 'Quản lý hợp đồng' },
        { text: 'Quản lý kho và vật tư' },
        { text: 'Quản lý chi phí và ngân sách' },
        { text: 'Báo cáo quản trị nâng cao (Report Studio)' },
      ],
      cta: 'Nhận báo giá',
    },
    enterprise: {
      name: 'ConBase Enterprise', tagline: 'Tổng thầu và nhiều dự án lớn',
      audience: 'Tổng thầu xây dựng và doanh nghiệp quản lý nhiều dự án quy mô lớn.',
      includesPrev: 'Toàn bộ Professional, mở rộng theo nhu cầu:',
      items: [
        { text: 'Quản trị nhiều dự án, nhiều công trình' },
        { text: 'Cơ cấu nhiều phòng ban, chi nhánh' },
        { text: 'Phân quyền chuyên sâu: vai trò, quyền chi tiết, phạm vi dữ liệu' },
        { text: 'Kiểm soát chi phí theo WBS – CBS' },
        { text: 'Ngân sách – Cam kết – Thực tế – Dự báo – Quyết toán' },
        { text: 'Quản lý thầu phụ và cổng nhà cung cấp' },
        { text: 'Báo cáo quản trị đa chiều' },
        { text: 'Tùy chỉnh quy trình phê duyệt' },
        { text: 'Tích hợp API với hệ thống khác', note: 'service' },
        { text: 'Hỗ trợ triển khai theo mô hình doanh nghiệp', note: 'service' },
      ],
      cta: 'Tư vấn giải pháp Enterprise',
    },
    corporate: {
      name: 'ConBase Corporate', tagline: 'Tập đoàn, nhiều pháp nhân',
      audience: 'Tập đoàn xây dựng, tổng công ty, doanh nghiệp có nhiều pháp nhân hoặc mô hình quản trị phức tạp.',
      includesPrev: 'Hệ sinh thái ConBase theo phạm vi lựa chọn:',
      items: [
        { text: 'Quản trị đa công ty, đa chi nhánh' },
        { text: 'Phân quyền đa cấp theo công ty, chi nhánh, dự án' },
        { text: 'Quy trình phê duyệt tùy chỉnh' },
        { text: 'Hợp nhất dữ liệu quản trị và dashboard tập đoàn', note: 'service' },
        { text: 'Tích hợp ERP, HRM, CRM và hệ thống khác', note: 'service' },
        { text: 'Tùy chỉnh nghiệp vụ chuyên sâu', note: 'service' },
        { text: 'Phương án triển khai riêng, đào tạo và chuyển giao', note: 'service' },
        { text: 'SLA hỗ trợ theo thỏa thuận', note: 'service' },
      ],
      cta: 'Liên hệ tư vấn Corporate',
    },
  } as Record<PackageKey, PackageContent>,
  addonsNote: 'Các phân hệ Tài chính – kế toán, AI, BIM / Digital Twin, Carbon / ESG và cổng chủ đầu tư được tư vấn và cấp phép theo phạm vi lựa chọn của từng doanh nghiệp.',

  compareEyebrow: 'So sánh',
  compareTitle: 'So sánh các gói ConBase',
  compareCriterion: 'Tiêu chí',
  compare: [
    ['Quản lý dự án', 'Theo gói', 'Theo gói', 'Nâng cao', 'Đa công ty'],
    ['Dự toán', 'Theo phạm vi', 'Chuyên sâu', 'Chuyên sâu', 'Tùy chỉnh'],
    ['Thi công', 'Cơ bản', 'Đầy đủ theo phạm vi', 'Nâng cao', 'Tùy chỉnh'],
    ['Mua hàng', 'Cơ bản', 'Đầy đủ theo phạm vi', 'Nâng cao', 'Tùy chỉnh'],
    ['Quản lý chi phí', 'Cơ bản', 'Chuyên sâu', 'WBS / CBS', 'Hợp nhất'],
    ['Báo cáo', 'Cơ bản', 'Nâng cao', 'Đa chiều', 'Tập đoàn'],
    ['Phân quyền', 'Cơ bản', 'Nâng cao', 'Chuyên sâu', 'Đa cấp'],
    ['Tích hợp API', 'Theo báo giá', 'Theo báo giá', 'Có thể mở rộng', 'Theo thiết kế'],
    ['Tùy chỉnh', 'Theo báo giá', 'Theo báo giá', 'Theo báo giá', 'Theo dự án'],
    ['Triển khai', 'On-Premise', 'On-Premise', 'On-Premise', 'On-Premise'],
  ] as [string, string, string, string, string][],
  compareNote: 'Phạm vi chính xác của từng gói được xác định trong phương án và hợp đồng sau khi khảo sát nhu cầu.',

  costEyebrow: 'Cấu trúc chi phí',
  costTitle: 'Chi phí được tách bạch theo từng hạng mục',
  costLead: 'Phí cấp phép vĩnh viễn được tách riêng khỏi chi phí triển khai, tùy chỉnh và bảo trì hằng năm, để doanh nghiệp biết rõ mình trả cho điều gì.',
  cost: [
    { code: 'A', title: 'Cấp phép phần mềm vĩnh viễn', en: 'Perpetual Software License', items: ['Phí cấp quyền sử dụng phần mềm vĩnh viễn', 'Phạm vi phân hệ được cấp phép', 'Phạm vi công ty và người dùng theo hợp đồng'] },
    { code: 'B', title: 'Dịch vụ triển khai', en: 'Implementation Services', items: ['Khảo sát nghiệp vụ', 'Cài đặt hệ thống', 'Cấu hình', 'Thiết lập quy trình', 'Chuyển đổi dữ liệu', 'Kiểm thử và nghiệm thu'] },
    { code: 'C', title: 'Tùy chỉnh & tích hợp', en: 'Customization & Integration', items: ['Tùy chỉnh nghiệp vụ', 'Phát triển bổ sung', 'Tích hợp API', 'Kết nối hệ thống bên ngoài'] },
    { code: 'D', title: 'Đào tạo & chuyển giao', en: 'Training & Handover', items: ['Đào tạo quản trị hệ thống', 'Đào tạo người dùng', 'Chuyển giao tài liệu'] },
    { code: 'E', title: 'Bảo trì & hỗ trợ', en: 'Maintenance & Support', items: ['Bảo trì hệ thống', 'Hỗ trợ kỹ thuật', 'Cập nhật và nâng cấp theo phạm vi hợp đồng', 'SLA hỗ trợ'] },
  ],
  costNotes: [
    'Nâng cấp phiên bản lớn và phát triển tính năng mới chỉ được thực hiện khi có thỏa thuận trong hợp đồng.',
    'Chi phí hạ tầng (máy chủ, hệ điều hành, cơ sở dữ liệu) thuộc hạ tầng của doanh nghiệp và không nằm trong phí cấp phép ConBase.',
  ],

  faqTitle: 'Câu hỏi thường gặp về bảng giá',
  faq: [
    { q: 'Vì sao ConBase không công khai giá cố định?', a: 'Chi phí phụ thuộc vào số phân hệ, số công ty và người dùng, mức độ chuyển đổi dữ liệu, tùy chỉnh và tích hợp. ConBase báo giá sau khi tìm hiểu nhu cầu để phương án sát với thực tế của doanh nghiệp.' },
    { q: 'Cấp phép vĩnh viễn nghĩa là gì?', a: 'Doanh nghiệp được quyền sử dụng phần mềm không giới hạn thời gian trong phạm vi phân hệ, công ty và người dùng ghi trong hợp đồng. Quyền sử dụng không đồng nghĩa với quyền sở hữu mã nguồn, trừ khi hợp đồng quy định riêng.' },
    { q: 'Có bắt buộc trả phí thuê bao hằng tháng không?', a: 'Không. ConBase không bán theo hình thức thuê bao SaaS bắt buộc hằng tháng. Phí bảo trì và hỗ trợ hằng năm được thỏa thuận riêng theo phạm vi hợp đồng.' },
    { q: 'Phần mềm được cài ở đâu?', a: 'Trên máy chủ của doanh nghiệp (Windows Server + IIS hoặc hạ tầng tương đương, SQL Server 2019+). Doanh nghiệp chủ động quản lý hạ tầng và dữ liệu theo kiến trúc triển khai đã thống nhất.' },
    { q: 'Có thể bắt đầu với một gói rồi mở rộng sau không?', a: 'Có thể mở rộng phạm vi cấp phép (thêm phân hệ, công ty, người dùng) bằng phụ lục hoặc hợp đồng bổ sung. Phạm vi và chi phí mở rộng được báo giá tại thời điểm mở rộng.' },
  ],

  finalTitle: 'Bạn chưa biết gói nào phù hợp với doanh nghiệp?',
  finalText: 'Hãy để chuyên gia ConBase khảo sát quy trình và tư vấn giải pháp phù hợp.',
  finalCta: 'Đăng ký tư vấn miễn phí',
  finalNote: 'Buổi trao đổi tư vấn ban đầu không tính phí. Khảo sát chi tiết tại doanh nghiệp và triển khai được thực hiện theo phương án đã thống nhất.',

  quote: {
    metaTitle: 'Nhận báo giá ConBase Construction ERP On-Premise',
    metaDescription: 'Gửi yêu cầu báo giá phần mềm ERP xây dựng ConBase: chọn gói Standard, Professional, Enterprise hoặc Corporate; chuyên gia ConBase sẽ liên hệ khảo sát nhu cầu.',
    eyebrow: 'Nhận báo giá',
    title: 'Nhận báo giá ConBase',
    lead: 'Cho chúng tôi biết quy mô và nhu cầu của doanh nghiệp. Đội ngũ chuyên gia sẽ liên hệ để khảo sát và xây dựng phương án cấp phép, triển khai phù hợp.',
    submit: 'GỬI YÊU CẦU BÁO GIÁ',
    aside: ['Phương án cấp phép theo phân hệ, công ty và người dùng', 'Chi phí tách bạch: cấp phép, triển khai, tùy chỉnh, bảo trì', 'Demo trên hệ thống ConBase thực tế', 'Không ràng buộc, không chia sẻ thông tin cho bên thứ ba'],
    thanksTitle: 'Cảm ơn Quý doanh nghiệp đã quan tâm đến ConBase.',
    thanksText: 'Đội ngũ chuyên gia sẽ liên hệ để khảo sát nhu cầu và xây dựng phương án triển khai phù hợp.',
  },
};
export type PricingContent = typeof pricing;

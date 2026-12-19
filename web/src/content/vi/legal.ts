export interface LegalSection { title: string; paragraphs?: string[]; items?: string[] }

export const legal = {
  metaTitle: 'Chính sách bảo mật và bảo vệ dữ liệu cá nhân | ConBase',
  metaDescription: 'Cách ConBase / xFlow AI thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân bạn cung cấp qua website conbase.vn, theo Nghị định 13/2023/NĐ-CP.',
  title: 'Chính sách bảo mật và bảo vệ dữ liệu cá nhân',
  updatedLabel: 'Phiên bản',
  intro: 'Chính sách này giải thích cách xFlow AI – đơn vị phát triển ConBase – xử lý dữ liệu cá nhân bạn cung cấp khi sử dụng website này, phù hợp với Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân và các quy định pháp luật Việt Nam liên quan.',
  sections: [
    { title: '1. Bên kiểm soát và xử lý dữ liệu', paragraphs: ['Công ty TNHH Công nghệ xFlow (xFlow AI) – mã số thuế 0319263941, trụ sở: Số 19, Đường số 32, Khu đô thị Rio Vista, Phường Phước Long, TP. Hồ Chí Minh – là đơn vị phát triển và cung cấp ConBase, đồng thời là bên kiểm soát và xử lý dữ liệu cá nhân thu thập qua website này.'] },
    { title: '2. Dữ liệu chúng tôi thu thập', items: [
      'Dữ liệu bạn chủ động nhập vào biểu mẫu đăng ký tư vấn / đặt lịch demo / nhận báo giá: họ tên, tên doanh nghiệp, chức vụ, số điện thoại, email, ngành nghề, quy mô, số dự án, số pháp nhân, gói quan tâm, phân hệ quan tâm, nhu cầu, thời gian mong muốn liên hệ.',
      'Biểu mẫu “Gọi lại cho tôi”: chỉ họ tên và số điện thoại.',
      'Biểu mẫu tải tài liệu: họ tên, email công việc, tên doanh nghiệp và tài liệu bạn chọn tải.',
      'Câu trả lời trong công cụ gợi ý gói (bảng giá) chỉ được xử lý trên trình duyệt của bạn, không gửi về máy chủ, trừ khi bạn tiếp tục gửi biểu mẫu nhận báo giá.',
      'Dữ liệu kỹ thuật kèm theo yêu cầu: thời điểm gửi, trang gửi biểu mẫu, nguồn truy cập và tham số chiến dịch (UTM), ngôn ngữ, trình duyệt. Địa chỉ IP chỉ được lưu dưới dạng mã băm một chiều để chống spam, không lưu IP gốc.',
      'Bằng chứng đồng ý: phiên bản chính sách bạn đã đồng ý và thời điểm đồng ý.',
      'Nếu doanh nghiệp bật công cụ phân tích (Google Analytics, Google Tag Manager, Meta Pixel), các công cụ này có thể dùng cookie để thống kê lượt truy cập theo chính sách của nhà cung cấp tương ứng.',
    ] },
    { title: '3. Mục đích xử lý', items: [
      'Liên hệ tư vấn, sắp xếp buổi demo và trả lời yêu cầu của bạn.',
      'Gửi email xác nhận đã nhận yêu cầu (khi bạn cung cấp email) và cung cấp tài liệu bạn yêu cầu tải.',
      'Gọi lại theo yêu cầu “Gọi lại cho tôi”.',
      'Quản lý quá trình tư vấn nội bộ (trạng thái, người phụ trách, lịch sử liên hệ, mức ưu tiên được tính tự động từ loại yêu cầu, gói, quy mô, số pháp nhân và số dự án bạn khai báo – không dùng để ra quyết định có hệ quả pháp lý đối với bạn).',
      'Thống kê hiệu quả kênh tiếp thị ở dạng tổng hợp.',
      'Chống spam và lạm dụng biểu mẫu.',
    ], paragraphs: ['Chúng tôi không bán, cho thuê hay chia sẻ dữ liệu cá nhân của bạn cho bên thứ ba vì mục đích tiếp thị.'] },
    { title: '4. Cơ sở xử lý', paragraphs: ['Dữ liệu được xử lý trên cơ sở sự đồng ý của bạn, thể hiện bằng việc đánh dấu ô đồng ý trước khi gửi biểu mẫu. Không đánh dấu thì biểu mẫu không được gửi.'] },
    { title: '5. Thời gian lưu trữ', paragraphs: ['Dữ liệu yêu cầu tư vấn được lưu trong thời gian cần thiết để phục vụ mục đích nêu trên và tối đa 24 tháng kể từ lần liên hệ cuối, trừ khi bạn yêu cầu xóa sớm hơn hoặc pháp luật yêu cầu lưu lâu hơn.'] },
    { title: '6. Bảo mật dữ liệu', items: [
      'Truyền dữ liệu qua kết nối mã hóa HTTPS.',
      'Dữ liệu lưu trong cơ sở dữ liệu nội bộ; chỉ nhân sự được cấp quyền mới truy cập qua trang quản trị có xác thực.',
      'Không lưu thông tin nhạy cảm trên trình duyệt; mọi thao tác quản trị được ghi nhật ký.',
      'Chỉ tài khoản quản trị viên (ADMIN) được xuất danh sách yêu cầu ra tệp CSV phục vụ công việc nội bộ; mỗi lần xuất được ghi nhật ký. Tệp xuất phải được bảo quản như dữ liệu nội bộ và xóa khi hết mục đích sử dụng.',
    ] },
    { title: '7. Quyền của bạn', items: [
      'Được biết về việc xử lý dữ liệu; truy cập, chỉnh sửa dữ liệu của mình.',
      'Rút lại sự đồng ý; yêu cầu xóa, hạn chế xử lý dữ liệu.',
      'Phản đối xử lý dữ liệu; khiếu nại, tố cáo theo quy định pháp luật.',
    ], paragraphs: ['Việc rút lại sự đồng ý không ảnh hưởng đến tính hợp pháp của việc xử lý đã thực hiện trước đó.'] },
    { title: '8. Liên hệ', paragraphs: ['Để thực hiện các quyền trên hoặc đặt câu hỏi về chính sách này, vui lòng gửi yêu cầu qua biểu mẫu đăng ký tư vấn (ghi rõ “Yêu cầu về dữ liệu cá nhân” trong phần nhu cầu) hoặc qua kênh liên hệ được công bố ở chân trang. Chúng tôi sẽ phản hồi trong thời hạn pháp luật quy định.'] },
    { title: '9. Thay đổi chính sách', paragraphs: ['Khi chính sách thay đổi, phiên bản mới sẽ được đăng tại trang này. Mỗi yêu cầu tư vấn lưu kèm phiên bản chính sách tại thời điểm bạn đồng ý.'] },
  ] as LegalSection[],
};
export type LegalContent = typeof legal;

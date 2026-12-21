// Trang “Tài liệu miễn phí”: nội dung các checklist tải về (được dựng thành PDF có thương hiệu).
// Nội dung mang tính thực hành, không quảng cáo; dòng nhắc đến ConBase trong `note` chỉ nêu chức năng có trong CONBASE_FEATURE_INVENTORY.md.
export const resources = {
  metaTitle: 'Tài liệu miễn phí cho doanh nghiệp xây dựng | ConBase',
  metaDescription: 'Xem catalog ConBase Construction ERP và tải miễn phí checklist kiểm soát chi phí dự án xây dựng theo WBS – CBS và checklist chuẩn bị triển khai ERP, viết riêng cho doanh nghiệp xây dựng Việt Nam.',
  eyebrow: 'Tài liệu',
  title: 'Tài liệu miễn phí cho doanh nghiệp xây dựng',
  lead: 'Các checklist thực hành, đúc kết từ nghiệp vụ quản lý chi phí và triển khai hệ thống tại doanh nghiệp xây dựng. Dùng được ngay, dù bạn đang quản lý bằng Excel hay bằng phần mềm.',

  items: {
    'cost-control-checklist': {
      title: 'Checklist kiểm soát chi phí dự án xây dựng theo WBS – CBS',
      summary: '42 đầu việc trong 7 nhóm, từ dựng cấu trúc WBS – CBS, lập ngân sách, ghi nhận cam kết đến dự báo và quyết toán – để biết dự án lãi lỗ trước khi quá muộn.',
      intro: 'Phần lớn chi phí vượt dự kiến không đến từ một sai lầm lớn, mà từ nhiều khoản nhỏ không được gắn đúng chỗ hoặc ghi nhận quá muộn. Checklist này giúp ban điều hành, QS và kế toán rà lại cách đang kiểm soát chi phí từng dự án. Đánh dấu những mục đã làm và ưu tiên xử lý các mục còn trống.',
      sections: [
        {
          title: '1. Cấu trúc WBS – CBS',
          items: [
            'Mỗi dự án có một WBS thống nhất, chia đến cấp đủ để giao trách nhiệm và đo được khối lượng.',
            'Có bộ mã chi phí (CBS) dùng chung toàn công ty, tách vật liệu, nhân công, máy, thầu phụ, chi phí chung.',
            'Mỗi khoản chi đều gắn được với một mục WBS và một mã chi phí; không còn nhóm “chi khác” không rõ nguồn.',
            'Đã quy định ai được tạo, sửa mã WBS / CBS và quy tắc đặt mã.',
            'Đã thống nhất cách phân bổ chi phí chung công trường (lán trại, điện nước, bộ máy chỉ huy) cho các hạng mục.',
            'Có bảng liên kết giữa BOQ hợp đồng với chủ đầu tư và WBS thi công nội bộ.',
          ],
        },
        {
          title: '2. Ngân sách',
          items: [
            'Ngân sách được lập từ dự toán thi công nội bộ, không lấy nguyên giá trị hợp đồng làm ngân sách.',
            'Mỗi dòng ngân sách nằm ở giao điểm WBS × mã chi phí, có khối lượng và đơn giá.',
            'Ngân sách gốc đã được duyệt và khóa; mọi điều chỉnh tạo phiên bản mới, ghi rõ lý do.',
            'Có lãi kế hoạch hoặc chi phí mục tiêu, và ban giám đốc biết rõ con số này.',
            'Ngân sách được phân kỳ theo tháng để so với tiến độ và dòng tiền.',
            'Có khoản dự phòng riêng, không “giấu” dự phòng trong đơn giá của từng dòng.',
          ],
        },
        {
          title: '3. Cam kết (hợp đồng, đơn hàng)',
          items: [
            'Hợp đồng thầu phụ, đơn hàng vật tư, hợp đồng thuê máy được ghi nhận là cam kết ngay khi ký, không đợi hóa đơn.',
            'Trước khi ký, người duyệt thấy ngân sách còn lại của mục WBS / mã chi phí liên quan.',
            'Có ngưỡng phê duyệt theo giá trị, và người duyệt không trùng với người đề xuất.',
            'Phụ lục, phát sinh với thầu phụ và nhà cung cấp được cập nhật ngay vào giá trị cam kết.',
            'Các gói mua lớn có so sánh báo giá từ nhiều nhà cung cấp và lưu lại lý do chọn.',
            'Đơn hàng, phiếu nhập kho và hóa đơn được đối chiếu với nhau trước khi thanh toán.',
          ],
        },
        {
          title: '4. Chi phí thực tế',
          items: [
            'Vật tư được tính vào chi phí dự án khi xuất cho công trình, đúng mục WBS – không phải lúc mua về kho tổng.',
            'Chi phí nhân công và máy thi công được tập hợp theo dự án và theo kỳ.',
            'Tạm ứng cho đội thi công, thầu phụ được theo dõi riêng và hoàn ứng đúng hạn.',
            'Chi phí chung công trường được phân bổ định kỳ theo quy tắc đã thống nhất.',
            'Hóa đơn được kiểm tra trùng (cùng nhà cung cấp, cùng số tiền, ngày gần nhau) trước khi ghi nhận.',
            'Chi phí được khóa theo kỳ; sửa số sau khi khóa phải có phê duyệt và lý do.',
          ],
        },
        {
          title: '5. Đối chiếu tiến độ và chi phí',
          items: [
            'Khối lượng hoàn thành được người thứ hai xác nhận, không chỉ dựa vào báo cáo tự khai.',
            'Hằng tháng so % chi phí đã dùng với % khối lượng hoàn thành của từng hạng mục chính.',
            'Vật tư tiêu hao thực tế được so với định mức trong dự toán đã duyệt.',
            'Khối lượng phát sinh được ghi nhận tách riêng, kèm căn cứ (chỉ thị, biên bản hiện trường).',
            'Hồ sơ nghiệm thu với chủ đầu tư được lập kịp thời theo khối lượng đã xác nhận.',
            'Hạng mục lệch lớn đều có ghi nguyên nhân và người chịu trách nhiệm xử lý.',
          ],
        },
        {
          title: '6. Dự báo và cảnh báo',
          items: [
            'Mỗi tháng cập nhật dự báo chi phí khi hoàn thành (EAC) cho từng hạng mục chính.',
            'Dự báo ghi rõ phương pháp: theo cam kết, theo ngân sách còn lại hay theo hiệu suất chi phí.',
            'Đã định ngưỡng cảnh báo vượt ngân sách và người nhận cảnh báo.',
            'Có ước tính tác động của chậm tiến độ lên chi phí gián tiếp (bộ máy, máy móc, lán trại).',
            'Lợi nhuận dự án được trình bày tách bạch: số thực tế, số kế hoạch và số dự báo.',
            'Dự báo dòng tiền dự án được cập nhật cùng lúc với dự báo chi phí.',
          ],
        },
        {
          title: '7. Báo cáo và quyết toán',
          items: [
            'Báo cáo chi phí dự án hằng tháng có đủ: ngân sách, cam kết, thực tế, dự báo và chênh lệch.',
            'Bộ phận dự án và kế toán dùng chung một nguồn số liệu, không mỗi bên một bảng.',
            'Có buổi rà soát chi phí định kỳ giữa chỉ huy trưởng, QS và kế toán.',
            'Hạng mục hoàn thành được quyết toán chi phí và khóa, không cho ghi nhận thêm.',
            'Công nợ thầu phụ, nhà cung cấp được đối chiếu, xác nhận trước khi quyết toán hợp đồng.',
            'Đơn giá thực tế, tỷ lệ hao hụt được lưu lại để dùng cho dự toán các dự án sau.',
          ],
        },
      ],
      note: 'Checklist dùng được với Excel lẫn phần mềm. Nếu còn nhiều mục trống, hãy bắt đầu từ cấu trúc WBS – CBS và việc ghi nhận cam kết. Một hệ thống ERP như ConBase có thể giữ ngân sách, cam kết, thực tế và dự báo trên cùng ma trận WBS × mã chi phí.',
    },
    'erp-readiness-checklist': {
      title: 'Checklist chuẩn bị triển khai ERP cho doanh nghiệp xây dựng',
      summary: '42 đầu việc trong 7 nhóm: mục tiêu, đội dự án, quy trình, dữ liệu danh mục, số dư đầu kỳ, hạ tầng – bảo mật và đào tạo – để triển khai ERP không bị bỏ dở giữa chừng.',
      intro: 'Dự án ERP thường gặp khó không phải vì phần mềm, mà vì thiếu người chủ trì, dữ liệu chưa sạch và quy trình chưa thống nhất. Checklist này giúp doanh nghiệp xây dựng tự đánh giá mức độ sẵn sàng trước khi chọn và triển khai hệ thống. Mục nào còn trống nên có người phụ trách và hạn hoàn thành.',
      sections: [
        {
          title: '1. Mục tiêu và phạm vi',
          items: [
            'Đã viết ra 3–5 vấn đề cụ thể cần giải quyết (ví dụ: chỉ biết dự án lãi lỗ khi quyết toán).',
            'Mỗi mục tiêu có thước đo kiểm chứng được (thời gian lập báo cáo tháng, số khoản chi chưa gắn mã…).',
            'Đã chọn các phân hệ cho giai đoạn 1 và ghi rõ những gì để giai đoạn sau.',
            'Đã xác định công ty, chi nhánh, dự án nào đưa vào hệ thống trước.',
            'Đã liệt kê phần mềm đang dùng (kế toán, nhân sự, chấm công…) và quyết định giữ, thay hay kết nối.',
            'Ngân sách triển khai tính cả hạ tầng, đào tạo, chuyển đổi dữ liệu và thời gian của nhân sự nội bộ.',
          ],
        },
        {
          title: '2. Người chủ trì và đội dự án',
          items: [
            'Có một thành viên ban giám đốc bảo trợ, đủ thẩm quyền quyết khi các phòng bất đồng.',
            'Có trưởng dự án nội bộ được dành thời gian thực sự, không chỉ “kiêm nhiệm khi rảnh”.',
            'Mỗi bộ phận (dự toán, mua hàng, kho, kế toán, công trường) cử một đầu mối am hiểu nghiệp vụ.',
            'Kế toán trưởng tham gia từ đầu, nhất là phần hệ thống tài khoản và hạch toán tự động.',
            'Đã thống nhất lịch họp, cách ra quyết định và nơi ghi nhận yêu cầu thay đổi.',
            'Lịch triển khai đã tránh các giai đoạn cao điểm như quyết toán năm, bàn giao công trình lớn.',
          ],
        },
        {
          title: '3. Quy trình',
          items: [
            'Đã vẽ quy trình hiện tại cho luồng chính: đề nghị mua → duyệt → đặt hàng → nhập kho → thanh toán.',
            'Đã thống nhất quy trình mới, bỏ bước trùng lặp thay vì đưa nguyên thói quen cũ lên phần mềm.',
            'Có ma trận phê duyệt: loại chứng từ, ngưỡng giá trị, người duyệt, người được ủy quyền.',
            'Đã xác định ai được xem giá vốn, lãi dự án và số liệu tài chính.',
            'Đã có quy tắc ghi nhận chi phí vào WBS và mã chi phí, áp dụng cho mọi dự án.',
            'Đã gom các mẫu biểu bắt buộc theo hợp đồng và theo yêu cầu chủ đầu tư để đối chiếu.',
          ],
        },
        {
          title: '4. Dữ liệu danh mục',
          items: [
            'Danh mục đối tác (chủ đầu tư, nhà cung cấp, thầu phụ) đã gộp trùng, có mã số thuế và tài khoản ngân hàng.',
            'Danh mục vật tư có mã thống nhất, đơn vị tính chuẩn và hệ số quy đổi đơn vị.',
            'Bộ mã chi phí (CBS) và mẫu WBS đã được duyệt.',
            'Danh sách kho (kho tổng, kho công trường) và người phụ trách từng kho đã chốt.',
            'Bộ định mức, đơn giá dùng cho dự toán có file nguồn chính thức và đã kiểm tra còn hiệu lực.',
            'Danh sách người dùng, vai trò, phòng ban, chi nhánh đã sẵn sàng.',
          ],
        },
        {
          title: '5. Số dư đầu kỳ',
          items: [
            'Đã chọn ngày chuyển đổi, thường là đầu tháng hoặc đầu quý.',
            'Công nợ phải thu, phải trả theo từng đối tác và hợp đồng đã được đối chiếu.',
            'Tồn kho từng kho đã được kiểm kê thực tế tại ngày chuyển đổi.',
            'Hợp đồng đang thực hiện có đủ giá trị, phần đã nghiệm thu, đã thanh toán, tạm ứng và bảo lãnh còn hiệu lực.',
            'Ngân sách còn lại và chi phí lũy kế của từng dự án đang thi công đã được chốt.',
            'Số dư tài khoản kế toán đầu kỳ đã được kế toán trưởng xác nhận.',
          ],
        },
        {
          title: '6. Hạ tầng và bảo mật',
          items: [
            'Máy chủ đáp ứng cấu hình khuyến nghị (hệ điều hành, cơ sở dữ liệu) và có người quản trị rõ ràng.',
            'Có lịch sao lưu tự động, bản sao lưu đặt ở vị trí khác, và đã thử khôi phục thành công.',
            'Truy cập từ công trường hoặc khi đi công tác đi qua kênh an toàn, có mã hóa HTTPS.',
            'Bật xác thực nhiều lớp cho tài khoản quản trị và tài khoản duyệt chi.',
            'Có quy trình cấp và thu hồi tài khoản khi nhân sự vào làm, chuyển bộ phận hoặc nghỉ việc.',
            'Đã rà soát yêu cầu bảo vệ dữ liệu cá nhân theo quy định hiện hành, có tư vấn chuyên môn khi cần.',
          ],
        },
        {
          title: '7. Đào tạo và vận hành chính thức',
          items: [
            'Đào tạo theo vai trò, trên dữ liệu thật của doanh nghiệp thay vì chỉ dữ liệu mẫu.',
            'Có hướng dẫn ngắn cho từng nghiệp vụ dùng hằng ngày.',
            'Đã chạy thử một dự án đủ một vòng nghiệp vụ trước khi mở rộng.',
            'Thời gian chạy song song với cách làm cũ có giới hạn và tiêu chí đối chiếu rõ ràng.',
            'Đã chốt ngày ngừng cập nhật file cũ và thông báo tới toàn công ty.',
            'Có đầu mối hỗ trợ và cách xử lý vướng mắc trong những tuần đầu vận hành.',
          ],
        },
      ],
      note: 'Không cần hoàn tất mọi mục trước khi bắt đầu, nhưng người chủ trì, dữ liệu danh mục và sao lưu nên được xử lý sớm. Với hệ thống cài trên máy chủ của doanh nghiệp như ConBase, hạ tầng và sao lưu do doanh nghiệp chủ động.',
    },
  },
};

export type ResourcesContent = typeof resources;

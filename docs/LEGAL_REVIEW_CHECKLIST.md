# Checklist rà soát pháp lý (dành cho luật sư / bộ phận pháp chế)

Tài liệu này liệt kê các điểm trên website cần người có chuyên môn pháp lý xác nhận **trước khi chạy production**. Đội phát triển đã soạn nội dung theo hướng thận trọng, nhưng **chưa có ý kiến pháp lý chính thức**.

## 1. Bảo vệ dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP và văn bản liên quan còn hiệu lực)

- [ ] Chính sách bảo mật (`/vi/chinh-sach-bao-mat`, `/en/privacy-policy`, phiên bản `2026-12-v2`) đúng tên, địa chỉ và tư cách pháp lý của bên kiểm soát dữ liệu (xFlow AI).
- [ ] Danh mục dữ liệu thu thập khớp thực tế của 5 biểu mẫu:
  - tư vấn;
  - demo;
  - nhận báo giá (thêm gói, số pháp nhân);
  - gọi lại (chỉ tên + điện thoại);
  - tải tài liệu (tên, email, công ty).
- [ ] Nội dung ô đồng ý ở từng biểu mẫu đủ cụ thể. Biểu mẫu tải tài liệu có ghi "có thể liên hệ tư vấn". Cần xác nhận cách diễn đạt này đủ để dùng cho mục đích tiếp thị, hay cần tách thành ô đồng ý riêng.
- [ ] Mức ưu tiên lead được tính tự động (điểm 0–100 từ thông tin khách tự khai). Cần xác nhận cách mô tả trong chính sách là đủ, và việc này không thuộc trường hợp "xử lý tự động" phải thông báo riêng.
- [ ] Thời hạn lưu trữ 24 tháng kể từ lần liên hệ cuối là phù hợp. Cần quy trình xóa định kỳ (hiện **chưa có job tự xóa**, phải làm thủ công hoặc bổ sung sau).
- [ ] Xuất CSV (chỉ ADMIN, có ghi nhật ký): cần quy định nội bộ về lưu giữ/xóa tệp xuất.
- [ ] Đánh giá tác động xử lý dữ liệu cá nhân (hồ sơ DPIA) đã lập và lưu theo quy định, nếu thuộc diện phải lập.
- [ ] Quy trình tiếp nhận yêu cầu của chủ thể dữ liệu (truy cập, sửa, xóa, rút đồng ý): đầu mối, thời hạn phản hồi.
- [ ] Nếu bật Google Analytics / GTM / Meta Pixel: cần banner cookie / cơ chế đồng ý trước khi tải mã theo dõi. Hiện website **không** có banner; mã chỉ chạy khi cấu hình ID.
- [ ] Email gửi qua nhà cung cấp SMTP bên ngoài: kiểm tra có phát sinh chuyển dữ liệu ra nước ngoài không.

## 2. Nội dung thương mại & quảng cáo

- [ ] Trang Bảng giá không công bố giá. Cần kiểm tra các câu:
  - "không tính phí bản quyền theo người dùng";
  - "triển khai trên máy chủ của doanh nghiệp";
  - "buổi trao đổi tư vấn ban đầu không tính phí".
  Mỗi câu phải khớp hợp đồng mẫu.
- [ ] Không có câu nào ngụ ý chuyển giao mã nguồn nếu hợp đồng không bao gồm.
- [ ] Các nhãn "Lộ trình phát triển" / "Theo phạm vi triển khai" đủ rõ để không bị coi là quảng cáo sai sự thật.
- [ ] Trang so sánh "ConBase và Excel": không nêu tên đối thủ. Cần xác nhận cách so sánh với "phần mềm rời rạc" không vi phạm quy định về so sánh trong quảng cáo.
- [ ] Bài viết kiến thức (153 bài; đợt 3 có các bài về kế toán, thuế GTGT, doanh thu, khấu hao, an toàn lao động, carbon/ESG – cần ưu tiên rà soát): các đoạn nhắc tới quy định (định mức, hóa đơn, thuế, hợp đồng xây dựng) có lời khuyên tham khảo chuyên gia. Đề nghị kiểm tra ngẫu nhiên 10 bài.
- [ ] ConBase **không** tự nhận là phần mềm kế toán đáp ứng đầy đủ quy định. Kiểm tra lại nếu marketing bổ sung nội dung.
- [ ] Checklist PDF tải về: điều khoản sử dụng (miễn phí, được chia sẻ nội bộ doanh nghiệp) là đủ.

## 3. Sở hữu trí tuệ & thương hiệu

- [ ] Nhãn hiệu "ConBase" và logo đã đăng ký hoặc đang nộp đơn. Ký hiệu ® trong logo chỉ dùng khi đã được cấp văn bằng.
- [ ] Ảnh giao diện dùng dữ liệu mẫu demo, không chứa dữ liệu khách hàng thật.
- [ ] Phông chữ Inter/Manrope (giấy phép SIL OFL) và biểu tượng Lucide (ISC) được phép dùng thương mại. Đội phát triển đã kiểm tra, cần xác nhận lại.

## 4. Thông tin bắt buộc trên website

- [ ] Thông tin doanh nghiệp ở chân trang (tên, MST, địa chỉ, điện thoại) đầy đủ theo quy định về thương mại điện tử / website doanh nghiệp. Hiện điện thoại, email, Zalo, địa chỉ cấu hình qua `VITE_CONTACT_*` và **để trống cho đến khi doanh nghiệp cung cấp**. Website **chưa có trường MST / tên pháp lý đầy đủ**: cần bổ sung nếu luật sư xác nhận là bắt buộc.
- [ ] Có cần thông báo website với Bộ Công Thương không (thường không áp dụng với website giới thiệu không bán hàng trực tuyến, nhưng cần xác nhận).

---
Người rà soát: ____________ Ngày: ____________ Kết luận: ☐ Đồng ý ☐ Cần sửa (ghi chú kèm)

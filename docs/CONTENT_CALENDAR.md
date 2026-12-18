# Lịch nội dung & hẹn giờ xuất bản bài viết

## 1. Cách hẹn giờ xuất bản (đã có trong mã nguồn)

Mỗi bài viết là một tệp `web/src/content/articles/<key>.json` có trường `published` (YYYY-MM-DD).

- Khi build, bài có `published` **sau ngày build** sẽ **không** được đưa vào website, sitemap, danh sách bài liên quan hay chunk JavaScript.
- `npm run articles:sql` cũng bỏ qua các bài này, nên bảng `web.Article` không có bài chưa đến ngày.
- Ngày được so với biến môi trường `PUBLISH_DATE` (YYYY-MM-DD). Nếu không đặt biến này thì so với ngày hiện tại.

Quy trình đăng một đợt bài:

1. Viết bài JSON, đặt `published` = ngày muốn lên trang (ví dụ `2027-01-12`).
2. Render ảnh: `npm run articles:figures -- <key>` (hình minh họa) và `npm run articles:og -- <key>` (ảnh chia sẻ 1200×630).
3. Kiểm tra: `npm run articles:check`. Lệnh báo lỗi nếu thiếu ảnh hoặc ảnh OG.
4. Commit. Bài **không** xuất hiện cho đến lần build đầu tiên vào hoặc sau ngày `published`.
5. Vào ngày xuất bản: chạy lại build + deploy, và `npm run articles:sql` rồi chạy `api/database/seed/articles.sql`.
   - Có thể đặt lịch build hằng ngày trên máy chủ CI/CD, ví dụ 06:00. Việc này cần người có quyền hạ tầng cấu hình; mã nguồn không tự deploy.
6. Muốn xem trước toàn bộ website như ở một ngày trong tương lai:
   `PUBLISH_DATE=2027-01-31 npm run build && npm run preview`.

> Website prerender tĩnh nên **không** có cơ chế tự "bật" bài lúc nửa đêm. Bài chỉ hiện sau khi build lại.

## 2. Nhịp đăng đề xuất

- **2 bài/tuần** (thứ Ba và thứ Năm), đủ đều để Google thu thập thường xuyên mà không giảm chất lượng.
- Mỗi tháng có 1 bài trụ cột (≥ 2.000 chữ, nhiều hình) và 7 bài vệ tinh liên kết về bài trụ cột.
- Mỗi bài trỏ tới ít nhất 1 phân hệ (`modules`). Khối CTA theo ngữ cảnh cuối bài tự lấy phân hệ đầu tiên.
- Bài nào cũng phải đối chiếu với `CONBASE_FEATURE_INVENTORY.md` trước khi đăng. Chức năng chưa có thì ghi rõ "lộ trình".

## 3. Phân bổ chủ đề hiện có (153 bài) và khoảng trống

| Nhóm | Số bài | Ưu tiên đợt tới |
|---|---|---|
| Quản trị doanh nghiệp xây dựng | 23 | thấp |
| Tài chính & dòng tiền | 20 | trung bình |
| Quản lý chi phí | 19 | trung bình: đã có bài trụ cột đa dự án |
| Quản lý dự án | 18 | thấp |
| Quản lý thi công | 18 | thấp |
| Chuyển đổi số | 17 | trung bình |
| Dự toán xây dựng | 16 | **cao**: đấu thầu và dự toán ít bài mới |
| Quản lý mua hàng | 16 | trung bình |
| AI trong ngành xây dựng | 6 | thấp: AI phần lớn đang ở lộ trình, viết thận trọng |

## 4. Lịch mẫu 8 tuần (điền tiêu đề cụ thể khi lên kế hoạch)

| Tuần | Thứ Ba | Thứ Năm | Gắn với |
|---|---|---|---|
| 1 | Chi phí: dự báo chi phí hoàn thành (EAC) | Chuyển đổi số: lộ trình rời Excel theo giai đoạn | Trang so sánh |
| 2 | Dòng tiền: kế hoạch thanh toán tuần | Mua hàng: so sánh báo giá nhà cung cấp | Checklist chi phí |
| 3 | Chi phí: kiểm soát phát sinh, thay đổi | Thi công: nghiệm thu khối lượng | Bảng giá |
| 4 | **Bài trụ cột**: kiểm soát chi phí đa dự án | Chuyển đổi số: chuẩn hóa danh mục trước ERP | Checklist ERP |
| 5 | Tài chính: tạm ứng và thu hồi tạm ứng | Dự án: báo cáo tuần cho ban điều hành | Demo |
| 6 | Chi phí: chi phí chung công trường | Mua hàng: kế hoạch mua theo tiến độ | Checklist chi phí |
| 7 | Chuyển đổi số: phân quyền và nhật ký | Tài chính: công nợ nhà thầu phụ | Bảng giá |
| 8 | **Bài trụ cột**: dòng tiền dự án xây dựng | Tổng kết câu hỏi thường gặp từ khách hàng | Demo |

## 5. Sau khi đăng

- Gửi URL mới qua Google Search Console ("Kiểm tra URL" → "Yêu cầu lập chỉ mục").
- Chia sẻ lên LinkedIn / Facebook / Zalo OA của công ty. Ảnh OG đã được tạo sẵn.
- Sau 4–6 tuần, xem Search Console: bài có hiển thị nhưng CTR thấp thì sửa tiêu đề/mô tả. Bài không có hiển thị thì bổ sung liên kết nội bộ.

## 6. Lịch đăng đợt 3 (50 bài, 21/12/2026 – 15/01/2027)

Đăng các ngày làm việc trong 4 tuần, nghỉ 01/01/2027: 3 bài/ngày trong 12 ngày đầu, 2 bài/ngày trong 7 ngày cuối. Các chủ đề được xen kẽ; bài trụ cột đăng ngày đầu tiên. Bài liên quan chưa đến ngày đăng tự ẩn khỏi trang; mỗi bài khi lên đều có ít nhất 3 bài liên quan đã đăng.

**Bài chỉ hiện sau khi website được build lại vào hoặc sau ngày đăng** (xem §1). Trong 4 tuần này cần build và deploy hằng ngày (hoặc ít nhất vào mỗi ngày có bài), và chạy lại `npm run articles:sql` + `api/database/seed/articles.sql` để API cũng có bài mới.

| Ngày | Bài |
|---|---|
| 21/12/2026 | Kiểm soát chi phí đa dự án: hướng dẫn toàn diện cho nhà thầu<br>Chi phí chung công trường: lập ngân sách và theo dõi theo tháng<br>Chi phí dở dang TK 154 theo công trình: tập hợp và kết chuyển giá vốn |
| 22/12/2026 | BIM cho nhà thầu thi công: bắt đầu từ đâu để dùng được cho quản lý<br>Mục tiêu giảm phát thải và báo cáo ESG nháp cho dự án xây dựng<br>Chia gói thầu phụ từ dự toán: không giao trùng, rõ phần còn lại |
| 23/12/2026 | Định khoản tự động từ chứng từ: vai trò, xem trước và bút toán đảo<br>BIM 4D: liên kết mô hình với tiến độ thi công đã xác nhận<br>Rà soát chi phí còn lại (cost to complete) hằng tháng theo hạng mục |
| 24/12/2026 | Quản lý hệ số phát thải: nguồn, phiên bản và xác minh trong xây dựng<br>Phát sinh chưa được chủ đầu tư duyệt: kiểm soát rủi ro chi phí<br>Chấm điểm báo giá thầu phụ: đừng chỉ chọn giá rẻ nhất |
| 25/12/2026 | Đối chiếu khối lượng BIM với BOQ: kiểm tra chéo cho QS<br>Khóa sổ cuối tháng doanh nghiệp xây dựng: checklist và khóa kỳ<br>Niêm phong báo giá thầu phụ: tách quyền mở, chống lộ giá |
| 28/12/2026 | Doanh thu hợp đồng xây dựng: ghi nhận theo nghiệm thu hay tiến độ?<br>Quản lý phiên bản mô hình IFC: so sánh, liên kết mất, bản hiện hành<br>Quản lý công việc văn phòng công ty xây dựng: giao việc, hạn và Kanban |
| 29/12/2026 | Chi phí máy thi công: ca máy, nhiên liệu, khấu hao, thuê ngoài<br>Quy trình công việc lặp lại và checklist mẫu cho doanh nghiệp xây dựng<br>Quyết toán, thanh lý hợp đồng thầu phụ: đối chiếu và giữ lại |
| 30/12/2026 | Thiết kế quy trình phê duyệt chứng từ cho doanh nghiệp xây dựng<br>Kiểm soát phiên bản bản vẽ: tránh thi công theo bản vẽ cũ<br>Điểm dừng kiểm tra (hold point): lập kế hoạch và ghi kết quả |
| 31/12/2026 | SLA phê duyệt và leo thang: duyệt nhanh mà không mất kiểm soát<br>Dự phòng ngân sách thi công: lập, giữ tập trung, giải phóng có duyệt<br>Gantt hay Kanban: chọn cách theo dõi công việc xây dựng phù hợp |
| 04/01/2027 | Kiểm tra vật liệu đầu vào tại công trường: chứng chỉ, mẫu thử<br>Lộ trình rời Excel theo giai đoạn: phòng nào trước, khi nào dừng file<br>Trình duyệt bản vẽ thi công và vật liệu mẫu với chủ đầu tư |
| 05/01/2027 | Ủy quyền phê duyệt khi vắng mặt: phạm vi, thời hạn và nhật ký<br>Phân loại mức bảo mật tài liệu dự án: ai được xem hồ sơ nào<br>Đường cong S dòng tiền dự án: đọc, lập và tìm khoảng thiếu vốn |
| 06/01/2027 | Chuẩn hóa danh mục trước khi lên ERP: ai sở hữu, quy tắc tạo mới<br>Đối chiếu công nợ thầu phụ định kỳ: biên bản, chênh lệch, giữ lại<br>Họp an toàn đầu ca (toolbox talk): ghi nhận đủ để chứng minh |
| 07/01/2027 | Công bố tài liệu cho chủ đầu tư: chọn phiên bản, thu hồi có lý do<br>Duyệt chứng từ trên điện thoại: đủ ngữ cảnh, an toàn, không duyệt mù |
| 08/01/2027 | Đo hiệu quả sau triển khai ERP xây dựng: chỉ số trước và sau<br>Giấy phép làm việc cho công việc rủi ro cao trên công trường |
| 11/01/2027 | Quản lý tài sản, công cụ dụng cụ xây dựng: điều động và kiểm kê<br>Điều khoản thanh toán nhà cung cấp và tác động lên dòng tiền dự án |
| 12/01/2027 | Đo phát thải carbon công trình: dữ liệu hoạt động × hệ số<br>Hồ sơ năng lực nhà cung cấp, thầu phụ: duyệt trước khi mời báo giá |
| 13/01/2027 | Câu hỏi thường gặp về ERP xây dựng: dữ liệu, triển khai, bảo mật<br>Theo dõi thuế GTGT theo công trình: đầu vào, đầu ra và tờ khai nháp |
| 14/01/2027 | Chủ đầu tư phê duyệt trực tuyến: vai trò, xác thực lại và lưu vết<br>Khấu hao máy móc thiết bị thi công và phân bổ vào chi phí công trình |
| 15/01/2027 | Carbon hàm chứa trong vật liệu xây dựng: thép, xi măng, bê tông<br>Checklist hồ sơ dự thầu xây dựng: kiểm tra chéo trước khi nộp |

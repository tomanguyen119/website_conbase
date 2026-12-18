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

## 3. Phân bổ chủ đề hiện có (103 bài) và khoảng trống

| Nhóm | Số bài | Ưu tiên đợt tới |
|---|---|---|
| Quản trị doanh nghiệp xây dựng | 14 | thấp |
| Dự toán xây dựng | 14 | thấp |
| Quản lý mua hàng | 13 | trung bình |
| Quản lý thi công | 12 | trung bình |
| Quản lý chi phí | 12 | **cao**: nhóm có tỉ lệ chuyển đổi tốt nhất, gắn với checklist WBS–CBS |
| Quản lý dự án | 12 | trung bình |
| Tài chính & dòng tiền | 11 | **cao** |
| Chuyển đổi số | 9 | **cao**: gắn với trang so sánh Excel và checklist triển khai ERP |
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

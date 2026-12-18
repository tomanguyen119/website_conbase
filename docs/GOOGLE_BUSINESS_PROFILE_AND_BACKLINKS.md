# Hướng dẫn Google Business Profile & xây dựng liên kết (backlink)

> Các việc dưới đây cần **tài khoản và quyền của doanh nghiệp** (Google, mạng xã hội, hiệp hội). Không thể làm từ mã nguồn website.
> Mọi thông tin khai báo (địa chỉ, điện thoại, email, giờ làm việc) phải là thông tin thật, do doanh nghiệp cung cấp.

## 1. Google Business Profile (GBP)

1. Đăng nhập bằng tài khoản Google của công ty (không dùng tài khoản cá nhân), mở https://business.google.com.
2. Tên doanh nghiệp: dùng đúng tên pháp lý/thương hiệu đang dùng (ví dụ "xFlow AI – ConBase"). Không nhồi từ khóa vào tên, Google có thể khóa hồ sơ.
3. Danh mục chính: "Công ty phần mềm" (Software company). Danh mục phụ: "Dịch vụ tư vấn kinh doanh" nếu đúng thực tế.
4. Địa chỉ: địa chỉ văn phòng có người làm việc. Nếu không tiếp khách tại văn phòng thì chọn "khu vực phục vụ" và ẩn địa chỉ.
5. Xác minh theo cách Google yêu cầu (bưu thiếp, video hoặc điện thoại).
6. Website: `https://www.conbase.vn/vi`. Nút đặt lịch: `https://www.conbase.vn/vi/dat-lich-demo?utm_source=google&utm_medium=gbp&utm_campaign=profile` (UTM giúp trang quản trị lead biết nguồn).
7. Mô tả (≤ 750 ký tự): nêu ConBase là ERP cho doanh nghiệp xây dựng, các phân hệ **đã triển khai** (đối chiếu `CONBASE_FEATURE_INVENTORY.md`), triển khai trên máy chủ của doanh nghiệp. Không nêu khách hàng hay số liệu chưa có bằng chứng.
8. Ảnh: logo chính thức (`web/public/images/branding/conbase-logo.png`), ảnh bìa, 5–10 ảnh giao diện thật (`web/public/images/product/`). Không dùng ảnh mua trên mạng.
9. Bài đăng GBP: mỗi khi có bài viết mới, đăng 1 bài "Cập nhật" ngắn kèm link bài.
10. Đánh giá: chỉ xin đánh giá từ khách hàng/đối tác thật. Không mua đánh giá, không tự viết đánh giá.

## 2. Đồng nhất thông tin (NAP)

Tên, địa chỉ, điện thoại phải **giống hệt nhau** trên GBP, chân trang website (`VITE_CONTACT_*`, xem `docs/CONFIGURATION.md`), LinkedIn, Facebook, các danh bạ doanh nghiệp.

## 3. Backlink: nên làm (theo thứ tự hiệu quả/công sức)

| Nguồn | Cách làm | Ghi chú |
|---|---|---|
| LinkedIn Company Page, Facebook Page, YouTube, Zalo OA | Tạo trang, gắn link website | Nền tảng, làm ngay |
| Đối tác, nhà cung cấp, hiệp hội ngành xây dựng mà công ty là thành viên thật | Xin đặt link/logo ở trang "đối tác/hội viên" | Link chất lượng, liên quan ngành |
| Báo/tạp chí chuyên ngành xây dựng | Gửi bài chuyên môn (không quảng cáo) có tham chiếu bài trên conbase.vn | Dùng lại nội dung 103 bài viết |
| Trường đại học xây dựng, sự kiện, hội thảo | Tài trợ, thuyết trình, cung cấp tài liệu checklist | Link .edu.vn / sự kiện |
| Danh bạ phần mềm (Capterra, G2, các danh bạ phần mềm Việt Nam) | Đăng hồ sơ sản phẩm trung thực | Chỉ nêu chức năng đã có |
| Tài liệu miễn phí (`/vi/tai-lieu`) | Giới thiệu checklist trên các nhóm cộng đồng QS/kế toán xây dựng | Mồi tự nhiên để người khác dẫn link |

## 4. Không nên làm

- Mua backlink, PBN, trao đổi link hàng loạt, spam bình luận/diễn đàn: rủi ro bị Google phạt.
- Đăng thông tin khách hàng, logo khách hàng khi chưa có văn bản đồng ý.
- Sao chép bài viết lên nhiều site khác nguyên văn. Nếu đăng lại, dùng bản tóm tắt + link về bài gốc.

## 5. Theo dõi

- Google Search Console: mục "Liên kết" để xem trang nào đang được dẫn link.
- Trang quản trị lead: lọc theo nguồn/UTM để biết kênh nào ra lead thật.

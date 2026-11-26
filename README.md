# PICK BIKERS PORTAL

Yêu cầu: Node.js >= 22.5 (dùng sqlite có sẵn của Node, không cần biên dịch). Mở thư mục này bằng VS Code, mở Terminal (Ctrl + `):

    npm install
    npm start

Mở http://localhost:3000 bằng Express, hoặc mở `public/index.html` bằng Live Server/Go Live.

Hoặc mở `public/index.html` bằng Live Server/Go Live. Khi không phát hiện Express API,
trang tự chuyển sang chế độ demo offline với dữ liệu mẫu và lưu tương tác trong trình duyệt.

Tài khoản mẫu (tạo tự động lần chạy đầu):
- Admin:  admin@pickbikers.vn / Admin@123  (đổi mật khẩu trước khi nộp/triển khai)
- Member: quan@mail.com / Member@123

Dữ liệu mẫu có 21 chuyến đi tại nhiều địa điểm trên cả nước; các chuyến bổ sung được thêm một lần vào database hiện có khi khởi động server.

## Cấu trúc
    server.js            API (Express) + database SQLite (pickbikers.db tự tạo)
    public/index.html    khung trang
    public/css/style.css giao diện, hiệu ứng, responsive
    public/js/app.js     logic giao diện, gọi API
    public/images/       hero, trip-1..6 (ảnh bìa chuyến đi), auth, profile-cover, logo, favicon

Ảnh hiện là hình minh họa SVG. Muốn dùng ảnh thật: thêm file .jpg vào images/ rồi đổi đường dẫn
trong css/style.css (hero, auth) và js/app.js (hàm cov: images/trip-N.svg).
Xóa file pickbikers.db để reset dữ liệu. Đổi cổng: set PORT=4000.

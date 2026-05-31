# 🌿 BioLoop VN — Backend API Protocol

Hệ thống API Backend của nền tảng thương mại điện tử phụ phẩm nông nghiệp tuần hoàn **BioLoop (AgriCycle VN)**, được xây dựng dựa trên Express.js, Mongoose, Socket.io và PDFKit.

---

## ⚡ Các Tính Năng Hệ Thống (Features & Core Modules)

BioLoop được thiết kế toàn diện nhằm giải quyết bài toán giao thương B2B phụ phẩm nông nghiệp một cách an toàn, minh bạch và có tính pháp lý cao thông qua các trụ cột tính năng chính:

### 1. Phân Hệ Sàn Giao Dịch Nông Sản (Marketplace Core)
- **Đăng tải & Quản lý Phụ phẩm nông nghiệp (Postings)**: 
  - Khai báo thông tin chi tiết: Đơn giá, Khối lượng (`spec_volume` tính theo kg/tấn), Đơn vị (`spec_unit`).
  - Điền thông số chất lượng thực tế: Độ ẩm (`spec_moisture`), Tỷ lệ tạp chất (`spec_impurity_ratio`), ngày thu hoạch, vị trí kho hàng (`Coordinates`).
- **Phân loại nông sản & Tính toán Carbon (Carbon Offsetting Categories)**:
  - Tự động đo lường lượng giảm thiểu khí thải CO2 thực tế dựa trên khối lượng phụ phẩm giao dịch nhân với hệ số carbon cơ bản của từng danh mục nông nghiệp tuần hoàn (Bã mía: `0.42`, Vỏ trấu: `0.45`, Xơ dừa: `0.38`, Thân ngô: `0.52`).
- **Thỏa thuận Báo giá (Offers & B2B Negotiation)**:
  - Cho phép Bên Mua gửi đề xuất giá (`offered_price`) và khối lượng (`offered_volume`) khác với bài đăng gốc.
  - Bên Bán có quyền chấp nhận (`ACCEPTED`) hoặc từ chối (`REJECTED`). Khi chấp nhận, đơn hàng (`Order`) sẽ được tự động tạo lập ngay lập tức, toàn bộ các offer cạnh tranh khác sẽ tự động đóng lại.

### 2. Trọng Tài & An Toàn Giao Dịch Ký Quỹ (Escrow Trust Account)
- **Tài khoản Ký quỹ Trung gian (Escrow Simulation)**:
  - Bảo lãnh dòng tiền giao dịch. Khi đơn hàng được tạo, dòng tiền ký quỹ ở trạng thái `PENDING` chờ nạp tiền.
  - **VietQR Động chuẩn quốc gia**: Tích hợp cổng ảnh `img.vietqr.io` sinh mã QR động tự động mã hóa Số tài khoản ký quỹ BioLoop, Số tiền đơn hàng và nội dung chuyển khoản mã hóa ID.
  - **Simulate Webhook Callback**: Hỗ trợ nút giả lập callback ngân hàng nạp tiền thành công, chuyển dòng tiền sang trạng thái **Khóa ký quỹ (`HELD`)** an toàn trên hệ thống.
- **Arbitration Console (Phán quyết Tranh chấp)**:
  - Cho phép người mua kích hoạt chế độ Tranh chấp (`DISPUTED`) nếu phát hiện lỗi chất lượng lúc nhận hàng.
  - Quản trị viên (Admin) có thẩm quyền tối cao vào can thiệp hồ sơ đối chứng, đưa ra phán quyết hoàn tất đơn hàng để giải ngân ký quỹ cho Bên Bán (`RELEASED`) hoặc trả lại dòng tiền cho Bên Mua (`REFUNDED`).

### 3. Chứng Thực Hợp Đồng Điện Tử (E-Contract PDF & Cryptographic Hash)
- **Tự động xuất PDF**: Khi hai bên xác nhận giao dịch, dịch vụ [contract.service.js](src/services/contract.service.js) dùng thư viện `pdfkit` lập tức sinh bản hợp đồng kinh tế mua bán phụ phẩm tự động bằng Tiếng Việt.
- **SHA-256 Ledger**: File PDF được băm bằng thuật toán mật mã hóa một chiều SHA-256 tạo chuỗi băm độc bản `contract_hash`, đảm bảo tính toàn vẹn, chống chỉnh sửa dữ liệu, đóng vai trò chứng cứ pháp lý vững chắc trước trọng tài.

### 4. Giao Tiếp Thời Gian Thực (B2B Real-time Socket.io Chat)
- **Socket.io Cluster Room**: Tự dựng cổng websocket nội bộ đồng bộ tin nhắn tức thời giữa Bên Mua và Bên Bán trong từng phòng thương thảo hợp đồng riêng biệt.
- **Inbox Hub**: API đồng bộ trạng thái đọc/chưa đọc (`isRead`), tính toán số tin nhắn chưa đọc và thời gian tương tác mới nhất của đối tác.

### 5. Uy Tín Thương Hiệu & Điểm Tín Nhiệm (B2B Credit Score)
- **Hệ thống Credit Score**: Tự động tính toán điểm uy tín B2B của Doanh nghiệp & Hợp tác xã (điểm gốc 100).
- **Tự động cộng/trừ điểm**: 
  - Cộng điểm tín nhiệm khi hoàn thành giao dịch đúng hẹn.
  - Trừ điểm nặng khi có hành vi gian dối, trì hoãn giao nhận hoặc cố tình khiếu nại sai sự thật dẫn đến tranh chấp.

---

## 📂 Cấu trúc Thư mục (Directory Structure)

```
src/
├── config/         # Cấu hình Kết nối DB, Swagger, Socket.io
├── constants/      # Khai báo hằng số quyền hạn (Roles), trạng thái
├── controllers/    # Bộ điều khiển xử lý logic yêu cầu HTTP
├── middlewares/    # Custom Middlewares (Xác thực JWT, Bắt lỗi toàn cục)
├── models/         # Khấu trúc lược đồ Schema Mongoose (MongoDB)
├── routes/         # Định nghĩa các tuyến đường API endpoint
├── seeding/        # Bộ nạp dữ liệu mẫu Seeding & Reset Database
├── services/       # Dịch vụ nghiệp vụ (PDF E-Contract, Mock Email)
└── utils/          # Hàm tiện ích (Tính điểm uy tín, Gửi thông báo)
index.js            # Tập tin khởi động chính của Server
```

---

## 🛠️ Hướng dẫn Khởi chạy & Thiết lập (Getting Started)

### 1. Cài đặt các thư viện cần thiết
```bash
npm install
```

### 2. Thiết lập Môi trường (.env)
Tạo file `.env` ở thư mục gốc của phân hệ `BioLoop_BE` và điền thông tin sau:
```env
PORT=5000
MONGODB_CONNECTION=mongodb+srv://<username>:<password>@cluster.mongodb.net/bioloop
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
NODE_ENV=development
```

### 3. Nạp dữ liệu mẫu (Database Seeding)
Chúng tôi đã xây dựng bộ seeder tự động dọn sạch DB cũ và nạp bộ dữ liệu thử nghiệm B2B cực kỳ thực tế gồm: 5 tài khoản B2B mẫu (Admin, 2 HTX/Người bán, 2 Doanh nghiệp/Người mua, Vận chuyển), 5 Danh mục carbon, 4 tin đăng lớn, các offer thương thảo, hợp đồng điện tử PDF thực tế và lịch sử tin nhắn chat mẫu.

Chạy lệnh sau để tự động nạp dữ liệu:
```bash
npm run db:seed
```

### 4. Chạy Server API
```bash
# Chế độ phát triển (Tự tải lại khi sửa code)
npm run dev

# Chế độ vận hành
npm start
```

---

## 📖 Swagger API Documentation

Khi server đang chạy ở môi trường local, bạn truy cập đường dẫn sau để xem tài liệu API chi tiết của từng endpoint:
👉 `http://localhost:5000/api-docs`

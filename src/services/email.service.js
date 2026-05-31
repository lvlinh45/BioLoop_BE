export const sendTransactionEmail = async (recipientEmail, subject, mailBody) => {
  console.log("\n=================== 📧 BioLoop Mail Service ===================");
  console.log(`To:       ${recipientEmail}`);
  console.log(`Subject:  ${subject}`);
  console.log("---------------------------------------------------------------");
  console.log(mailBody);
  console.log("===============================================================\n");
  return true;
};

// Ready-to-use mail template generators
export const templates = {
  orderCreated: (order, partnerName) => ({
    subject: `🌿 [BioLoop] Đơn hàng mới đã được khởi tạo - Mã #${order._id.slice(-8).toUpperCase()}`,
    body: `Chào Quý đối tác,

Đơn hàng mới mã số #${order._id} đã được tạo thành công trên hệ sinh thái BioLoop tuần hoàn.

Chi tiết giao dịch mua bán:
- Đối tác giao dịch: ${partnerName}
- Tổng số tiền: ${order.total_amount?.toLocaleString("vi-VN")} đ
- Trạng thái dòng tiền: Chờ nạp tiền ký quỹ (PENDING ESCROW)

Vui lòng hoàn tất nạp tiền ký quỹ qua VietQR để khóa dòng tiền bảo đảm và bắt đầu giao nhận hàng.

Trân trọng,
Đội ngũ hỗ trợ BioLoop VN.`,
  }),

  escrowHeld: (order, partnerName) => ({
    subject: `💰 [BioLoop] Dòng tiền ký quỹ đã được KHÓA - Mã #${order._id.slice(-8).toUpperCase()}`,
    body: `Chào Quý đối tác,

Nền tảng BioLoop VN xác nhận giao dịch chuyển khoản ký quỹ thành công cho Đơn hàng #${order._id}.

Thông tin nạp tiền:
- Người nạp tiền: ${partnerName}
- Số tiền ký quỹ được khóa: ${order.total_amount?.toLocaleString("vi-VN")} đ
- Trạng thái dòng tiền: ĐANG KHÓA BẢO ĐẢM (HELD IN TRUST)

Bên Bán có nghĩa vụ đóng gói và bắt đầu vận chuyển phụ phẩm theo địa chỉ kho đã đăng ký.

Trân trọng,
Hệ thống trung gian Escrow BioLoop.`,
  }),

  orderCompleted: (order, partnerName) => ({
    subject: `🎉 [BioLoop] Giao dịch HOÀN TẤT & GIẢI NGÂN - Mã #${order._id.slice(-8).toUpperCase()}`,
    body: `Chào Quý đối tác,

Đơn hàng mã số #${order._id} đã được xác nhận Hoàn thành thành công.

Thông tin giải ngân dòng tiền ký quỹ:
- Đối tác: ${partnerName}
- Số tiền đã giải ngân: ${order.total_amount?.toLocaleString("vi-VN")} đ
- Trạng thái dòng tiền: ĐÃ GIẢI NGÂN (RELEASED)

Hệ thống đã tự động cộng điểm uy tín tín nhiệm (Credit Score) cho tài khoản của bạn. Cảm ơn bạn đã tham gia chuỗi tuần hoàn nông nghiệp sạch cùng BioLoop!

Trân trọng,
Hệ thống trung gian Escrow BioLoop VN.`,
  }),
};

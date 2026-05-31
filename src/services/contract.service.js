import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateContractPDF = async (order) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      
      // Ensure the contracts directory exists
      const uploadDir = path.join(__dirname, "../../public/uploads/contracts");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const fileName = `contract-${order._id}.pdf`;
      const filePath = path.join(uploadDir, fileName);
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // --- PDF CONTENT STYLING ---
      
      // Header: Quốc hiệu tiêu ngữ (Mock in standard B2B layout)
      doc.font("Helvetica-Bold").fontSize(12).text("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", { align: "center" });
      doc.font("Helvetica-Bold").fontSize(11).text("Độc lập - Tự do - Hạnh phúc", { align: "center" });
      doc.moveDown(0.2);
      doc.font("Helvetica").fontSize(10).text("---------------***---------------", { align: "center" });
      doc.moveDown(1.5);

      // Title
      doc.font("Helvetica-Bold").fontSize(14).fillColor("#15803d").text("HỢP ĐỒNG MUA BÁN PHỤ PHẨM NÔNG NGHIỆP TUẦN HOÀN", { align: "center" });
      doc.font("Helvetica-Oblique").fontSize(9).fillColor("#475569").text(`Mã số hợp đồng: BioLoop-${order._id.toUpperCase()}`, { align: "center" });
      doc.moveDown(1.5);

      // Baseline Reset
      doc.fillColor("#000000");

      // Intro
      const dateObj = new Date(order.createdAt || Date.now());
      doc.font("Helvetica-Oblique").fontSize(10).text(
        `Hôm nay, ngày ${dateObj.getDate()} tháng ${dateObj.getMonth() + 1} năm ${dateObj.getFullYear()}, tại nền tảng BioLoop VN, các bên gồm:`
      );
      doc.moveDown(1);

      // PARTY A: SELLER
      doc.font("Helvetica-Bold").fontSize(11).text("BÊN BÁN (BÊN A):");
      doc.font("Helvetica").fontSize(10);
      doc.text(`Đại diện/Tên: ${order.seller?.name || "Chưa cập nhật"}`);
      doc.text(`Doanh nghiệp: ${order.seller?.profile_company_name || "Hộ kinh doanh cá thể"}`);
      doc.text(`Email: ${order.seller?.email || "Chưa cập nhật"}`);
      doc.text(`Điện thoại: ${order.seller?.phone || "Chưa cập nhật"}`);
      doc.text(`Địa chỉ kho: ${order.seller?.profile_address || "Chưa cập nhật"}`);
      doc.moveDown(1);

      // PARTY B: BUYER
      doc.font("Helvetica-Bold").fontSize(11).text("BÊN MUA (BÊN B):");
      doc.font("Helvetica").fontSize(10);
      doc.text(`Đại diện/Tên: ${order.buyer?.name || "Chưa cập nhật"}`);
      doc.text(`Doanh nghiệp: ${order.buyer?.profile_company_name || "Cá nhân B2B"}`);
      doc.text(`Email: ${order.buyer?.email || "Chưa cập nhật"}`);
      doc.text(`Điện thoại: ${order.buyer?.phone || "Chưa cập nhật"}`);
      doc.text(`Địa chỉ nhận hàng: ${order.shipping_address || order.buyer?.profile_address || "Giao nhận tại kho bên A"}`);
      doc.moveDown(1.5);

      // ARTICLE 1: OBJECT OF CONTRACT
      doc.font("Helvetica-Bold").fontSize(11).text("ĐIỀU 1: ĐỐI TƯỢNG VÀ THÔNG SỐ SẢN PHẨM");
      doc.font("Helvetica").fontSize(10);
      doc.text(`1. Tên sản phẩm phụ phẩm nông nghiệp: ${order.posting?.title || "Phụ phẩm nông sản"}`);
      doc.text(`2. Danh mục phân loại: ${order.posting?.category?.name || "Nông nghiệp tuần hoàn"}`);
      doc.text(`3. Tổng khối lượng đặt hàng: ${order.quantity?.toLocaleString("vi-VN")} ${order.posting?.spec_unit || "kg"}`);
      doc.text(`4. Độ ẩm tối đa tự công bố: ${order.posting?.spec_moisture !== undefined ? order.posting.spec_moisture : "Chưa kiểm định"}%`);
      doc.text(`5. Tỷ lệ tạp chất tối đa tự công bố: ${order.posting?.spec_impurity_ratio !== undefined ? order.posting.spec_impurity_ratio : "Chưa kiểm định"}%`);
      doc.moveDown(1);

      // ARTICLE 2: PRICING AND PAYMENT
      doc.font("Helvetica-Bold").fontSize(11).text("ĐIỀU 2: GIÁ TRỊ VÀ PHƯƠNG THỨC THANH TOÁN KÝ QUỸ");
      doc.font("Helvetica").fontSize(10);
      doc.text(`1. Đơn giá thỏa thuận: ${order.offer_price?.toLocaleString("vi-VN")} đ/${order.posting?.spec_unit || "kg"}`);
      doc.text(`2. Tổng giá trị hợp đồng: ${order.total_amount?.toLocaleString("vi-VN")} đ`);
      doc.text("3. Phương thức thanh toán: Ký quỹ thông minh trung gian bảo lãnh qua Escrow Trust Account của BioLoop.");
      doc.text("   Dòng tiền mua hàng sẽ bị khóa tạm thời trong tài khoản ký quỹ trung gian và chỉ được giải ngân cho Bên Bán khi Bên Mua xác nhận nhận hàng hoặc có phán quyết của Quản trị viên.");
      doc.moveDown(1);

      // ARTICLE 3: DISPUTE AND ARBITRATION
      doc.font("Helvetica-Bold").fontSize(11).text("ĐIỀU 3: BẢO ĐẢM VÀ PHÂN XỬ TRANH CHẤP");
      doc.font("Helvetica").fontSize(10);
      doc.text("1. Hai bên cam kết thực hiện đúng nghĩa vụ bàn giao hàng và thanh toán ký quỹ.");
      doc.text("2. Trong trường hợp xảy ra khiếu nại về chất lượng hoặc trì hoãn giao hàng, bên khiếu nại có quyền kích hoạt trạng thái Tranh chấp (Dispute).");
      doc.text("3. Ban quản trị nền tảng BioLoop giữ vai trò trọng tài tối cao giải quyết tranh chấp dựa trên bằng chứng hai bên tải lên, có quyền ra phán quyết hoàn trả tiền cho Bên Mua hoặc chuyển tiền cho Bên Bán.");
      doc.moveDown(2);

      // Signature Block
      doc.font("Helvetica-Bold").fontSize(10);
      doc.text("ĐẠI DIỆN BÊN BÁN (BÊN A)", 100, doc.y, { width: 200, align: "center" });
      doc.text("ĐẠI DIỆN BÊN MUA (BÊN B)", 350, doc.y - 12, { width: 200, align: "center" });
      doc.font("Helvetica-Oblique").fontSize(8).fillColor("#94a3b8");
      doc.text("(Ký số điện tử bằng tài khoản BioLoop)", 100, doc.y + 30, { width: 200, align: "center" });
      doc.text("(Ký số điện tử bằng tài khoản BioLoop)", 350, doc.y - 8, { width: 200, align: "center" });

      doc.end();

      writeStream.on("finish", () => {
        try {
          // Calculate SHA-256 hash of the generated PDF file
          const fileBuffer = fs.readFileSync(filePath);
          const hashSum = crypto.createHash("sha256");
          hashSum.update(fileBuffer);
          const hexHash = hashSum.digest("hex");

          const pdfUrl = `/uploads/contracts/${fileName}`;
          console.log(`📄 PDF Contract generated successfully: ${pdfUrl}`);
          console.log(`🔐 Cryptographic SHA-256 Hash: ${hexHash}`);
          
          resolve({ pdfUrl, hash: hexHash });
        } catch (hashError) {
          reject(hashError);
        }
      });

      writeStream.on("error", (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

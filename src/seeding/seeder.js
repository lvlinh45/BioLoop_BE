import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

// Models
import User from "../models/user.model.js";
import Category from "../models/category.model.js";
import Posting from "../models/posting.model.js";
import Offer from "../models/offer.model.js";
import Order from "../models/order.model.js";
import Notification from "../models/notification.model.js";
import Message from "../models/message.model.js";
import Review from "../models/review.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config({ path: path.join(__dirname, "../../.env") });

const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGODB_CONNECTION);
  console.log(`✅ MongoDB Connected to seed: ${conn.connection.host}`);
};

const seedData = async () => {
  try {
    await connectDB();

    // 1. CLEAR DATABASE & DROPPING INDEXES
    console.log("🧹 Clearing database collections...");
    
    const collections = ["users", "categories", "postings", "offers", "orders", "notifications", "messages", "reviews"];
    for (const colName of collections) {
      try {
        await mongoose.connection.db.collection(colName).dropIndexes();
        console.log(`✓ Dropped legacy indexes for collection: ${colName}`);
      } catch (err) {
        // Skip error if collection or index doesn't exist
      }
    }

    await User.deleteMany();
    await Category.deleteMany();
    await Posting.deleteMany();
    await Offer.deleteMany();
    await Order.deleteMany();
    await Notification.deleteMany();
    await Message.deleteMany();
    await Review.deleteMany();
    console.log("🧹 Database cleared.");

    // 2. SEED USERS (Extensive List: 15 Users)
    const hashedPassword = "Password123@";

    // ADMINS
    const admin = await User.create({
      _id: "usr_admin001",
      name: "BioLoop Admin",
      email: "admin@bioloop.vn",
      phone: "0900000001",
      password: hashedPassword,
      role: "ADMIN",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "BioLoop VN Corporation",
      profile_tax_code: "TAX-ADMIN",
      profile_address: "Tòa nhà Green Innovation, Quận 1, TP. Hồ Chí Minh",
      profile_bio: "Quản trị viên tối cao của hệ thống giao dịch phụ phẩm nông nghiệp tuần hoàn BioLoop.",
      credit_score: 100,
    });

    const admin2 = await User.create({
      _id: "usr_admin002",
      name: "Nguyễn Minh Khôi (Dispute Mod)",
      email: "khoi.nguyen@bioloop.vn",
      phone: "0900000002",
      password: hashedPassword,
      role: "ADMIN",
      is_verified: true,
      entity_type: "INDIVIDUAL",
      profile_tax_code: "TAX-MOD-02",
      profile_address: "Tòa nhà Green Innovation, Quận 1, TP. Hồ Chí Minh",
      profile_bio: "Điều phối viên xử lý tranh chấp ký quỹ và phân xử trọng tài BioLoop.",
      credit_score: 100,
    });

    // SELLERS (Cooperatives & Farms)
    const seller1 = await User.create({
      _id: "usr_seller01",
      name: "Hợp tác xã Nông nghiệp Lâm Đồng",
      email: "htx.lamdong@gmail.com",
      phone: "0911222333",
      password: hashedPassword,
      role: "SELLER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "HTX Nông nghiệp Tuần hoàn Lâm Đồng",
      profile_tax_code: "5801234567",
      profile_address: "12 Vạn Kiếp, Phường 8, TP. Đà Lạt, Lâm Đồng",
      profile_bio: "Chúng tôi chuyên cung cấp phụ phẩm cà phê, vỏ cà phê ủ men vi sinh, xơ dừa hữu cơ và các loại mùn hữu cơ số lượng lớn cho nông nghiệp sạch.",
      main_products: ["Vỏ cà phê", "Xơ dừa"],
      monthly_capacity: 150,
      unit: "ton",
      credit_score: 98,
      rating_average: 4.8,
      rating_count: 12,
      profile_location: { type: "Point", coordinates: [108.44, 11.94] },
    });

    const seller2 = await User.create({
      _id: "usr_seller02",
      name: "Nông dân Nguyễn Văn Minh",
      email: "minh.nguyen@gmail.com",
      phone: "0922333444",
      password: hashedPassword,
      role: "SELLER",
      is_verified: true,
      entity_type: "INDIVIDUAL",
      profile_tax_code: "TAX-SELLER-02",
      profile_address: "Thôn Tây, Xã Quảng Thanh, Quảng Trạch, Quảng Bình",
      profile_bio: "Nông dân canh tác ngô sạch và lúa hữu cơ tại Quảng Bình. Cung cấp thân ngô tươi/khô băm nhỏ làm thức ăn gia súc và lót chuồng đệm sinh học.",
      main_products: ["Thân cây ngô", "Rơm rạ"],
      monthly_capacity: 20,
      unit: "ton",
      credit_score: 95,
      rating_average: 4.5,
      rating_count: 3,
      profile_location: { type: "Point", coordinates: [106.32, 17.78] },
    });

    const seller3 = await User.create({
      _id: "usr_seller03",
      name: "Hợp tác xã Bưởi da xanh & Dừa Bến Tre",
      email: "htx.bentre@gmail.com",
      phone: "0911777888",
      password: hashedPassword,
      role: "SELLER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "HTX Dừa & Nông sản Bến Tre",
      profile_tax_code: "1301234567",
      profile_address: "56 Nguyễn Đình Chiểu, Phường 2, TP. Bến Tre",
      profile_bio: "Hợp tác xã quy mô lớn chuyên sản xuất và phân phối vỏ quả dừa tươi, xơ dừa xả chát hữu cơ làm giá thể, gáo dừa thô làm than hoạt tính.",
      main_products: ["Xơ dừa", "Mùn dừa"],
      monthly_capacity: 300,
      unit: "ton",
      credit_score: 97,
      rating_average: 4.7,
      rating_count: 18,
      profile_location: { type: "Point", coordinates: [106.37, 10.24] },
    });

    const seller4 = await User.create({
      _id: "usr_seller04",
      name: "Nhà máy Xay xát Lúa gạo Thốt Nốt",
      email: "nhamay.thotnot@gmail.com",
      phone: "0911999222",
      password: hashedPassword,
      role: "SELLER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Công ty Lúa gạo miền Tây Thốt Nốt",
      profile_tax_code: "1801234567",
      profile_address: "Khu vực Thới Thạnh, Phường Thốt Nốt, Quận Thốt Nốt, Cần Thơ",
      profile_bio: "Nhà máy xay xát lúa gạo công suất lớn. Nguồn cung cấp vỏ trấu thô, trấu nghiền cám trấu ổn định hàng ngàn tấn mỗi tháng cho các đơn vị làm viên nén trấu sinh khối.",
      main_products: ["Vỏ trấu", "Trấu nghiền"],
      monthly_capacity: 800,
      unit: "ton",
      credit_score: 99,
      rating_average: 4.9,
      rating_count: 24,
      profile_location: { type: "Point", coordinates: [105.52, 10.28] },
    });

    const seller5 = await User.create({
      _id: "usr_seller05",
      name: "Nông trại Đất Lành Gia Lai",
      email: "datlanh.gialai@gmail.com",
      phone: "0911888999",
      password: hashedPassword,
      role: "SELLER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Gia Lai Organic Farms Co., Ltd",
      profile_tax_code: "5901234567",
      profile_address: "45 Lê Duẩn, Phường Phù Đổng, Pleiku, Gia Lai",
      profile_bio: "Nông trại trồng cà phê hữu cơ và ngô sinh khối đạt chuẩn xuất khẩu. Cung cấp vỏ cà phê ủ hoai vi sinh và thân lá cây ngô khô băm chất lượng cao.",
      main_products: ["Vỏ cà phê", "Thân cây ngô"],
      monthly_capacity: 100,
      unit: "ton",
      credit_score: 96,
      rating_average: 4.4,
      rating_count: 8,
      profile_location: { type: "Point", coordinates: [108.01, 13.98] },
    });

    // BUYERS (Biomass, Feeding, Paper Mills)
    const buyer1 = await User.create({
      _id: "usr_buyer01",
      name: "Công ty Cổ phần Nhiên liệu Xanh Việt Nam",
      email: "buyer.greenfuel@gmail.com",
      phone: "0933444555",
      password: hashedPassword,
      role: "BUYER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "GreenFuel VN JSC",
      profile_tax_code: "0109876543",
      profile_address: "Khu công nghiệp Hòa Lạc, Thạch Thất, Hà Nội",
      profile_bio: "Đơn vị thu mua bã mía, vỏ trấu ép viên và phụ phẩm nông nghiệp sinh khối số lượng lớn sản xuất viên nén chất đốt xuất khẩu Châu Âu.",
      profile_location: { type: "Point", coordinates: [105.53, 21.03] },
      credit_score: 99,
    });

    const buyer2 = await User.create({
      _id: "usr_buyer02",
      name: "Doanh nghiệp Hữu cơ Đất Việt",
      email: "datviet.organic@gmail.com",
      phone: "0944555666",
      password: hashedPassword,
      role: "BUYER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Đất Việt Organic Ltd",
      profile_tax_code: "0316543210",
      profile_address: "KCN Tân Bình, Tân Phú, TP. Hồ Chí Minh",
      profile_bio: "Đơn vị chuyên thu mua xơ dừa, vỏ hạt và mùn nông nghiệp làm giá thể trồng lan, nấm hữu cơ cao cấp xuất khẩu.",
      profile_location: { type: "Point", coordinates: [106.63, 10.80] },
      credit_score: 96,
    });

    const buyer3 = await User.create({
      _id: "usr_buyer03",
      name: "Tập đoàn Thức ăn Chăn nuôi Anova Feed",
      email: "anova.feed@anova.com",
      phone: "0933666777",
      password: hashedPassword,
      role: "BUYER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Anova Feed Group",
      profile_tax_code: "3701234567",
      profile_address: "KCN Đồng An, Thuận An, Bình Dương",
      profile_bio: "Hệ thống nhà máy thức ăn gia súc quy mô quốc gia. Cần thu mua số lượng cực lớn thân cây ngô khô băm nhỏ và rơm rạ ủ vi sinh làm nguyên liệu bổ sung xơ chất lượng.",
      profile_location: { type: "Point", coordinates: [106.70, 10.92] },
      credit_score: 98,
    });

    const buyer4 = await User.create({
      _id: "usr_buyer04",
      name: "Nhà máy Giấy & Bột giấy Hậu Giang",
      email: "papermill.haugiang@gmail.com",
      phone: "0933888111",
      password: hashedPassword,
      role: "BUYER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Hau Giang Paper & Pulp Mill JSC",
      profile_tax_code: "2201234567",
      profile_address: "KCN Sông Hậu, Huyện Châu Thành, Hậu Giang",
      profile_bio: "Chúng tôi thu mua bã mía tươi, bã mía sấy khô ép kiện số lượng lớn để sản xuất bột giấy sinh học tự phân hủy thân thiện môi trường.",
      profile_location: { type: "Point", coordinates: [105.81, 9.98] },
      credit_score: 95,
    });

    const buyer5 = await User.create({
      _id: "usr_buyer05",
      name: "Tập đoàn Nông nghiệp Công nghệ cao Lộc Trời",
      email: "loctroi.agriculture@loctroi.vn",
      phone: "0933222888",
      password: hashedPassword,
      role: "BUYER",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Loc Troi Group Joint Stock Company",
      profile_tax_code: "1601234567",
      profile_address: "33 Nguyễn Du, Mỹ Bình, TP. Long Xuyên, An Giang",
      profile_bio: "Doanh nghiệp nông nghiệp hàng đầu Việt Nam. Thu mua tro trấu từ lò hơi, cám trấu mịn và xơ dừa hoai mục làm giá thể sản xuất giống lúa chất lượng cao.",
      profile_location: { type: "Point", coordinates: [105.43, 10.38] },
      credit_score: 97,
    });

    // LOGISTICS PROVIDERS
    const logistics1 = await User.create({
      _id: "usr_logistics01",
      name: "Vận tải Nông nghiệp Xanh",
      email: "green.logistics@gmail.com",
      phone: "0955666777",
      password: hashedPassword,
      role: "LOGISTICS",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Green Logistics & Shipping LLC",
      profile_tax_code: "TAX-LOGISTICS-01",
      profile_address: "Cảng hàng không Liên Khương, Đức Trọng, Lâm Đồng",
      credit_score: 97,
    });

    const logistics2 = await User.create({
      _id: "usr_logistics02",
      name: "Đội xe ba gác & Xe tải HTX Thống Nhất Bến Tre",
      email: "thongnhat.bentre@gmail.com",
      phone: "0955888999",
      password: hashedPassword,
      role: "LOGISTICS",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "HTX Vận tải Thống Nhất Bến Tre",
      profile_tax_code: "TAX-LOG-02",
      profile_address: "102 Đồng Khởi, Phường Phú Khương, Bến Tre",
      credit_score: 94,
    });

    const logistics3 = await User.create({
      _id: "usr_logistics03",
      name: "Công ty Vận tải Mekong Green Express",
      email: "mekong.green@express.com",
      phone: "0955111222",
      password: hashedPassword,
      role: "LOGISTICS",
      is_verified: true,
      entity_type: "ENTERPRISE",
      profile_company_name: "Mekong Green Express Transport JSC",
      profile_tax_code: "TAX-LOG-03",
      profile_address: "Trần Hưng Đạo, Quận Cái Răng, TP. Cần Thơ",
      credit_score: 98,
    });

    console.log("👤 Extensive users seeded successfully (Total: 15).");

    // 3. SEED CATEGORIES
    console.log("🌿 Seeding categories...");
    const catSugarcane = await Category.create({ _id: "cat_sugarcane", name: "Bã mía", base_carbon_factor: 0.42 });
    const catRiceHusk = await Category.create({ _id: "cat_ricehusk", name: "Vỏ trấu", base_carbon_factor: 0.45 });
    const catCoconut = await Category.create({ _id: "cat_coconut", name: "Xơ dừa", base_carbon_factor: 0.38 });
    const catCornStover = await Category.create({ _id: "cat_cornstover", name: "Thân cây ngô", base_carbon_factor: 0.52 });
    const catCoffeeHusk = await Category.create({ _id: "cat_coffeehusk", name: "Vỏ cà phê", base_carbon_factor: 0.48 });
    console.log("🌿 Categories seeded successfully.");

    // 4. SEED POSTINGS (Extensive List: 10 Postings)
    console.log("📦 Seeding postings...");
    
    const post1 = await Posting.create({
      _id: "pst_coffee001",
      seller: seller1._id,
      category: catCoffeeHusk._id,
      title: "Vỏ quả cà phê khô số lượng lớn 50 tấn - Lâm Đồng",
      description: "Chúng tôi cung cấp vỏ quả cà phê arabica khô 100%, độ ẩm thấp, thu gom trực tiếp từ nhà máy sơ chế ướt lớn tại Đà Lạt. Phù hợp làm phân bón hữu cơ, đệm sinh học chăn nuôi hoặc chế biến men sinh học.",
      spec_volume: 50,
      spec_unit: "ton",
      spec_moisture: 11.5,
      spec_impurity_ratio: 1.5,
      spec_harvest_date: new Date("2026-04-15"),
      spec_expired_at: new Date("2026-10-15"),
      ai_status: "VERIFIED",
      ai_confidence_score: 95.8,
      ai_report_url: "/uploads/reports/ai_grading_report_pst_coffee001.pdf",
      price_per_unit: 1400,
      location: { type: "Point", coordinates: [108.44, 11.94] },
      images: ["/uploads/postings/coffee_husk_1.jpg", "/uploads/postings/coffee_husk_2.jpg"],
      status: "ACTIVE",
    });

    const post2 = await Posting.create({
      _id: "pst_sugarcane001",
      seller: seller1._id,
      category: catSugarcane._id,
      title: "Bã mía sấy khô ép kiện xuất khẩu sinh khối",
      description: "Bã mía sau khi ép nước được sấy khô cơ học đạt độ ẩm đồng đều <15%, ép thành các khối kích thước 1mx1mx1m, thích hợp làm nhiên liệu sinh học biomass cho lò hơi và nhiệt điện tuần hoàn.",
      spec_volume: 120,
      spec_unit: "ton",
      spec_moisture: 14.2,
      spec_impurity_ratio: 0.8,
      spec_harvest_date: new Date("2026-03-10"),
      spec_expired_at: new Date("2026-09-10"),
      ai_status: "VERIFIED",
      ai_confidence_score: 92.4,
      ai_report_url: "/uploads/reports/ai_grading_report_pst_sugarcane001.pdf",
      price_per_unit: 950,
      location: { type: "Point", coordinates: [108.45, 11.95] },
      images: ["/uploads/postings/sugarcane_bagasse_1.jpg"],
      status: "SOLD",
    });

    const post3 = await Posting.create({
      _id: "pst_corn001",
      seller: seller2._id,
      category: catCornStover._id,
      title: "Thân cây ngô khô băm nhỏ Quảng Bình gieo hạt vụ xuân",
      description: "Thân và lá cây ngô thu hoạch sau vụ hạt khô, phơi tự nhiên đạt độ ẩm thích hợp, băm nhỏ độ dài 2-4cm thích hợp làm thức ăn ủ chua cho bò sữa trâu thịt, hoặc làm chất mùn cải tạo đất cát miền Trung.",
      spec_volume: 8000,
      spec_unit: "kg",
      spec_moisture: 15.0,
      spec_impurity_ratio: 3.0,
      spec_harvest_date: new Date("2026-05-01"),
      spec_expired_at: new Date("2026-11-01"),
      ai_status: "VERIFIED",
      ai_confidence_score: 88.5,
      price_per_unit: 1100,
      location: { type: "Point", coordinates: [106.32, 17.78] },
      images: ["/uploads/postings/corn_stover_1.jpg"],
      status: "ACTIVE",
    });

    const post4 = await Posting.create({
      _id: "pst_coconut001",
      seller: seller1._id,
      category: catCoconut._id,
      title: "Xơ dừa xả chát hữu cơ Đà Lạt trồng giá thể",
      description: "Xơ dừa được xả chát kỹ (EC < 0.5 ms/cm, pH 5.8-6.5), ủ hoai vi sinh, sàng lọc kỹ xơ vụn bụi mịn. Cung cấp làm giá thể cao cấp trồng hoa lan dạ yến thảo và dâu tây công nghệ cao.",
      spec_volume: 30,
      spec_unit: "ton",
      spec_moisture: 18.0,
      spec_impurity_ratio: 0.5,
      spec_harvest_date: new Date("2026-05-20"),
      spec_expired_at: new Date("2026-11-20"),
      ai_status: "VERIFIED",
      ai_confidence_score: 97.2,
      ai_report_url: "/uploads/reports/ai_grading_report_pst_coconut001.pdf",
      price_per_unit: 2200,
      location: { type: "Point", coordinates: [108.43, 11.93] },
      images: ["/uploads/postings/coconut_coir_1.jpg"],
      status: "ACTIVE",
    });

    const post5 = await Posting.create({
      _id: "pst_ricehusk001",
      seller: seller4._id,
      category: catRiceHusk._id,
      title: "Vỏ trấu thô sấy khô nhà máy xay xát Thốt Nốt 100 tấn",
      description: "Nhà máy Thốt Nốt cung cấp vỏ trấu thô khô hoàn toàn, thu gom liên tục từ băng chuyền gạo thơm. Thích hợp làm đệm lót chuồng sinh học, đốt lò hơi hoặc làm xỉ silic bền vững xây dựng.",
      spec_volume: 100,
      spec_unit: "ton",
      spec_moisture: 9.8,
      spec_impurity_ratio: 2.0,
      spec_harvest_date: new Date("2026-05-25"),
      spec_expired_at: new Date("2026-11-25"),
      ai_status: "VERIFIED",
      ai_confidence_score: 94.6,
      price_per_unit: 650,
      location: { type: "Point", coordinates: [105.52, 10.28] },
      images: ["/uploads/postings/sugarcane_bagasse_1.jpg"], // reusing visually similar texture
      status: "ACTIVE",
    });

    const post6 = await Posting.create({
      _id: "pst_ricehusk002",
      seller: seller4._id,
      category: catRiceHusk._id,
      title: "Cám trấu, trấu xay mịn ép bánh số lượng ổn định",
      description: "Vỏ trấu được nghiền nhỏ dạng cám trấu thô mịn, độ đồng đều cao, hỗ trợ đóng bao 50kg dễ dàng vận chuyển hoặc nén thành bánh nhiệt lượng 4000 kcal/kg đốt lò công nghiệp sạch.",
      spec_volume: 50,
      spec_unit: "ton",
      spec_moisture: 10.5,
      spec_impurity_ratio: 1.0,
      spec_harvest_date: new Date("2026-05-28"),
      spec_expired_at: new Date("2026-11-28"),
      ai_status: "VERIFIED",
      ai_confidence_score: 93.1,
      price_per_unit: 900,
      location: { type: "Point", coordinates: [105.53, 10.29] },
      images: ["/uploads/postings/coffee_husk_2.jpg"],
      status: "ACTIVE",
    });

    const post7 = await Posting.create({
      _id: "pst_coconut002",
      seller: seller3._id,
      category: catCoconut._id,
      title: "Xơ vụn dừa ép bánh xuất khẩu 15kg/bánh - Bến Tre",
      description: "Mùn dừa tự nhiên đã ngâm xả chát EC < 0.4, phơi khô nén lực mạnh thành các bánh 15kg. Độ giãn nở gấp 5 lần khi ngâm nước, cực kỳ tiện lợi làm vườn nông nghiệp công nghệ cao đô thị.",
      spec_volume: 150,
      spec_unit: "ton",
      spec_moisture: 13.5,
      spec_impurity_ratio: 0.5,
      spec_harvest_date: new Date("2026-05-22"),
      spec_expired_at: new Date("2026-11-22"),
      ai_status: "VERIFIED",
      ai_confidence_score: 96.9,
      ai_report_url: "/uploads/reports/ai_grading_report_pst_coconut002.pdf",
      price_per_unit: 2600,
      location: { type: "Point", coordinates: [106.37, 10.24] },
      images: ["/uploads/postings/coconut_coir_1.jpg"],
      status: "ACTIVE",
    });

    const post8 = await Posting.create({
      _id: "pst_coconut003",
      seller: seller3._id,
      category: catCoconut._id,
      title: "Chỉ xơ dừa thô xé sợi đan thảm phủ gốc cây 20 tấn",
      description: "Chỉ xơ dừa thô được xé tách sợi cơ học từ vỏ quả dừa khô Bến Tre, chiều dài sợi đồng đều 10-25cm, chuyên dùng đan thảm chống xói mòn, dệt bao dây thừng hoặc quấn phủ giữ ẩm gốc cây vụ hè.",
      spec_volume: 20,
      spec_unit: "ton",
      spec_moisture: 16.0,
      spec_impurity_ratio: 1.2,
      spec_harvest_date: new Date("2026-05-24"),
      spec_expired_at: new Date("2026-11-24"),
      ai_status: "VERIFIED",
      ai_confidence_score: 91.0,
      price_per_unit: 1800,
      location: { type: "Point", coordinates: [106.38, 10.25] },
      images: ["/uploads/postings/coconut_coir_1.jpg"],
      status: "ACTIVE",
    });

    const post9 = await Posting.create({
      _id: "pst_sugarcane002",
      seller: seller4._id,
      category: catSugarcane._id,
      title: "Bã mía tươi nguyên chất từ máy ép làm thức ăn ủ chua",
      description: "Bã mía ngọt nguyên xơ ép tươi trong ngày, thu gom từ dây chuyền nước mía mía đường sạch, đóng tải 20kg vận chuyển nhanh. Phù hợp ủ chua phối trộn cám làm thức ăn thô xanh cho đàn dê và cừu.",
      spec_volume: 40,
      spec_unit: "ton",
      spec_moisture: 35.0,
      spec_impurity_ratio: 0.2,
      spec_harvest_date: new Date("2026-05-29"),
      spec_expired_at: new Date("2026-06-05"),
      ai_status: "PENDING",
      price_per_unit: 700,
      location: { type: "Point", coordinates: [105.52, 10.28] },
      images: ["/uploads/postings/sugarcane_bagasse_1.jpg"],
      status: "ACTIVE",
    });

    const post10 = await Posting.create({
      _id: "pst_corn002",
      seller: seller5._id,
      category: catCornStover._id,
      title: "Thân cây ngô ủ men vi sinh Gia Lai bò sữa Anova",
      description: "Thân ngô được cắt nhỏ vụ chín sữa, ủ men sinh học probiotic đóng bao jumbo 1000kg chuyên dụng, giữ trọn vẹn dinh dưỡng và có mùi thơm ngọt đặc trưng, kích thích tiêu hóa gia súc lớn cực tốt.",
      spec_volume: 60,
      spec_unit: "ton",
      spec_moisture: 22.0,
      spec_impurity_ratio: 1.0,
      spec_harvest_date: new Date("2026-05-18"),
      spec_expired_at: new Date("2026-11-18"),
      ai_status: "VERIFIED",
      ai_confidence_score: 95.1,
      price_per_unit: 1450,
      location: { type: "Point", coordinates: [108.01, 13.98] },
      images: ["/uploads/postings/corn_stover_1.jpg"],
      status: "ACTIVE",
    });

    console.log("📦 Postings seeded successfully (Total: 10).");

    // 5. SEED OFFERS (Total: 8 Offers)
    console.log("🤝 Seeding offers...");
    const offer1 = await Offer.create({
      _id: "ofr_sample01",
      posting: post1._id,
      buyer: buyer2._id,
      offered_price: 1350,
      offered_volume: 10,
      status: "PENDING",
    });

    const offer2 = await Offer.create({
      _id: "ofr_sample02",
      posting: post3._id,
      buyer: buyer1._id,
      offered_price: 1000,
      offered_volume: 5000,
      status: "ACCEPTED",
    });

    const offer3 = await Offer.create({
      _id: "ofr_sample03",
      posting: post5._id,
      buyer: buyer1._id,
      offered_price: 600,
      offered_volume: 50,
      status: "ACCEPTED",
    });

    const offer4 = await Offer.create({
      _id: "ofr_sample04",
      posting: post7._id,
      buyer: buyer5._id,
      offered_price: 2500,
      offered_volume: 100,
      status: "PENDING",
    });

    const offer5 = await Offer.create({
      _id: "ofr_sample05",
      posting: post10._id,
      buyer: buyer3._id,
      offered_price: 1400,
      offered_volume: 40,
      status: "ACCEPTED",
    });

    const offer6 = await Offer.create({
      _id: "ofr_sample06",
      posting: post6._id,
      buyer: buyer1._id,
      offered_price: 850,
      offered_volume: 20,
      status: "PENDING",
    });

    const offer7 = await Offer.create({
      _id: "ofr_sample07",
      posting: post8._id,
      buyer: buyer2._id,
      offered_price: 1700,
      offered_volume: 10,
      status: "REJECTED",
    });

    const offer8 = await Offer.create({
      _id: "ofr_sample08",
      posting: post8._id,
      buyer: buyer2._id,
      offered_price: 1800,
      offered_volume: 15,
      status: "PENDING",
    });

    console.log("🤝 Offers seeded successfully (Total: 8).");

    // 6. SEED ORDERS (Total: 5 Orders)
    console.log("📋 Seeding orders...");
    const order1 = await Order.create({
      _id: "ord_sample001",
      posting: post3._id,
      buyer: buyer1._id,
      seller: seller2._id,
      offer_price: 1000,
      quantity: 5000,
      total_amount: 5000000,
      status: "COMPLETED",
      escrow_status: "RELEASED",
      payment_ref: "TXN-ORD001",
      contract_hash: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
      contract_pdf_url: "/uploads/contracts/contract-ord_sample001.pdf",
      notes: "Giao nhận xe tải 5 tấn, hỗ trợ cân trọng tài đầu ngõ.",
    });

    const order2 = await Order.create({
      _id: "ord_sample002",
      posting: post1._id,
      buyer: buyer2._id,
      seller: seller1._id,
      offer_price: 1350,
      quantity: 10,
      total_amount: 13500,
      status: "CONFIRMED",
      escrow_status: "PENDING",
      contract_hash: "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9",
      contract_pdf_url: "/uploads/contracts/contract-ord_sample002.pdf",
      notes: "Giao gấp trong tuần này để kịp lót vườn lan.",
    });

    const order3 = await Order.create({
      _id: "ord_sample003",
      posting: post4._id,
      buyer: buyer2._id,
      seller: seller1._id,
      offer_price: 2200,
      quantity: 15,
      total_amount: 33000,
      status: "DISPUTED",
      escrow_status: "HELD",
      payment_ref: "TXN-ORD003",
      contract_hash: "f2ca1bb6c7e907d06dafe4687e579fce76b377f93e7f1a1d9426f86c8d7b3724",
      contract_pdf_url: "/uploads/contracts/contract-ord_sample003.pdf",
      notes: "Độ ẩm cam kết <18%. Yêu cầu đối chứng xơ dừa thô.",
    });

    const order4 = await Order.create({
      _id: "ord_sample004",
      posting: post5._id,
      buyer: buyer1._id,
      seller: seller4._id,
      offer_price: 600,
      quantity: 50,
      total_amount: 30000,
      status: "SHIPPING",
      escrow_status: "HELD",
      payment_ref: "TXN-ORD004",
      contract_hash: "5ec36dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
      contract_pdf_url: "/uploads/contracts/contract-ord_sample004.pdf",
      notes: "Giao tại kho khu công nghiệp Hòa Lạc, Hà Nội.",
    });

    const order5 = await Order.create({
      _id: "ord_sample005",
      posting: post10._id,
      buyer: buyer3._id,
      seller: seller5._id,
      offer_price: 1400,
      quantity: 40,
      total_amount: 56000,
      status: "CONFIRMED",
      escrow_status: "HELD",
      payment_ref: "TXN-ORD005",
      contract_hash: "9ba82dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
      contract_pdf_url: "/uploads/contracts/contract-ord_sample005.pdf",
      notes: "Thức ăn bò sữa ép Jumbo 1000kg. Vận chuyển xe tải mui bạt sạch sẽ.",
    });

    console.log("📋 Orders seeded successfully (Total: 5).");

    // 7. SEED CHATS (MESSAGES - 3 Conversations)
    console.log("💬 Seeding direct B2B chats...");
    
    // Conversation 1: Buyer 2 & Seller 1
    const convId1 = ["usr_buyer02", "usr_seller01"].sort().join("_");
    await Message.create({
      sender: buyer2._id,
      recipient: seller1._id,
      conversationId: convId1,
      message: "Chào Hợp tác xã Lâm Đồng, vỏ cà phê khô bên anh độ ẩm thực tế đo tại kho là bao nhiêu vậy ạ?",
      isRead: true,
      createdAt: new Date("2026-05-30T09:00:00Z"),
    });
    await Message.create({
      sender: seller1._id,
      recipient: buyer2._id,
      conversationId: convId1,
      message: "Chào anh, vỏ cà phê bên mình phơi nhà màng đạt chuẩn độ ẩm 11.5% - 12.5%. Anh lấy số lượng lớn thì tụi em bọc bao 50kg xếp pallet sạch sẽ nha.",
      isRead: true,
      createdAt: new Date("2026-05-30T09:10:00Z"),
    });
    await Message.create({
      sender: buyer2._id,
      recipient: seller1._id,
      conversationId: convId1,
      message: "Dạ vậy tốt quá, em đang định lấy thử 10 tấn trước, anh fix nhẹ giá 1350đ/kg rồi mình ký hợp đồng qua BioLoop nhé?",
      isRead: true,
      createdAt: new Date("2026-05-30T09:15:00Z"),
    });
    await Message.create({
      sender: seller1._id,
      recipient: buyer2._id,
      conversationId: convId1,
      message: "Ok anh nha, giá đó bên em hỗ trợ bốc xếp lên xe bên anh. Em vừa đồng ý báo giá rồi đó ạ, anh check ví ký quỹ để ký hợp đồng nha.",
      isRead: false,
      createdAt: new Date("2026-05-30T09:20:00Z"),
    });

    // Conversation 2: Buyer 3 & Seller 5
    const convId2 = ["usr_buyer03", "usr_seller05"].sort().join("_");
    await Message.create({
      sender: buyer3._id,
      recipient: seller5._id,
      conversationId: convId2,
      message: "Anova Feed đang cần ngô sinh khối ủ chua đóng bao Jumbo giao tại Bình Dương. Hạt ngô trong bao chiếm tỷ lệ bao nhiêu % khô vậy bạn?",
      isRead: true,
      createdAt: new Date("2026-05-30T14:00:00Z"),
    });
    await Message.create({
      sender: seller5._id,
      recipient: buyer3._id,
      conversationId: convId2,
      message: "Chào tập đoàn Anova, ngô bên mình cắt cả bắp ở giai đoạn chín sữa (khoảng 30% bắp). Ủ vi sinh giàu dinh dưỡng nên thơm ngọt lắm ạ. Bao Jumbo ép chặt 1 tấn có bạt chống ẩm.",
      isRead: true,
      createdAt: new Date("2026-05-30T14:15:00Z"),
    });
    await Message.create({
      sender: buyer3._id,
      recipient: seller5._id,
      conversationId: convId2,
      message: "Chúng tôi lấy 40 tấn trước, bạn đồng ý mức giá 1400đ/kg để bên vận chuyển mui bạt xếp lịch nhận hàng tuần sau nhé.",
      isRead: true,
      createdAt: new Date("2026-05-30T14:22:00Z"),
    });
    await Message.create({
      sender: seller5._id,
      recipient: buyer3._id,
      conversationId: convId2,
      message: "Nhất trí anh! Em đồng ý offer rồi. Tiền ký quỹ an toàn đã lên hệ thống, chúc hai bên hợp tác lâu dài.",
      isRead: true,
      createdAt: new Date("2026-05-30T14:30:00Z"),
    });

    // Conversation 3: Buyer 1 & Seller 4
    const convId3 = ["usr_buyer01", "usr_seller04"].sort().join("_");
    await Message.create({
      sender: buyer1._id,
      recipient: seller4._id,
      conversationId: convId3,
      message: "Bên mình cần vỏ trấu sấy khô độ ẩm dưới 10% giao Thạch Thất Hà Nội làm củi trấu sinh khối. Bên nhà máy có sẵn xe container hay xe tải gom bốc đầu sông không?",
      isRead: true,
      createdAt: new Date("2026-05-29T10:00:00Z"),
    });
    await Message.create({
      sender: seller4._id,
      recipient: buyer1._id,
      conversationId: convId3,
      message: "Chào GreenFuel, trấu Thốt Nốt bên mình sẵn sàng bốc lên sà lan đường thủy hoặc xe cont 40ft của Mekong Green Express. Trấu thơm, khô ráo 9.8% đạt chuẩn nha anh.",
      isRead: true,
      createdAt: new Date("2026-05-29T10:15:00Z"),
    });

    console.log("💬 Chats seeded successfully.");

    // 8. SEED NOTIFICATIONS
    console.log("🔔 Seeding notifications...");
    await Notification.create({
      recipient: seller1._id,
      type: "ORDER_CREATED",
      title: "Đơn hàng mới chờ thanh toán",
      message: "Doanh nghiệp Hữu cơ Đất Việt vừa tạo đơn hàng #ord_sample002 từ báo giá của bạn. Vui lòng đợi người mua ký quỹ thanh toán.",
      ref_model: "Order",
      ref_id: "ord_sample002",
      is_read: false,
    });

    await Notification.create({
      recipient: buyer1._id,
      type: "ORDER_COMPLETED",
      title: "Giao dịch thành công",
      message: "Đơn hàng #ord_sample001 đã được xác nhận hoàn tất. Điểm tín nhiệm tín dụng BioLoop của bạn đã tăng lên 99.",
      ref_model: "Order",
      ref_id: "ord_sample001",
      is_read: true,
    });

    await Notification.create({
      recipient: seller5._id,
      type: "ORDER_STATUS_CHANGED",
      title: "Tiền ký quỹ đã khóa",
      message: "Anova Feed vừa thanh toán và khóa 56.000đ ký quỹ thành công cho đơn ngô sinh khối #ord_sample005.",
      ref_model: "Order",
      ref_id: "ord_sample005",
      is_read: false,
    });

    await Notification.create({
      recipient: seller1._id,
      type: "DISPUTE_OPENED",
      title: "Tranh chấp phát sinh",
      message: "Đơn hàng xơ dừa #ord_sample003 đã bị chuyển sang trạng thái tranh chấp từ người mua Đất Việt Organic.",
      ref_model: "Order",
      ref_id: "ord_sample003",
      is_read: false,
    });

    console.log("🔔 Notifications seeded successfully.");

    // 9. SEED REVIEWS
    console.log("⭐ Seeding partner reviews...");
    await Review.create({
      order: "ord_sample001",
      reviewer: buyer1._id,
      reviewee: seller2._id,
      rating: 5,
      comment: "Thân cây ngô rất khô ráo, đóng gói bao lớn cẩn thận. Bác nông dân nhiệt tình hỗ trợ khuân vác lên xe tải lớn. Sẽ tiếp tục hợp tác lâu dài!",
    });

    await Review.create({
      order: "ord_sample001",
      reviewer: seller2._id,
      reviewee: buyer1._id,
      rating: 5,
      comment: "Công ty thanh toán tiền ký quỹ rất nhanh gọn, tài xế cư xử đúng mực, hỗ trợ cân đo trung thực.",
    });

    await Review.create({
      order: "ord_sample001",
      reviewer: seller1._id,
      reviewee: buyer2._id,
      rating: 4,
      comment: "Đất Việt thu mua giá cả hợp lý, thương lượng rõ ràng. Tuy nhiên do kẹt xe nên xe nhận hàng trễ 2 tiếng.",
    });

    console.log("⭐ Reviews seeded successfully.");

    console.log("🎉 EXTENSIVE DATABASE SEEDING COMPLETED SUCCESSFULLY!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding database failed:", error);
    process.exit(1);
  }
};

seedData();

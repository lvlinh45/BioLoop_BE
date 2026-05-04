import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/user.model.js";

dotenv.config();

const listUsers = async () => {
  try {
    if (!process.env.MONGODB_CONNECTION) {
      console.error("Error: MONGODB_CONNECTION not found in .env");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_CONNECTION);
    console.log("✅ Connected to MongoDB...");

    const users = await User.find({});
    
    if (users.length === 0) {
      console.log("⚠️ No accounts found in the database.");
    } else {
      console.log(`\n==========================================`);
      console.log(`   TOTAL ACCOUNTS: ${users.length}`);
      console.log(`==========================================\n`);
      
      users.forEach((user, index) => {
        console.log(`${index + 1}. [${user.role}] ${user.name}`);
        console.log(`   📧 Email:    ${user.email}`);
        console.log(`   📞 Phone:    ${user.phone}`);
        console.log(`   🏢 Entity:   ${user.entity_type}`);
        console.log(`   🛡️ Verified: ${user.is_verified ? "✅ YES" : "❌ NO"}`);
        console.log(`   📅 Created:  ${new Date(user.createdAt).toLocaleDateString()}`);
        console.log("------------------------------------------");
      });
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error listing users:", error.message);
    process.exit(1);
  }
};

listUsers();

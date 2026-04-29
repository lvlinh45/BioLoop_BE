import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const scanAllDatabases = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTION);
    console.log('🌐 ĐANG QUÉT TOÀN BỘ CLUSTER MONGODB...\n');

    const admin = mongoose.connection.db.admin();
    const dbs = await admin.listDatabases();

    console.log('📂 DANH SÁCH CÁC DATABASE TRÊN CLUSTER:');
    for (const dbInfo of dbs.databases) {
        console.log(`- ${dbInfo.name} (${dbInfo.sizeOnDisk} bytes)`);
    }

    console.log('\n🔍 KIỂM TRA CHI TIẾT TỪNG DB:');
    for (const dbInfo of dbs.databases) {
      if (['admin', 'local', 'config'].includes(dbInfo.name)) continue;
      
      const currentDb = mongoose.connection.useDb(dbInfo.name);
      const collections = await currentDb.db.listCollections().toArray();
      
      console.log(`\n--- Database: ${dbInfo.name} ---`);
      for (const col of collections) {
        const count = await currentDb.db.collection(col.name).countDocuments();
        if (count > 0) {
            console.log(`  > Collection [${col.name}] có ${count} bản ghi`);
            if (col.name === 'users') {
                const users = await currentDb.db.collection('users').find({}).toArray();
                console.log(`    👥 Users: ${users.map(u => u.email).join(', ')}`);
            }
        }
      }
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi quét Cluster:', error.message);
    process.exit(1);
  }
};

scanAllDatabases();

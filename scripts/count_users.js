import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const countUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTION);
    console.log('✅ Connected to MongoDB');
    
    const count = await mongoose.connection.db.collection('users').countDocuments();
    console.log(`\n📊 Total accounts in database: ${count}`);
    
    const roles = await mongoose.connection.db.collection('users').aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]).toArray();
    
    console.log('\n🔍 Breakdown by Role:');
    roles.forEach(r => console.log(` - ${r._id}: ${r.count}`));

    await mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

countUsers();

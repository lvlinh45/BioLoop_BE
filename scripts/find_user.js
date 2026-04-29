import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const findUserByTaxCode = async (taxCode) => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTION);
    const user = await mongoose.connection.db.collection('users').findOne({ profile_tax_code: taxCode });
    
    if (user) {
      console.log(`\n🔍 Found User with Tax Code ${taxCode}:`);
      console.log(` - Name: ${user.name}`);
      console.log(` - Email: ${user.email}`);
      console.log(` - Role: ${user.role}`);
    } else {
      console.log(`\n❌ No user found with Tax Code: ${taxCode}`);
    }

    await mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
};

findUserByTaxCode('056204112168');

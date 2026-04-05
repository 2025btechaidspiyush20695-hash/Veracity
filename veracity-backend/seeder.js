import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/userModel.js';
import connectDB from './config/db.js';

dotenv.config();

// Connect to Database
connectDB();

const seedAdminUser = async () => {
  try {
    // Prevent creating duplicate admin users if running seed multiple times
    const adminExists = await User.findOne({ email: 'admin@veracity.com' });
    
    if (adminExists) {
      console.log('✅ Admin User already exists in Database: admin@veracity.com');
      process.exit();
    }

    const adminUser = {
      name: 'System Administrator',
      email: 'admin@veracity.com',
      // The Mongoose pre-save hook in userModel.js will automatically hash this using bcrypt!
      password: 'securepassword', 
      role: 'admin',
      isBlocked: false,
    };

    await User.create(adminUser);
    
    console.log('✅ Database Seeded Logically! Initial Super Admin User created.');
    process.exit();
  } catch (error) {
    console.error(`❌ Seeder Error: ${error.message}`);
    process.exit(1);
  }
};

seedAdminUser();

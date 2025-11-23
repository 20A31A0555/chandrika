// Database Initialization Script
import mongoose from 'mongoose';
import User from '../models/User';
import config from '../config/config';

async function initDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.database.uri);
    console.log('✅ Connected to MongoDB');

    // Check if admin user exists
    const adminExists = await User.findOne({ username: 'admin' });

    if (!adminExists) {
      // Create default admin user
      const admin = new User({
        username: 'admin',
        passwordHash: 'admin123', // Will be hashed by pre-save hook
        fullName: 'System Administrator',
        email: 'admin@chandrikaenterprises.com',
        isActive: true,
      });

      await admin.save();
      console.log('✅ Default admin user created');
      console.log('   Username: admin');
      console.log('   Password: admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Close connection
    await mongoose.connection.close();
    console.log('✅ Database initialization completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();

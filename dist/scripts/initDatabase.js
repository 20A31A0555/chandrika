"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Database Initialization Script
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = __importDefault(require("../models/User"));
const config_1 = __importDefault(require("../config/config"));
async function initDatabase() {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(config_1.default.database.uri);
        console.log('✅ Connected to MongoDB');
        // Check if admin user exists
        const adminExists = await User_1.default.findOne({ username: 'admin' });
        if (!adminExists) {
            // Create default admin user
            const admin = new User_1.default({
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
        }
        else {
            console.log('ℹ️  Admin user already exists');
        }
        // Close connection
        await mongoose_1.default.connection.close();
        console.log('✅ Database initialization completed');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Database initialization failed:', error);
        process.exit(1);
    }
}
initDatabase();
//# sourceMappingURL=initDatabase.js.map
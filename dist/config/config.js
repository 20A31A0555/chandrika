"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Configuration settings
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config();
const config = {
    server: {
        env: process.env.NODE_ENV || 'development',
        port: parseInt(process.env.PORT || '5000', 10),
        host: process.env.HOST || 'localhost',
    },
    database: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/invoice_system',
        options: {
            retryWrites: true,
            w: 'majority',
        },
    },
    security: {
        jwtSecret: process.env.JWT_SECRET || 'change-this-secret-key-in-production',
        sessionSecret: process.env.SESSION_SECRET || 'change-this-session-secret-in-production',
        jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
        cookieMaxAge: parseInt(process.env.COOKIE_MAX_AGE || '604800000', 10), // 7 days
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    upload: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
        uploadDir: path_1.default.join(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
        pdfDir: path_1.default.join(__dirname, '../../', process.env.PDF_DIR || 'invoices'),
    },
    company: {
        name: process.env.COMPANY_NAME || 'Chandrika Enterprises',
        address: process.env.COMPANY_ADDRESS || 'D.no: 18-1-69, Estate Road, Near Mehar Complex, SriRam Nagar, Samalkot, Andhra Pradesh - 533440',
        phone: process.env.COMPANY_PHONE || '+91 9441942122',
        email: process.env.COMPANY_EMAIL || 'chandrikaenterprisessamalkot@gmail.com',
        gstin: process.env.COMPANY_GSTIN || '37ESVPM9846R1Z1',
    },
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5000',
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
    },
};
exports.default = config;
//# sourceMappingURL=config.js.map
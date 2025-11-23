"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../config/config"));
const authMiddleware = (req, res, next) => {
    try {
        // Check for JWT token in cookie or Authorization header
        const token = req.cookies?.token ||
            req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            res.status(401).json({ success: false, error: 'Authentication required' });
            return;
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, config_1.default.security.jwtSecret);
        req.userId = decoded.userId;
        req.username = decoded.username;
        next();
    }
    catch (error) {
        res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
};
exports.authMiddleware = authMiddleware;
const generateToken = (userId, username) => {
    return jsonwebtoken_1.default.sign({ userId, username }, config_1.default.security.jwtSecret, { expiresIn: config_1.default.security.jwtExpiresIn });
};
exports.generateToken = generateToken;
//# sourceMappingURL=auth.js.map
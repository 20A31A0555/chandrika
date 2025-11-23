"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Auth Routes
const express_1 = require("express");
const User_1 = __importDefault(require("../models/User"));
const auth_1 = require("../middleware/auth");
const config_1 = __importDefault(require("../config/config"));
const router = (0, express_1.Router)();
// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            res.status(400).json({
                success: false,
                error: 'Please provide username and password',
            });
            return;
        }
        // Find user
        const user = await User_1.default.findOne({ username, isActive: true });
        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid username or password',
            });
            return;
        }
        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                error: 'Invalid username or password',
            });
            return;
        }
        // Update last login
        user.lastLogin = new Date();
        await user.save();
        // Generate token
        const token = (0, auth_1.generateToken)(user._id.toString(), user.username);
        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: config_1.default.server.env === 'production',
            maxAge: config_1.default.security.cookieMaxAge,
            sameSite: 'strict',
        });
        res.json({
            success: true,
            message: `Welcome back, ${user.fullName || user.username}!`,
            user: {
                id: user._id,
                username: user.username,
                fullName: user.fullName,
                email: user.email,
            },
            token,
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Login failed',
        });
    }
});
// Logout
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({
        success: true,
        message: 'Logged out successfully',
    });
});
// Register (for creating new users)
router.post('/register', async (req, res) => {
    try {
        const { username, password, email, fullName } = req.body;
        if (!username || !password) {
            res.status(400).json({
                success: false,
                error: 'Username and password are required',
            });
            return;
        }
        // Check if user exists
        const existingUser = await User_1.default.findOne({ username });
        if (existingUser) {
            res.status(400).json({
                success: false,
                error: 'Username already exists',
            });
            return;
        }
        // Create user
        const user = new User_1.default({
            username,
            passwordHash: password, // Will be hashed by pre-save hook
            email,
            fullName,
        });
        await user.save();
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
            },
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Registration failed',
        });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map
// Auth Routes
import { Router, Request, Response } from 'express';
import User from '../models/User';
import { generateToken } from '../middleware/auth';
import config from '../config/config';

const router = Router();

// Login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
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
    const user = await User.findOne({ username, isActive: true });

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
    const token = generateToken(user._id.toString(), user.username);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: config.server.env === 'production',
      maxAge: config.security.cookieMaxAge,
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
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed',
    });
  }
});

// Logout
router.post('/logout', (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// Register (for creating new users)
router.post('/register', async (req: Request, res: Response): Promise<void> => {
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
    const existingUser = await User.findOne({ username });

    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'Username already exists',
      });
      return;
    }

    // Create user
    const user = new User({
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
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed',
    });
  }
});

export default router;

// Authentication Middleware
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/config';

export interface AuthRequest extends Request {
  userId?: string;
  username?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Check for JWT token in cookie or Authorization header
    const token =
      req.cookies?.token ||
      req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, config.security.jwtSecret) as {
      userId: string;
      username: string;
    };

    req.userId = decoded.userId;
    req.username = decoded.username;

    next();
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
};

export const generateToken = (userId: string, username: string): string => {
  return jwt.sign(
    { userId, username },
    config.security.jwtSecret,
    { expiresIn: config.security.jwtExpiresIn } as jwt.SignOptions
  );
};

import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    // Check if user exists
    let user = await User.findOne({ username });
    
    // For local dev, auto-create admin if it doesn't exist (only first time)
    if (!user && username === (process.env.ADMIN_USERNAME || 'admin')) {
      user = new User({
        username,
        password: process.env.ADMIN_PASSWORD || 'adminpassword',
        role: 'admin'
      });
      await user.save();
    }
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await (user as any).comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key',
      { expiresIn: '1d' }
    );

    res.json({ token, username: user.username, role: user.role });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyToken = async (req: Request, res: Response) => {
  res.json({ valid: true, user: (req as any).user });
};

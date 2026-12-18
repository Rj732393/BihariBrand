import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findByEmail, findById } from '../models/usermodel.js';

// POST /api/auth/admin-login
export async function adminLogin(req, res) {
  try {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email aur password dono chahiye' });
    }

    const user = await findByEmail(email);

    const ok =
      user &&
      user.IsActive &&
      user.Role === 'admin' &&
      (await bcrypt.compare(password, user.PasswordHash));

    if (!ok) {
      return res.status(401).json({ message: 'Email ya password galat hai' });
    }

    const token = jwt.sign(
      { id: user.Id, role: user.Role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.Id,
        fullName: user.FullName,
        email: user.Email,
        role: user.Role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/auth/me
export async function me(req, res) {
  try {
    const user = await findById(req.user.id);
    if (!user || !user.IsActive) {
      return res.status(401).json({ message: 'User not found' });
    }
    res.json({
      user: {
        id: user.Id,
        fullName: user.FullName,
        email: user.Email,
        role: user.Role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}
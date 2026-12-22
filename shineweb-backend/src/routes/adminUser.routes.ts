import { Router } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.use(requireAuth, requireAdmin);
router.get('/', asyncHandler(async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
}));
router.post('/', asyncHandler(async (req, res) => {
  const { name, email, password, role = 'admin', active = true } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 12 || role !== 'admin') {
    res.status(400).json({ success: false, message: 'Provide a name, valid email, password (minimum 12 characters), and valid role.' }); return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash, role, active: Boolean(active) });
  res.status(201).json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active } });
}));
router.patch('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid user ID' }); return; }
  const { name, email, role, active, password } = req.body || {};
  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = String(name).trim();
  if (email !== undefined) update.email = String(email).toLowerCase().trim();
  if (role !== undefined && role === 'admin') update.role = 'admin';
  if (active !== undefined) update.active = Boolean(active);
  if (password !== undefined) {
    if (typeof password !== 'string' || password.length < 12) { res.status(400).json({ success: false, message: 'Password must contain at least 12 characters.' }); return; }
    update.passwordHash = await bcrypt.hash(password, 12);
  }
  if (!Object.keys(update).length) { res.status(400).json({ success: false, message: 'No valid fields supplied.' }); return; }
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-passwordHash');
  if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
  res.json({ success: true, data: user });
}));
router.delete('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid user ID' }); return; }
  if (req.params.id === (req as any).user?.id) { res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' }); return; }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
  res.json({ success: true, message: 'User deleted successfully' });
}));
export default router;

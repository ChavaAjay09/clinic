import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { User } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const createUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const existing = await User.findOne({ mobile: req.body.mobile });
  if (existing) throw new AppError('User with this mobile already exists', 409);

  const user = await User.create(req.body);
  res.status(201).json({ success: true, user });
});

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.user!.role !== 'super_admin') {
    filter.clinicId = req.user!.clinicId;
  }

  const users = await User.find(filter)
    .select('-__v')
    .populate('clinicId', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, users });
});

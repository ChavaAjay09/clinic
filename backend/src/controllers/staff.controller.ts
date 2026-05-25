import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Staff, User } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const createStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, mobile, email, designation, department, branchId, role } = req.body;

  let user = await User.findOne({ mobile });
  if (!user) {
    user = await User.create({
      mobile,
      name,
      email,
      role: role || 'receptionist',
      clinicId: req.user!.clinicId,
      branchId,
    });
  }

  const staff = await Staff.create({
    userId: user._id,
    clinicId: req.user!.clinicId,
    branchId,
    designation,
    department,
  });

  const populated = await Staff.findById(staff._id).populate('userId', 'name mobile email role');

  res.status(201).json({ success: true, staff: populated });
});

export const getStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const staff = await Staff.find({ clinicId: req.user!.clinicId })
    .populate('userId', 'name mobile email role isActive')
    .populate('branchId', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, staff });
});

export const updateStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const staff = await Staff.findOneAndUpdate(
    { _id: req.params.id, clinicId: req.user!.clinicId },
    req.body,
    { new: true }
  ).populate('userId', 'name mobile email role');

  if (!staff) throw new AppError('Staff not found', 404);
  res.json({ success: true, staff });
});

export const deleteStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const staff = await Staff.findOneAndDelete({
    _id: req.params.id,
    clinicId: req.user!.clinicId,
  });
  if (!staff) throw new AppError('Staff not found', 404);
  await User.findByIdAndUpdate(staff.userId, { isActive: false });
  res.json({ success: true, message: 'Staff deactivated' });
});

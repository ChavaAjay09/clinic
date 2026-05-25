import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Branch } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const createBranch = asyncHandler(async (req: AuthRequest, res: Response) => {
  const branch = await Branch.create({
    ...req.body,
    clinicId: req.user!.clinicId,
  });
  res.status(201).json({ success: true, branch });
});

export const getBranches = asyncHandler(async (req: AuthRequest, res: Response) => {
  const branches = await Branch.find({ clinicId: req.user!.clinicId }).sort({ name: 1 });
  res.json({ success: true, branches });
});

export const updateBranch = asyncHandler(async (req: AuthRequest, res: Response) => {
  const branch = await Branch.findOneAndUpdate(
    { _id: req.params.id, clinicId: req.user!.clinicId },
    req.body,
    { new: true }
  );
  if (!branch) throw new AppError('Branch not found', 404);
  res.json({ success: true, branch });
});

export const deleteBranch = asyncHandler(async (req: AuthRequest, res: Response) => {
  const branch = await Branch.findOneAndDelete({
    _id: req.params.id,
    clinicId: req.user!.clinicId,
  });
  if (!branch) throw new AppError('Branch not found', 404);
  res.json({ success: true, message: 'Branch deleted' });
});

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Clinic, User } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { getPagination, buildPaginationResult } from '../utils/pagination';

export const createClinic = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clinic = await Clinic.create({
    ...req.body,
    adminId: req.user!._id,
    status: 'pending',
  });

  await User.findByIdAndUpdate(req.user!._id, {
    clinicId: clinic._id,
    role: 'clinic_admin',
  });

  res.status(201).json({ success: true, clinic });
});

export const getAllClinics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search, status } = req.query;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [clinics, total] = await Promise.all([
    Clinic.find(filter)
      .populate('adminId', 'name mobile email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Clinic.countDocuments(filter),
  ]);

  res.json({
    success: true,
    ...buildPaginationResult(clinics, total, page, limit),
  });
});

export const getClinicById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clinic = await Clinic.findById(req.params.id).populate('adminId', 'name mobile email');
  if (!clinic) throw new AppError('Clinic not found', 404);
  res.json({ success: true, clinic });
});

export const updateClinicStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  const clinic = await Clinic.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!clinic) throw new AppError('Clinic not found', 404);
  res.json({ success: true, clinic });
});

export const updateClinicProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clinicId = req.user!.clinicId?.toString() || req.params.id;
  const clinic = await Clinic.findByIdAndUpdate(clinicId, req.body, { new: true });
  if (!clinic) throw new AppError('Clinic not found', 404);
  res.json({ success: true, clinic });
});

export const getMyClinic = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clinic = await Clinic.findById(req.user!.clinicId);
  if (!clinic) throw new AppError('Clinic not found', 404);
  res.json({ success: true, clinic });
});

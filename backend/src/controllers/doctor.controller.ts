import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Doctor, User } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { getPagination, buildPaginationResult } from '../utils/pagination';

export const createDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, mobile, email, specialization, qualification, experience, consultationFee, branchId } = req.body;

  let user = await User.findOne({ mobile });
  if (!user) {
    user = await User.create({
      mobile,
      name,
      email,
      role: 'doctor',
      clinicId: req.user!.clinicId,
      branchId,
    });
  } else {
    user.role = 'doctor';
    user.clinicId = req.user!.clinicId;
    user.branchId = branchId;
    await user.save();
  }

  const certificateUrl = req.file
    ? `/uploads/certificates/${req.file.filename}`
    : undefined;

  const doctor = await Doctor.create({
    userId: user._id,
    clinicId: req.user!.clinicId,
    branchId,
    specialization,
    qualification,
    experience: experience || 0,
    consultationFee: consultationFee || 500,
    certificateUrl,
  });

  const populated = await Doctor.findById(doctor._id).populate('userId', 'name mobile email');

  res.status(201).json({ success: true, doctor: populated });
});

export const getDoctors = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { clinicId: req.user!.clinicId };

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .populate('userId', 'name mobile email isActive')
      .populate('branchId', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Doctor.countDocuments(filter),
  ]);

  res.json({
    success: true,
    ...buildPaginationResult(doctors, total, page, limit),
  });
});

export const getDoctorById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await Doctor.findOne({
    _id: req.params.id,
    clinicId: req.user!.clinicId,
  })
    .populate('userId', 'name mobile email')
    .populate('branchId', 'name');

  if (!doctor) throw new AppError('Doctor not found', 404);
  res.json({ success: true, doctor });
});

export const updateDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const update: Record<string, unknown> = { ...req.body };
  if (req.file) {
    update.certificateUrl = `/uploads/certificates/${req.file.filename}`;
  }

  const doctor = await Doctor.findOneAndUpdate(
    { _id: req.params.id, clinicId: req.user!.clinicId },
    update,
    { new: true }
  ).populate('userId', 'name mobile email');

  if (!doctor) throw new AppError('Doctor not found', 404);
  res.json({ success: true, doctor });
});

export const getMyDoctorProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await Doctor.findOne({ userId: req.user!._id })
    .populate('userId', 'name mobile email')
    .populate('branchId', 'name')
    .populate('clinicId', 'name');

  if (!doctor) throw new AppError('Doctor profile not found', 404);
  res.json({ success: true, doctor });
});

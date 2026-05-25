import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Patient } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { getPagination, buildPaginationResult } from '../utils/pagination';

export const createPatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await Patient.create({
    ...req.body,
    clinicId: req.user!.clinicId,
    registeredBy: req.user!._id,
  });
  res.status(201).json({ success: true, patient });
});

export const getPatients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search } = req.query;

  const filter: Record<string, unknown> = { clinicId: req.user!.clinicId };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
    ];
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Patient.countDocuments(filter),
  ]);

  res.json({
    success: true,
    ...buildPaginationResult(patients, total, page, limit),
  });
});

export const getPatientById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await Patient.findOne({
    _id: req.params.id,
    clinicId: req.user!.clinicId,
  });
  if (!patient) throw new AppError('Patient not found', 404);
  res.json({ success: true, patient });
});

export const updatePatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await Patient.findOneAndUpdate(
    { _id: req.params.id, clinicId: req.user!.clinicId },
    req.body,
    { new: true }
  );
  if (!patient) throw new AppError('Patient not found', 404);
  res.json({ success: true, patient });
});

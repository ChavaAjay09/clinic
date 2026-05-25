import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Prescription, Doctor, Appointment } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const createPrescription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await Doctor.findOne({ userId: req.user!._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  const appointment = await Appointment.findById(req.body.appointmentId);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const attachmentUrl = req.file
    ? `/uploads/prescriptions/${req.file.filename}`
    : undefined;

  let medicines = req.body.medicines;
  if (typeof medicines === 'string') {
    try {
      medicines = JSON.parse(medicines);
    } catch {
      medicines = [];
    }
  }

  const prescription = await Prescription.create({
    ...req.body,
    medicines: medicines || [],
    doctorId: doctor._id,
    patientId: appointment.patientId,
    clinicId: appointment.clinicId,
    attachmentUrl,
  });

  await Appointment.findByIdAndUpdate(appointment._id, {
    status: 'completed',
    completedAt: new Date(),
  });

  const populated = await Prescription.findById(prescription._id)
    .populate('patientId', 'name mobile age')
    .populate('appointmentId', 'token appointmentDate');

  res.status(201).json({ success: true, prescription: populated });
});

export const getPrescriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const filter: Record<string, unknown> = {};

  if (req.user!.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user!._id });
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    filter.doctorId = doctor._id;
  } else {
    filter.clinicId = req.user!.clinicId;
  }

  if (req.query.patientId) filter.patientId = req.query.patientId;

  const prescriptions = await Prescription.find(filter)
    .populate('patientId', 'name mobile')
    .populate('appointmentId', 'token')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ success: true, prescriptions });
});

export const getPrescriptionById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate('patientId')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    })
    .populate('appointmentId');

  if (!prescription) throw new AppError('Prescription not found', 404);
  res.json({ success: true, prescription });
});

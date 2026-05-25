import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Appointment, Doctor, Patient } from '../models';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { getPagination, buildPaginationResult } from '../utils/pagination';
import { generateAppointmentToken } from '../utils/tokenGenerator';

const getTodayRange = () => {
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return { today, tomorrow };
};

export const createAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { patientId, doctorId, branchId, symptoms, fee } = req.body;
  const appointmentDate = req.body.appointmentDate
    ? new Date(req.body.appointmentDate)
    : new Date();

  const doctor = await Doctor.findOne({
    _id: doctorId,
    clinicId: req.user!.clinicId,
  });
  if (!doctor) throw new AppError('Doctor not found', 404);

  const patient = await Patient.findOne({
    _id: patientId,
    clinicId: req.user!.clinicId,
  });
  if (!patient) throw new AppError('Patient not found', 404);

  const dayStart = new Date(appointmentDate);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const todayCount = await Appointment.countDocuments({
    clinicId: req.user!.clinicId,
    doctorId,
    appointmentDate: { $gte: dayStart, $lt: dayEnd },
    status: { $ne: 'cancelled' },
  });

  const queueNumber = todayCount + 1;
  const token = generateAppointmentToken(todayCount);

  const appointment = await Appointment.create({
    clinicId: req.user!.clinicId,
    branchId,
    patientId,
    doctorId,
    token,
    queueNumber,
    appointmentDate: dayStart,
    symptoms,
    fee: fee ?? doctor.consultationFee,
    createdBy: req.user!._id,
    status: 'in_queue',
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('patientId', 'name mobile age gender')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    });

  res.status(201).json({ success: true, appointment: populated });
});

export const getAppointments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status, date, doctorId } = req.query;

  const filter: Record<string, unknown> = { clinicId: req.user!.clinicId };
  if (status) filter.status = status;
  if (doctorId) filter.doctorId = doctorId;
  if (date) {
    const parts = (date as string).split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
      const [year, month, day] = parts;
      const start = new Date(Date.UTC(year, month - 1, day));
      const end = new Date(Date.UTC(year, month - 1, day + 1));
      filter.appointmentDate = { $gte: start, $lt: end };
    }
  }

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('patientId', 'name mobile age gender')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name' },
      })
      .sort({ queueNumber: 1 })
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);

  res.json({
    success: true,
    ...buildPaginationResult(appointments, total, page, limit),
  });
});

export const getTodayAppointments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { today, tomorrow } = getTodayRange();
  const filter: Record<string, unknown> = {
    appointmentDate: { $gte: today, $lt: tomorrow },
    status: { $ne: 'cancelled' },
  };

  if (req.user!.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user!._id });
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    filter.doctorId = doctor._id;
  } else {
    filter.clinicId = req.user!.clinicId;
  }

  const appointments = await Appointment.find(filter)
    .populate('patientId', 'name mobile age gender bloodGroup medicalHistory')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    })
    .sort({ queueNumber: 1 });

  res.json({ success: true, appointments });
});

export const getQueue = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { today, tomorrow } = getTodayRange();

  const filter: Record<string, unknown> = {
    appointmentDate: { $gte: today, $lt: tomorrow },
    status: { $in: ['in_queue', 'in_progress'] },
  };

  if (req.user!.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user!._id });
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    filter.doctorId = doctor._id;
  } else if (req.user!.role !== 'super_admin' && req.user!.clinicId) {
    filter.clinicId = req.user!.clinicId;
  }

  const queue = await Appointment.find(filter)
    .populate('patientId', 'name mobile')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    })
    .sort({ queueNumber: 1 });

  res.json({ success: true, queue });
});

export const updateAppointmentStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, notes } = req.body;
  const update: Record<string, unknown> = { status };
  if (notes) update.notes = notes;
  if (status === 'completed') update.completedAt = new Date();

  const filter: Record<string, unknown> = { _id: req.params.id };

  if (req.user!.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user!._id });
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    filter.doctorId = doctor._id;
  } else {
    filter.clinicId = req.user!.clinicId;
  }

  const appointment = await Appointment.findOneAndUpdate(filter, update, { new: true })
    .populate('patientId', 'name mobile age gender')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    });

  if (!appointment) throw new AppError('Appointment not found', 404);
  res.json({ success: true, appointment });
});

export const getAppointmentById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    clinicId: req.user!.clinicId,
  })
    .populate('patientId')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name' },
    });

  if (!appointment) throw new AppError('Appointment not found', 404);
  res.json({ success: true, appointment });
});

import { Router } from 'express';
import authRoutes from './auth.routes';
import clinicRoutes from './clinic.routes';
import branchRoutes from './branch.routes';
import doctorRoutes from './doctor.routes';
import staffRoutes from './staff.routes';
import patientRoutes from './patient.routes';
import appointmentRoutes from './appointment.routes';
import prescriptionRoutes from './prescription.routes';
import analyticsRoutes from './analytics.routes';
import userRoutes from './user.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'ClinicX AI API is running', version: '1.0.0' });
});

router.use('/auth', authRoutes);
router.use('/clinics', clinicRoutes);
router.use('/branches', branchRoutes);
router.use('/doctors', doctorRoutes);
router.use('/staff', staffRoutes);
router.use('/patients', patientRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/users', userRoutes);

export default router;

import { Router } from 'express';
import {
  createAppointment,
  getAppointments,
  getTodayAppointments,
  getQueue,
  updateAppointmentStatus,
  getAppointmentById,
} from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} from '../validators/appointment.validator';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('receptionist', 'clinic_admin'),
  validate(createAppointmentSchema),
  createAppointment
);
router.get('/today', authorize('doctor', 'receptionist', 'clinic_admin'), getTodayAppointments);
router.get('/queue', authorize('receptionist', 'clinic_admin', 'doctor', 'super_admin'), getQueue);
router.get('/', authorize('receptionist', 'clinic_admin', 'doctor'), getAppointments);
router.get('/:id', authorize('receptionist', 'clinic_admin', 'doctor'), getAppointmentById);
router.patch(
  '/:id/status',
  authorize('doctor', 'receptionist', 'clinic_admin'),
  validate(updateAppointmentStatusSchema),
  updateAppointmentStatus
);

export default router;

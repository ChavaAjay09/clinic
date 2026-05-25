import { Router } from 'express';
import {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  getMyDoctorProfile,
} from '../controllers/doctor.controller';
import { authenticate, authorize } from '../middleware/auth';
import { uploadCertificate } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.get('/me', authorize('doctor'), getMyDoctorProfile);
router.get('/', authorize('clinic_admin', 'receptionist', 'doctor'), getDoctors);
router.get('/:id', authorize('clinic_admin', 'receptionist'), getDoctorById);
router.post(
  '/',
  authorize('clinic_admin'),
  uploadCertificate,
  createDoctor
);
router.patch(
  '/:id',
  authorize('clinic_admin'),
  uploadCertificate,
  updateDoctor
);

export default router;

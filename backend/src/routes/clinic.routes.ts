import { Router } from 'express';
import {
  createClinic,
  getAllClinics,
  getClinicById,
  updateClinicStatus,
  updateClinicProfile,
  getMyClinic,
} from '../controllers/clinic.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createClinicSchema,
  updateClinicStatusSchema,
  updateClinicProfileSchema,
} from '../validators/clinic.validator';

const router = Router();

router.use(authenticate);

router.post('/', authorize('clinic_admin'), validate(createClinicSchema), createClinic);
router.get('/', authorize('super_admin'), getAllClinics);
router.get('/my', authorize('clinic_admin', 'doctor', 'receptionist'), getMyClinic);
router.get('/:id', authorize('super_admin'), getClinicById);
router.patch(
  '/:id/status',
  authorize('super_admin'),
  validate(updateClinicStatusSchema),
  updateClinicStatus
);
router.patch(
  '/profile',
  authorize('clinic_admin'),
  validate(updateClinicProfileSchema),
  updateClinicProfile
);

export default router;

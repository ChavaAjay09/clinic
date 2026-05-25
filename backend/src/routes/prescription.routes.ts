import { Router } from 'express';
import {
  createPrescription,
  getPrescriptions,
  getPrescriptionById,
} from '../controllers/prescription.controller';
import { authenticate, authorize } from '../middleware/auth';
import { uploadPrescription } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.post('/', authorize('doctor'), uploadPrescription, createPrescription);
router.get('/', authorize('doctor', 'clinic_admin', 'receptionist'), getPrescriptions);
router.get('/:id', authorize('doctor', 'clinic_admin', 'receptionist'), getPrescriptionById);

export default router;

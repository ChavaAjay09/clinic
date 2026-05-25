import { Router } from 'express';
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
} from '../controllers/patient.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createPatientSchema } from '../validators/patient.validator';

const router = Router();

router.use(authenticate);
router.use(authorize('receptionist', 'clinic_admin', 'doctor'));

router.post('/', validate(createPatientSchema), createPatient);
router.get('/', getPatients);
router.get('/:id', getPatientById);
router.patch('/:id', updatePatient);

export default router;

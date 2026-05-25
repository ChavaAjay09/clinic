import { Router } from 'express';
import {
  createStaff,
  getStaff,
  updateStaff,
  deleteStaff,
} from '../controllers/staff.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('clinic_admin'));

router.post('/', createStaff);
router.get('/', getStaff);
router.patch('/:id', updateStaff);
router.delete('/:id', deleteStaff);

export default router;

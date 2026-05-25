import { Router } from 'express';
import {
  getSuperAdminAnalytics,
  getClinicAnalytics,
} from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/super-admin', authorize('super_admin'), getSuperAdminAnalytics);
router.get('/clinic', authorize('clinic_admin', 'doctor', 'receptionist'), getClinicAnalytics);

export default router;

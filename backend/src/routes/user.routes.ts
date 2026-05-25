import { Router } from 'express';
import { createUser, getUsers } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { registerUserSchema } from '../validators/auth.validator';

const router = Router();

router.use(authenticate);
router.use(authorize('super_admin', 'clinic_admin'));

router.post('/', validate(registerUserSchema), createUser);
router.get('/', getUsers);

export default router;

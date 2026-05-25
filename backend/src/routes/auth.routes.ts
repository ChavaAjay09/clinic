import { Router } from 'express';
import { firebaseLogin, getProfile } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

const firebaseLoginSchema = z.object({
  body: z.object({
    idToken: z.string().min(10, 'Firebase idToken is required'),
  }),
});

router.post('/firebase', validate(firebaseLoginSchema), firebaseLogin);
router.get('/profile', authenticate, getProfile);

export default router;

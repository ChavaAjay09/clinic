import { Router } from 'express';
import {
  createBranch,
  getBranches,
  updateBranch,
  deleteBranch,
} from '../controllers/branch.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('clinic_admin'));

router.post('/', createBranch);
router.get('/', getBranches);
router.patch('/:id', updateBranch);
router.delete('/:id', deleteBranch);

export default router;

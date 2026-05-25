import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

export const firebaseLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { idToken } = req.body;
  if (!idToken) {
    res.status(400).json({ success: false, message: 'Firebase idToken is required' });
    return;
  }

  const { user, token } = await AuthService.firebaseLogin(idToken);

  res.json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      mobile: user.mobile,
      name: user.name,
      email: user.email,
      role: user.role,
      clinicId: user.clinicId,
      branchId: user.branchId,
    },
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await AuthService.getProfile(req.user!._id.toString());
  res.json({ success: true, user });
});

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AnalyticsService } from '../services/analytics.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getSuperAdminAnalytics = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const analytics = await AnalyticsService.getSuperAdminAnalytics();
  res.json({ success: true, analytics });
});

export const getClinicAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clinicId = req.user!.clinicId?.toString();
  if (!clinicId) {
    res.status(400).json({ success: false, message: 'Clinic ID required' });
    return;
  }
  const analytics = await AnalyticsService.getClinicAnalytics(clinicId);
  res.json({ success: true, analytics });
});

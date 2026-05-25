import jwt from 'jsonwebtoken';
import { User, IUser } from '../models';
import { AppError } from '../utils/AppError';
import { getFirebaseAuth, normalizeIndianMobile } from '../config/firebase';

export class AuthService {
  static async firebaseLogin(idToken: string): Promise<{ user: IUser; token: string }> {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new AppError('Firebase is not configured on the server', 503);
    }

    let decoded;
    try {
      decoded = await auth.verifyIdToken(idToken);
    } catch {
      throw new AppError('Invalid Firebase token', 401);
    }

    const mobile = normalizeIndianMobile(decoded.phone_number);
    if (!mobile) {
      throw new AppError('Phone number not found in Firebase token', 400);
    }

    const user = await User.findOne({ mobile });
    if (!user || !user.isActive) {
      throw new AppError('Mobile number not registered. Please contact your clinic admin.', 404);
    }

    if (decoded.uid && !user.firebaseUid) {
      user.firebaseUid = decoded.uid;
      await user.save();
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new AppError('JWT secret not configured', 500);

    const token = jwt.sign({ userId: user._id, role: user.role }, secret, { expiresIn: '7d' });

    return { user, token };
  }

  static async getProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId).populate('clinicId', 'name status');
    if (!user) throw new AppError('User not found', 404);
    return user;
  }
}

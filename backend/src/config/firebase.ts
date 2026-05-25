import admin from 'firebase-admin';

let initialized = false;

/** Normalize private key from .env, Render, or JSON (handles quotes and \\n). */
export const normalizePrivateKey = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, '\n');
};

export const initFirebaseAdmin = (): boolean => {
  if (initialized) return true;

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('⚠️  Firebase Admin not configured — use FIREBASE_* env vars for Firebase OTP login');
    return false;
  }

  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    }
    initialized = true;
    console.log('✅ Firebase Admin initialized');
    return true;
  } catch (error) {
    console.error('❌ Firebase Admin init failed — check FIREBASE_* env vars:', error);
    return false;
  }
};

export const getFirebaseAuth = () => {
  if (!initFirebaseAdmin()) {
    return null;
  }
  return admin.auth();
};

export const normalizeIndianMobile = (phone?: string): string | null => {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.length >= 10 ? digits.slice(-10) : null;
};

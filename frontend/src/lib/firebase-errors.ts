const FIREBASE_AUTH_ERRORS: Record<string, string> = {
  "auth/billing-not-enabled":
    "SMS OTP needs Firebase Blaze plan OR use test phone numbers (free). In Firebase Console → Authentication → Sign-in method → Phone → add test number e.g. +91 8919557880 with code 123456.",
  "auth/invalid-phone-number": "Invalid phone number. Use 10-digit Indian mobile starting with 6–9.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/captcha-check-failed": "reCAPTCHA failed. Refresh the page and try again.",
  "auth/invalid-verification-code": "Wrong OTP. Check the code and try again.",
  "auth/code-expired": "OTP expired. Click Send OTP again.",
  "auth/missing-verification-code": "Please enter the 6-digit OTP.",
  "auth/quota-exceeded": "SMS quota exceeded. Use Firebase test phone numbers for development.",
  "auth/user-disabled": "This account is disabled.",
  "auth/operation-not-allowed": "Phone sign-in is not enabled. Enable it in Firebase Console → Authentication.",
};

export function getFirebaseErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code: string }).code);
    if (FIREBASE_AUTH_ERRORS[code]) return FIREBASE_AUTH_ERRORS[code];
    if ("message" in error && typeof (error as { message: string }).message === "string") {
      return (error as { message: string }).message;
    }
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

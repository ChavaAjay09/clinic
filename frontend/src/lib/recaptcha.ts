import { RecaptchaVerifier, Auth } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

const CONTAINER_ID = "recaptcha-container";

let verifier: RecaptchaVerifier | null = null;
let initPromise: Promise<RecaptchaVerifier> | null = null;

/** Remove widget from DOM so Firebase can render again */
export const clearRecaptchaContainer = (): void => {
  if (typeof document === "undefined") return;
  const el = document.getElementById(CONTAINER_ID);
  if (el) el.innerHTML = "";
};

export const destroyRecaptcha = (): void => {
  if (verifier) {
    try {
      verifier.clear();
    } catch {
      /* already cleared */
    }
    verifier = null;
  }
  clearRecaptchaContainer();
  initPromise = null;
};

/**
 * Single RecaptchaVerifier per session — reused for every OTP send.
 * Do not call render() manually; signInWithPhoneNumber triggers it once.
 */
export const getRecaptchaVerifier = (auth?: Auth): Promise<RecaptchaVerifier> => {
  if (!isFirebaseConfigured()) {
    return Promise.reject(new Error("Firebase is not configured"));
  }

  if (verifier) {
    return Promise.resolve(verifier);
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const firebaseAuth = auth ?? getFirebaseAuth();
    const el = document.getElementById(CONTAINER_ID);
    if (!el) {
      throw new Error("reCAPTCHA container not found");
    }

    if (el.childElementCount > 0) {
      clearRecaptchaContainer();
    }

    const instance = new RecaptchaVerifier(firebaseAuth, CONTAINER_ID, {
      size: "invisible",
    });

    verifier = instance;
    return instance;
  })();

  initPromise.catch(() => {
    destroyRecaptcha();
  });

  return initPromise;
};

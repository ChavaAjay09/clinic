"use client";

import { useCallback, useEffect, useState } from "react";
import { signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { destroyRecaptcha, getRecaptchaVerifier } from "@/lib/recaptcha";

export function useFirebasePhoneAuth() {
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;

    let cancelled = false;

    getRecaptchaVerifier()
      .then(() => {
        if (!cancelled) setRecaptchaReady(true);
      })
      .catch(() => {
        if (!cancelled) setRecaptchaReady(false);
      });

    // Do not destroy on cleanup — React Strict Mode remounts cause
    // "reCAPTCHA has already been rendered in this element"
    return () => {
      cancelled = true;
    };
  }, []);

  const sendOtp = useCallback(async (mobile: string) => {
    if (!isFirebaseConfigured()) {
      throw new Error("Firebase is not configured");
    }

    const auth = getFirebaseAuth();
    const recaptcha = await getRecaptchaVerifier(auth);

    const phone = mobile.startsWith("+") ? mobile : `+91${mobile}`;
    const result = await signInWithPhoneNumber(auth, phone, recaptcha);
    setConfirmation(result);
    return result;
  }, []);

  const verifyOtp = useCallback(
    async (otp: string) => {
      if (!confirmation) throw new Error("Send OTP first");
      const cred = await confirmation.confirm(otp);
      const idToken = await cred.user.getIdToken();
      return idToken;
    },
    [confirmation]
  );

  const reset = useCallback(async () => {
    setConfirmation(null);
    destroyRecaptcha();
    setRecaptchaReady(false);
    try {
      await new Promise((r) => setTimeout(r, 300));
      await getRecaptchaVerifier();
      setRecaptchaReady(true);
    } catch {
      setRecaptchaReady(false);
    }
  }, []);

  return {
    sendOtp,
    verifyOtp,
    reset,
    hasPendingOtp: !!confirmation,
    isConfigured: isFirebaseConfigured(),
    recaptchaReady,
  };
};

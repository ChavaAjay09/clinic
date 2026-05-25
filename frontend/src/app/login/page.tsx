"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Stethoscope, Phone, KeyRound, Flame } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedBackground } from "@/components/shared/animated-background";
import { authApi } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";
import { DASHBOARD_ROUTES } from "@/lib/constants";
import { useFirebasePhoneAuth } from "@/hooks/useFirebasePhoneAuth";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseErrorMessage } from "@/lib/firebase-errors";

const mobileSchema = z.object({
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter valid 10-digit mobile"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export default function LoginPage() {
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { sendOtp, verifyOtp, reset, isConfigured, recaptchaReady } = useFirebasePhoneAuth();

  const mobileForm = useForm({ resolver: zodResolver(mobileSchema) });
  const otpForm = useForm({ resolver: zodResolver(otpSchema) });

  const onSendOtp = async (data: { mobile: string }) => {
    if (!isConfigured) {
      toast.error("Configure Firebase in .env.local — see README");
      return;
    }
    setLoading(true);
    try {
      await sendOtp(data.mobile);
      setMobile(data.mobile);
      setStep("otp");
      toast.success("OTP sent via Firebase to your phone");
    } catch (err: unknown) {
      toast.error(getFirebaseErrorMessage(err), { duration: 8000 });
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (data: { otp: string }) => {
    setLoading(true);
    try {
      const idToken = await verifyOtp(data.otp);
      const res = await authApi.firebaseLogin(idToken);
      const { token, user } = res.data;
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(DASHBOARD_ROUTES[user.role] || "/dashboard");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string; code?: string };
      const apiMsg = axiosErr?.response?.data?.message;
      if (axiosErr?.code === "ERR_NETWORK" || axiosErr?.message === "Network Error") {
        toast.error(
          "Cannot reach API. On Vercel set NEXT_PUBLIC_API_URL=https://clinic-bzlf.onrender.com/api and redeploy. On Render set FRONTEND_URL to your Vercel URL.",
          { duration: 10000 }
        );
        return;
      }
      toast.error(apiMsg || getFirebaseErrorMessage(err), { duration: 6000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <AnimatedBackground variant="login" />
      {/* Stable empty container — reCAPTCHA renders here once */}
      <div id="recaptcha-container" className="fixed bottom-4 right-4 z-[100]" aria-hidden />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
        className="w-full max-w-md relative z-10"
      >
        <motion.div
          className="flex justify-center mb-8"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/30"
              whileHover={{ scale: 1.05, rotate: 5 }}
            >
              <Stethoscope className="h-6 w-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold text-white">ClinicX AI</h1>
              <p className="text-xs text-emerald-200/80 flex items-center gap-1">
                <Flame className="h-3 w-3" /> Firebase OTP
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Card className="shadow-2xl border-emerald-500/20 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl">
            <CardHeader>
              <CardTitle>{step === "mobile" ? "Enter Mobile" : "Verify OTP"}</CardTitle>
              <CardDescription>
                {step === "mobile"
                  ? "Firebase will send a real SMS OTP to your registered number"
                  : `OTP sent to +91 ${mobile}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {step === "mobile" ? (
                  <motion.form
                    key="mobile"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    onSubmit={mobileForm.handleSubmit(onSendOtp)}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="mobile"
                          placeholder="9876543210"
                          className="pl-10"
                          maxLength={10}
                          {...mobileForm.register("mobile")}
                        />
                      </div>
                      {mobileForm.formState.errors.mobile && (
                        <p className="text-sm text-red-500">{mobileForm.formState.errors.mobile.message}</p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={loading || !isConfigured || !recaptchaReady}
                    >
                      {loading
                        ? "Sending..."
                        : !recaptchaReady
                          ? "Preparing security check..."
                          : "Send OTP via Firebase"}
                    </Button>
                  </motion.form>
                ) : (
                  <motion.form
                    key="otp"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    onSubmit={otpForm.handleSubmit(onVerifyOtp)}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="otp">OTP Code</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="otp"
                          placeholder="123456"
                          className="pl-10 tracking-widest text-lg"
                          maxLength={6}
                          {...otpForm.register("otp")}
                        />
                      </div>
                      {otpForm.formState.errors.otp && (
                        <p className="text-sm text-red-500">{otpForm.formState.errors.otp.message}</p>
                      )}
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Verifying..." : "Verify & Login"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={async () => {
                        await reset();
                        setStep("mobile");
                      }}
                    >
                      Change mobile number
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="mt-6 space-y-3 text-xs">
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-4">
                  <p className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Free dev login (no billing)</p>
                  <p className="text-muted-foreground leading-relaxed">
                    Firebase Console → Authentication → Sign-in method → Phone →{" "}
                    <strong>Phone numbers for testing</strong>
                  </p>
                  <p className="text-muted-foreground mt-2 font-mono">+91 8919557880 → 123456</p>
                  <p className="text-muted-foreground mt-1 font-mono">+91 9999999999 → 123456</p>
                  <p className="text-muted-foreground mt-2">Run <code className="bg-muted px-1 rounded">npm run seed</code> so mobile exists in MongoDB.</p>
                </div>
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4 text-muted-foreground">
                  Real SMS needs Firebase <strong>Blaze</strong> plan (billing). Use test numbers above for local dev.
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}

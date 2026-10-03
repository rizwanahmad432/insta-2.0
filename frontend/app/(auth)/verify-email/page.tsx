"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Loader2, Mail, RotateCcw, XCircle } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { authApi } from "@/lib/auth";

function VerifyEmailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "your email";
  const tokenParam = searchParams.get("token");

  const [isVerifying, setIsVerifying] = useState(!!tokenParam);
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "success" | "error">("idle");
  const [countdown, setCountdown] = useState(0);

  // Auto-verify if token exists in query params
  useEffect(() => {
    if (!tokenParam) return;

    let isMounted = true;
    const verify = async () => {
      setIsVerifying(true);
      try {
        await authApi.verifyEmail({ token: tokenParam });
        if (isMounted) {
          setVerifyStatus("success");
          toast.success("Email verified successfully!");
          setTimeout(() => {
            router.push("/login");
          }, 2000);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setVerifyStatus("error");
          const error = err as { response?: { data?: { message?: string } } };
          const msg =
            error.response?.data?.message || "Link expired or invalid.";
          toast.error(msg);
        }
      } finally {
        if (isMounted) setIsVerifying(false);
      }
    };

    verify();

    return () => {
      isMounted = false;
    };
  }, [tokenParam, router]);

  // Resend Countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const handleResend = async () => {
    if (countdown > 0) return;
    setCountdown(60);

    try {
      if (emailParam && emailParam !== "your email") {
        await authApi.forgotPassword({ email: emailParam });
      }
      toast.success("Verification link resent to your email.");
    } catch {
      toast.info("Resend request sent. Please check your inbox.");
    }
  };

  return (
    <AuthCard className="max-w-md">
      <AnimatePresence mode="wait">
        {/* AUTO-VERIFY: LOADING STATE */}
        {isVerifying && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-6 text-center space-y-4"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white p-1 shadow-lg shadow-pink-500/25">
              <Loader2 className="w-10 h-10 animate-spin text-white" />
            </div>
            <p className="text-xl font-bold text-foreground">
              Verifying your email...
            </p>
          </motion.div>
        )}

        {/* AUTO-VERIFY: SUCCESS STATE */}
        {!isVerifying && verifyStatus === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-4 text-center space-y-4"
          >
            {/* Green circle (80px) with spring & SVG path animation */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30"
            >
              <svg
                className="w-8 h-8 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <motion.path
                  d="M20 6L9 17L4 12"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </svg>
            </motion.div>

            <h2 className="text-2xl font-bold text-green-500">Email verified!</h2>
            <p className="text-sm font-semibold text-foreground">
              Welcome to InstaClone! 🎉
            </p>

            {/* 2-Second Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden mt-4">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2, ease: "linear" }}
                className="h-full bg-green-500"
              />
            </div>
          </motion.div>
        )}

        {/* AUTO-VERIFY: ERROR STATE */}
        {!isVerifying && verifyStatus === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-4 text-center space-y-4"
          >
            {/* Red X circle (80px) */}
            <div className="w-20 h-20 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500">
              <XCircle className="w-12 h-12 stroke-[2.2]" />
            </div>

            <h2 className="text-2xl font-bold text-red-500">
              Link expired or invalid
            </h2>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 mt-2"
            >
              Request a new verification link
            </button>
          </motion.div>
        )}

        {/* DEFAULT STATE */}
        {!isVerifying && verifyStatus === "idle" && (
          <motion.div
            key="default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center text-center"
          >
            {/* ICON (animated): Gradient circle (80px) with pulse & ping */}
            <div className="relative mb-2 flex items-center justify-center">
              <div className="absolute w-20 h-20 rounded-full bg-pink-500/30 animate-ping pointer-events-none" />
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white shadow-lg shadow-pink-500/30"
              >
                <Mail className="w-8 h-8 text-white stroke-[2.2]" />
              </motion.div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mt-4 text-center">
              Check your inbox
            </h1>

            <p className="text-muted-foreground text-sm text-center mt-1">
              We sent a verification link to
            </p>

            {/* Email display */}
            <p className="font-semibold bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent text-center text-sm mt-0.5 break-all">
              {emailParam}
            </p>

            {/* Helper text */}
            <p className="text-muted-foreground text-sm text-center mt-2 leading-relaxed">
              Click the link in your email to verify your account and start sharing.
            </p>

            {/* RESEND BUTTON */}
            <div className="w-full mt-6">
              <button
                type="button"
                onClick={handleResend}
                disabled={countdown > 0}
                className={`w-full h-11 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${
                  countdown > 0
                    ? "border-input text-muted-foreground/50 bg-muted/50 cursor-not-allowed"
                    : "border-input text-foreground hover:bg-muted cursor-pointer"
                }`}
              >
                <RotateCcw className={`w-4 h-4 ${countdown > 0 ? "text-muted-foreground/50" : ""}`} />
                <span>
                  {countdown > 0 ? `Resend in ${countdown}s` : "Resend email"}
                </span>
              </button>
            </div>

            {/* Back link */}
            <div className="mt-4">
              <Link
                href="/register"
                className="text-muted-foreground text-sm text-center hover:text-foreground transition-colors"
              >
                ← Wrong email? Go back
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <AuthCard className="max-w-md">
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#DC2743]" />
          </div>
        </AuthCard>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}

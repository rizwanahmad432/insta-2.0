"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Lock,
  XCircle,
} from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { GradientInput } from "@/components/auth/gradient-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { authApi } from "@/lib/auth";

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetFormValues = z.infer<typeof resetSchema>;

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // No token in URL -> immediate redirect to /forgot-password
  useEffect(() => {
    if (!token) {
      router.replace("/forgot-password");
    }
  }, [token, router]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");
  const confirmPasswordValue = watch("confirmPassword");

  const matchStatus = useMemo(() => {
    if (!confirmPasswordValue) return null;
    return passwordValue === confirmPasswordValue;
  }, [passwordValue, confirmPasswordValue]);

  // Auto redirect after 3s on success
  useEffect(() => {
    if (!isSuccess) return;
    const timeout = setTimeout(() => {
      router.push("/login");
    }, 3000);
    return () => clearTimeout(timeout);
  }, [isSuccess, router]);

  const onSubmit = async (values: ResetFormValues) => {
    if (!token) return;

    try {
      await authApi.resetPassword({
        token,
        password: values.password,
      });

      setIsSuccess(true);
      toast.success("Password reset successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const msg =
        error.response?.data?.message || "Invalid or expired reset token.";
      toast.error(msg);
    }
  };

  if (!token) return null;

  return (
    <AuthCard>
      <AnimatePresence mode="wait">
        {isSuccess ? (
          /* SUCCESS STATE */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center text-center py-4 space-y-4"
          >
            {/* Green checkmark circle (animated draw) */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30"
            >
              <svg
                className="w-9 h-9 text-white"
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

            <h1 className="text-2xl font-bold text-foreground">
              Password reset!
            </h1>

            <p className="text-sm text-muted-foreground">
              Redirecting to login in 3s...
            </p>

            {/* Countdown progress bar: 3px height, gradient fill, animates 0 -> 100% over 3s */}
            <div className="w-full h-[3px] rounded-full bg-muted overflow-hidden mt-2">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 3, ease: "linear" }}
                className="h-full bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888]"
              />
            </div>
          </motion.div>
        ) : (
          /* FORM STATE */
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
          >
            {/* ICON: Key icon in gradient circle */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white shadow-lg shadow-pink-500/25 mb-2">
              <Key className="w-8 h-8 stroke-[2.2]" />
            </div>

            <h1 className="text-2xl font-bold text-foreground mt-4 text-center">
              Reset your password
            </h1>

            <p className="text-sm text-muted-foreground text-center mb-6 mt-1">
              Choose a strong new password
            </p>

            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="w-full space-y-4 text-left"
            >
              {/* New Password */}
              <div>
                <GradientInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  label="New Password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  leftIcon={<Lock className="size-4" />}
                  error={errors.password?.message}
                  disabled={isSubmitting}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-muted-foreground hover:text-foreground transition-colors p-1"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  {...register("password")}
                />
                <PasswordStrength password={passwordValue} />
              </div>

              {/* Confirm Password */}
              <div>
                <GradientInput
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  label="Confirm Password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  leftIcon={<Lock className="size-4" />}
                  error={errors.confirmPassword?.message}
                  disabled={isSubmitting}
                  rightElement={
                    <div className="flex items-center gap-1.5">
                      {matchStatus !== null && (
                        <span>
                          {matchStatus ? (
                            <CheckCircle2 className="size-4 text-green-500" />
                          ) : (
                            <XCircle className="size-4 text-red-500" />
                          )}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="text-muted-foreground hover:text-foreground transition-colors p-1"
                        aria-label={
                          showConfirmPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  }
                  {...register("confirmPassword")}
                />
              </div>

              {/* Reset Password Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-[0_8px_25px_rgba(225,48,108,0.4)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Updating password...</span>
                    </>
                  ) : (
                    <span>Reset Password</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <AuthCard>
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#DC2743]" />
          </div>
        </AuthCard>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}

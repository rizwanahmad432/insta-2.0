"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Loader2, Lock, Mail, ShieldCheck } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { GradientInput } from "@/components/auth/gradient-input";
import { authApi } from "@/lib/auth";

const forgotSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: ForgotFormValues) => {
    try {
      await authApi.forgotPassword(values);
    } catch {
      // Backend security: returns uniform status
    }
    setIsSubmitted(true);
    toast.success("Password recovery link sent!");
  };

  return (
    <AuthCard>
      <AnimatePresence mode="wait">
        {isSubmitted ? (
          /* SUCCESS STATE */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center text-center py-2"
          >
            {/* ICON transition: Shield with checkmark, bg: green-500, Scale: 0 -> 1 spring */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/30 mb-2"
            >
              <ShieldCheck className="w-9 h-9 stroke-[2.2]" />
            </motion.div>

            <h1 className="text-2xl font-bold text-foreground mt-4 text-center">
              Check your inbox!
            </h1>

            <p className="text-sm text-muted-foreground text-center mt-2 leading-relaxed">
              If this email is registered, you&apos;ll receive a reset link shortly.
            </p>

            <p className="text-muted-foreground text-xs mt-1 text-center">
              Didn&apos;t receive it? Check your spam folder.
            </p>

            {/* Back to login button (outline) */}
            <div className="w-full mt-6">
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full h-11 rounded-xl border border-input bg-transparent text-sm font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                Back to login
              </button>
            </div>
          </motion.div>
        ) : (
          /* DEFAULT STATE */
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center text-center"
          >
            {/* ICON: Gradient circle (80px), Lock icon white 32px, Question mark badge */}
            <div className="relative mb-2">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white shadow-lg shadow-pink-500/25">
                <Lock className="w-8 h-8 stroke-[2.2]" />
              </div>
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-background flex items-center justify-center shadow-md border border-border">
                <span className="text-pink-600 font-black text-xs">?</span>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mt-4 text-center">
              Forgot password?
            </h1>

            <p className="text-sm text-muted-foreground text-center mb-6 mt-1 max-w-xs">
              Enter your email and we&apos;ll send you a reset link
            </p>

            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="w-full space-y-4 text-left"
            >
              <GradientInput
                id="email"
                type="email"
                label="Email Address"
                placeholder="name@example.com"
                autoComplete="email"
                leftIcon={<Mail className="size-4" />}
                error={errors.email?.message}
                disabled={isSubmitting}
                {...register("email")}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-[0_8px_25px_rgba(225,48,108,0.4)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Sending reset link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back to login
                </Link>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}

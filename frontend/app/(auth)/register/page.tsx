"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, type Variants } from "framer-motion";
import { toast } from "sonner";
import {
  AtSign,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  XCircle,
} from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { GradientInput } from "@/components/auth/gradient-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Checkbox } from "@/components/ui/checkbox";
import { authApi } from "@/lib/auth";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must not exceed 20 characters")
      .regex(/^[a-zA-Z0-9_.]+$/, "Only letters, numbers, underscores, dots are allowed"),
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((val) => val === true, "You must accept the terms"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const formContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const formItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
};

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const usernameValue = watch("username");
  const passwordValue = watch("password");
  const confirmPasswordValue = watch("confirmPassword");
  const termsValue = watch("terms");

  // Username live feedback logic
  const usernameFeedback = useMemo(() => {
    if (!usernameValue || usernameValue.length === 0) return null;
    const isValid = /^[a-zA-Z0-9_.]+$/.test(usernameValue);
    if (!isValid) {
      return { valid: false, message: "✗ Only letters, numbers, underscores, dots" };
    }
    if (usernameValue.length >= 3) {
      return { valid: true, message: "✓ Looks good!" };
    }
    return null;
  }, [usernameValue]);

  // Password matching status for inside input icon
  const matchStatus = useMemo(() => {
    if (!confirmPasswordValue) return null;
    return passwordValue === confirmPasswordValue;
  }, [passwordValue, confirmPasswordValue]);

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await authApi.register({
        email: values.email,
        username: values.username,
        password: values.password,
      });

      toast.success("Account created! Please check your email to verify.");
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
    } catch (err: unknown) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);

      const error = err as { response?: { data?: { message?: string } } };
      const errorMsg =
        error.response?.data?.message || "Failed to create account. Please try again.";
      toast.error(errorMsg);
    }
  };

  return (
    <AuthCard isShaking={isShaking}>
      {/* LOGO — 40px icon, mb-2 */}
      <div className="flex flex-col items-center">
        <Link href="/" className="flex flex-col items-center group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white shadow-md shadow-pink-500/25 transition-transform group-hover:scale-105">
            <Camera className="h-5 w-5 stroke-[2.2]" />
          </div>
          <span className="font-black text-lg bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent mt-1">
            InstaClone
          </span>
        </Link>
      </div>

      {/* HEADING — text-xl, mt-1.5 */}
      <h1 className="text-xl font-bold text-foreground mt-1.5 text-center">
        Create your account
      </h1>

      {/* SUBTEXT — mb-3 */}
      <p className="text-xs text-muted-foreground text-center mb-3">
        Start sharing your moments today
      </p>

      {/* PROGRESS STEPS (decorative) — mb-3 */}
      <div className="flex items-center justify-center gap-1.5 mb-3">
        <div className="w-8 h-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-500" />
        <div className="w-6 h-1 rounded-full bg-muted" />
        <div className="w-6 h-1 rounded-full bg-muted" />
      </div>

      {/* FORM — space-y-2.5 */}
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <motion.div
          variants={formContainerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-2.5"
        >
          {/* Full Name */}
          <motion.div variants={formItemVariants}>
            <GradientInput
              id="fullName"
              label="Full Name"
              placeholder="Alex Johnson"
              leftIcon={<User className="size-4" />}
              error={errors.fullName?.message}
              disabled={isSubmitting}
              {...register("fullName")}
            />
          </motion.div>

          {/* Username */}
          <motion.div variants={formItemVariants}>
            <GradientInput
              id="username"
              label="Username"
              placeholder="alex_visuals"
              leftIcon={<AtSign className="size-4" />}
              error={errors.username?.message}
              disabled={isSubmitting}
              {...register("username")}
            />
            {/* Live Username Feedback */}
            {usernameFeedback && (
              <p
                className={`text-[11px] mt-0.5 ml-1 font-medium leading-none ${
                  usernameFeedback.valid
                    ? "text-green-500"
                    : "text-red-500 dark:text-red-400"
                }`}
              >
                {usernameFeedback.message}
              </p>
            )}
          </motion.div>

          {/* Email */}
          <motion.div variants={formItemVariants}>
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
          </motion.div>

          {/* Password */}
          <motion.div variants={formItemVariants}>
            <GradientInput
              id="password"
              type={showPassword ? "text" : "password"}
              label="Password"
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
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              }
              {...register("password")}
            />
            <PasswordStrength password={passwordValue} />
          </motion.div>

          {/* Confirm Password */}
          <motion.div variants={formItemVariants}>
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
                        <CheckCircle2 className="size-3.5 text-green-500" />
                      ) : (
                        <XCircle className="size-3.5 text-red-500" />
                      )}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-muted-foreground hover:text-foreground transition-colors p-1"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              }
              {...register("confirmPassword")}
            />
          </motion.div>

          {/* Terms checkbox */}
          <motion.div variants={formItemVariants} className="space-y-0.5 pt-0.5">
            <div className="flex items-start gap-2">
              <Checkbox
                id="terms"
                checked={termsValue}
                onCheckedChange={(checked) => setValue("terms", !!checked)}
                className="mt-0.5"
              />
              <label
                htmlFor="terms"
                className="text-[11px] text-muted-foreground leading-snug cursor-pointer select-none"
              >
                I agree to the{" "}
                <Link
                  href="#"
                  className="font-semibold bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent hover:opacity-85"
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="#"
                  className="font-semibold bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent hover:opacity-85"
                >
                  Privacy Policy
                </Link>
              </label>
            </div>
            {errors.terms && (
              <p className="text-[11px] text-red-400 ml-5">{errors.terms.message}</p>
            )}
          </motion.div>

          {/* CREATE ACCOUNT BUTTON — h-10 */}
          <motion.div variants={formItemVariants} className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-[0_8px_25px_rgba(225,48,108,0.4)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </motion.div>

          {/* BOTTOM LINK */}
          <motion.div variants={formItemVariants} className="text-center pt-0.5">
            <p className="text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent hover:opacity-85 transition-opacity"
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </form>
    </AuthCard>
  );
}

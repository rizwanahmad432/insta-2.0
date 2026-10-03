"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, type Variants } from "framer-motion";
import { toast } from "sonner";
import { Camera, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { GradientInput } from "@/components/auth/gradient-input";
import { authApi } from "@/lib/auth";
import { useAuthStore } from "@/store/auth.store";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const formContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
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

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const data = await authApi.login(values);
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success("Welcome back! 👋");
      router.push("/");
    } catch (err: unknown) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);

      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error?.response?.data?.message ?? "Invalid credentials");
    }
  };

  return (
    <AuthCard isShaking={isShaking}>
      {/* LOGO (center) — 40px icon, mb-3 */}
      <div className="flex flex-col items-center">
        <Link href="/" className="flex flex-col items-center group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] flex items-center justify-center text-white shadow-md shadow-pink-500/25 transition-transform group-hover:scale-105">
            <Camera className="h-5 w-5 stroke-[2.2]" />
          </div>
          <span className="font-black text-lg bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent mt-1.5">
            InstaClone
          </span>
        </Link>
      </div>

      {/* HEADING — text-xl, mt-2 */}
      <h1 className="text-xl font-bold text-foreground mt-2 text-center">
        Welcome back
      </h1>

      {/* SUBTEXT — mb-4 */}
      <p className="text-xs text-muted-foreground text-center mb-4">
        Sign in to continue your story
      </p>

      {/* FORM — space-y-3 */}
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <motion.div
          variants={formContainerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {/* Email field */}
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

          {/* Password field */}
          <motion.div variants={formItemVariants} className="space-y-1">
            <GradientInput
              id="password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              autoComplete="current-password"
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

            {/* Forgot password link */}
            <div className="flex justify-end pt-0.5">
              <Link
                href="/forgot-password"
                className="text-[11px] text-[#E1306C] hover:text-pink-400 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          </motion.div>

          {/* SIGN IN BUTTON — h-10 */}
          <motion.div variants={formItemVariants} className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-[0_8px_25px_rgba(225,48,108,0.4)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </motion.div>

          {/* DIVIDER */}
          <motion.div variants={formItemVariants} className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-border" />
            <span className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">
              OR
            </span>
            <div className="flex-1 h-px bg-border" />
          </motion.div>

          {/* BOTTOM LINK */}
          <motion.div variants={formItemVariants} className="text-center pt-1">
            <p className="text-xs text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent hover:opacity-85 transition-opacity"
              >
                Sign up
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </form>
    </AuthCard>
  );
}

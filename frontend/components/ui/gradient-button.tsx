import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GradientButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
}

export const GradientButton = React.forwardRef<
  HTMLButtonElement,
  GradientButtonProps
>(
  (
    {
      children,
      className,
      isLoading = false,
      loadingText = "Please wait...",
      disabled,
      icon,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          "relative flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] px-6 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:brightness-110 hover:shadow-[0_8px_25px_rgba(225,48,108,0.4)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:brightness-100 disabled:hover:shadow-none disabled:active:scale-100 cursor-pointer select-none",
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-white" />
            <span>{loadingText}</span>
          </>
        ) : (
          <>
            {icon && <span className="shrink-0">{icon}</span>}
            <span>{children}</span>
          </>
        )}
      </button>
    );
  }
);

GradientButton.displayName = "GradientButton";

"use client";

import React, { useState } from "react";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GradientInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label?: string;
  leftIcon?: LucideIcon | React.ComponentType<{ className?: string }> | React.ReactNode;
  rightElement?: React.ReactNode;
  error?: string;
}

export const GradientInput = React.forwardRef<
  HTMLInputElement,
  GradientInputProps
>(
  (
    {
      id,
      label,
      type = "text",
      placeholder,
      leftIcon,
      rightElement,
      error,
      className,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const renderLeftIcon = () => {
      if (!leftIcon) return null;
      if (React.isValidElement(leftIcon)) {
        return leftIcon;
      }
      const IconComponent = leftIcon as React.ComponentType<{ className?: string }>;
      return <IconComponent className="size-4" />;
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div
              className={cn(
                "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 transition-colors duration-200 flex items-center justify-center z-10",
                error
                  ? "text-red-400"
                  : isFocused
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              {renderLeftIcon()}
            </div>
          )}

          <input
            ref={ref}
            id={id}
            type={type}
            placeholder={placeholder}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            className={cn(
              "w-full h-10 rounded-xl text-sm transition-all duration-200 outline-none",
              leftIcon ? "pl-9" : "pl-3",
              rightElement ? "pr-9" : "pr-3",
              "bg-muted border border-input text-foreground placeholder:text-muted-foreground",
              "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
              error && "border-red-500/70 ring-2 ring-red-500/20",
              className
            )}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center z-10">
              {rightElement}
            </div>
          )}
        </div>

        {error && (
          <p className="text-[11px] text-red-400 mt-1 ml-1 animate-in fade-in slide-in-from-top-0.5 duration-150">
            {error}
          </p>
        )}
      </div>
    );
  }
);

GradientInput.displayName = "GradientInput";

"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password?: string;
  className?: string;
}

function getStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
} {
  if (!password) return { score: 0, label: "", color: "" };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { score: 1 as const, label: "Weak", color: "bg-red-500" },
    { score: 2 as const, label: "Fair", color: "bg-orange-500" },
    { score: 3 as const, label: "Good", color: "bg-yellow-500" },
    { score: 4 as const, label: "Strong", color: "bg-green-500" },
  ];

  return levels[score - 1] ?? { score: 0 as const, label: "", color: "" };
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password = "",
  className,
}) => {
  const strength = useMemo(() => getStrength(password), [password]);

  if (!password) return null;

  return (
    <div className={cn("mt-1 select-none", className)}>
      <div className="flex gap-1 mb-0.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-0.5 flex-1 rounded-full",
              "transition-all duration-300",
              i <= strength.score ? strength.color : "bg-muted"
            )}
          />
        ))}
      </div>
      {strength.label && (
        <p
          className={cn(
            "text-[10px] text-right font-medium leading-none",
            strength.score === 1 && "text-red-400",
            strength.score === 2 && "text-orange-400",
            strength.score === 3 && "text-yellow-400",
            strength.score === 4 && "text-green-400"
          )}
        >
          {strength.label}
        </p>
      )}
    </div>
  );
};

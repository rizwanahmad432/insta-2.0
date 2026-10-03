import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  message?: string;
  className?: string;
  fullScreen?: boolean;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  message = "Loading...",
  className,
  fullScreen = false,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 select-none text-muted-foreground",
        fullScreen
          ? "fixed inset-0 z-50 bg-background/80 backdrop-blur-xs"
          : "w-full py-16",
        className
      )}
    >
      <div className="relative flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
      </div>
      {message && (
        <p className="text-xs font-medium tracking-wide text-muted-foreground animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
};

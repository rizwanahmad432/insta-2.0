import React from "react";
import { LucideIcon, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className,
}) => {
  // Render icon safely whether passed as a Lucide component or as a rendered React element
  const renderIcon = () => {
    if (!icon) {
      return <Camera className="h-8 w-8 stroke-[1.5]" />;
    }
    if (React.isValidElement(icon)) {
      return icon;
    }
    const IconComponent = icon as LucideIcon;
    return <IconComponent className="h-8 w-8 stroke-[1.5]" />;
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center space-y-3 rounded-2xl border border-dashed border-border bg-card select-none",
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        {renderIcon()}
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {action ? (
        <div className="pt-2">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="pt-2">
          <Button
            size="sm"
            onClick={onAction}
            className="rounded-xl px-4 font-semibold text-xs cursor-pointer shadow-xs"
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
};

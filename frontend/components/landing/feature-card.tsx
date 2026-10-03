import React from "react"
import { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  accentColor?: string
  accentBg?: string
  badgeText?: string
  className?: string
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  accentColor = "text-primary",
  accentBg = "bg-primary/10",
  badgeText,
  className,
}: FeatureCardProps) {
  return (
    <Card
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40",
        className
      )}
    >
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110",
              accentBg,
              accentColor
            )}
          >
            <Icon className="h-6 w-6" />
          </div>

          {badgeText && (
            <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {badgeText}
            </span>
          )}
        </div>

        <h3 className="mt-5 text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
          {title}
        </h3>

        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        {/* Subtle Accent Glow on Hover */}
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/5 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
      </CardContent>
    </Card>
  )
}

import React from "react"
import { CheckCircle2, UserPlus } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface FloatingProfileCardProps {
  name: string
  username: string
  followers: string
  avatar: string
  verified?: boolean
  bio?: string
  className?: string
}

export function FloatingProfileCard({
  name,
  username,
  followers,
  avatar,
  verified = true,
  bio = "Visual storyteller & travel photographer",
  className,
}: FloatingProfileCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/80 bg-card/90 p-4 shadow-xl backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:border-primary/40",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar src={avatar} alt={name} size="md" hasStory={true} fallback={name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="truncate text-sm font-bold text-foreground">{name}</h4>
            {verified && (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 fill-primary text-white" />
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">{username}</p>
        </div>
        <Button
          size="xs"
          variant="outline"
          className="h-7 gap-1 rounded-full border-border/80 px-3 text-xs font-semibold hover:bg-primary/10 hover:text-primary hover:border-primary/30"
        >
          <UserPlus className="h-3 w-3" />
          <span>Follow</span>
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5 text-xs text-muted-foreground">
        <span>{bio}</span>
        <span className="font-semibold text-foreground shrink-0 ml-2">{followers} followers</span>
      </div>
    </div>
  )
}

import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { resolveAssetUrl } from "@/config/env"
import { useTranslation } from "@/hooks/use-translation"

interface UserAvatarProps {
  fullName?: string | null
  phone?: string | null
  avatarUrl?: string | null
  size?: "sm" | "md" | "lg"
  className?: string
}

const SIZE_CLASSES = {
  sm: "size-7 text-[11px]",
  md: "size-10 text-sm",
  lg: "size-16 text-lg",
} as const

function getInitials(fullName?: string | null, phone?: string | null): string {
  const trimmed = fullName?.trim()
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return trimmed.slice(0, 2).toUpperCase()
  }
  const digits = phone?.replace(/\D/g, "")
  if (digits && digits.length >= 2) {
    return digits.slice(-2)
  }
  return "T"
}

export function UserAvatar({
  fullName,
  phone,
  avatarUrl,
  size = "sm",
  className,
}: UserAvatarProps) {
  const { t } = useTranslation()
  const initials = getInitials(fullName, phone)

  return (
    <Avatar className={cn(SIZE_CLASSES[size], className)}>
      {avatarUrl ? (
        <AvatarImage
          src={resolveAssetUrl(avatarUrl)}
          alt={fullName || t("account.avatarAlt")}
        />
      ) : null}
      <AvatarFallback className="bg-brand-soft font-display font-medium text-brand">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}

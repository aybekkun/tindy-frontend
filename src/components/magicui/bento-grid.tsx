import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

interface BentoGridProps {
  children: ReactNode
  className?: string
}

export function BentoGrid({ children, className }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[minmax(22rem,auto)] grid-cols-1 gap-5 lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  )
}

interface BentoCardProps {
  name: string
  description: string
  className?: string
  background?: ReactNode
  icon?: ReactNode
  href?: "/courses" | "/account/certificates" | "/login"
  cta?: string
  dark?: boolean
  children?: ReactNode
}

export function BentoCard({
  name,
  description,
  className,
  background,
  icon,
  href,
  cta,
  dark = false,
  children,
}: BentoCardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl border transition-colors duration-300",
        dark
          ? "border-inverse-foreground/12 bg-inverse text-inverse-foreground"
          : "border-border bg-card text-card-foreground hover:border-foreground/20",
        className
      )}
    >
      {background}

      <div className="relative z-10 mt-auto flex flex-col justify-end p-6 sm:p-8">
        {children && <div className="mb-6">{children}</div>}

        <div>
          {icon && (
            <div
              className={cn(
                "mb-3.5 inline-flex size-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
                dark
                  ? "bg-highlight/15 text-highlight"
                  : "bg-brand-soft text-brand"
              )}
            >
              {icon}
            </div>
          )}
          <h3 className="font-display text-display-md font-medium">{name}</h3>
          <p
            className={cn(
              "mt-2.5 max-w-lg text-[15px] leading-relaxed sm:text-base",
              dark ? "text-inverse-foreground/75" : "text-muted-foreground"
            )}
          >
            {description}
          </p>
        </div>

        {href && cta && (
          <div className="pt-5">
            <Button
              size="lg"
              variant={dark ? "highlight" : "default"}
              asChild
              className="group/btn"
            >
              <Link to={href}>
                {cta}
                <ArrowRight className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

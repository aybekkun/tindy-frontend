import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import { Logo } from "@/components/shared/logo"

interface AuthWrapperProps {
  heading: string
  description?: string
  children: ReactNode
}

export function AuthWrapper({
  heading,
  description,
  children,
}: AuthWrapperProps) {
  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_0%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]" />
        <img
          src="/images/art/sphere-halftone.png"
          alt=""
          className="absolute -top-40 -right-24 hidden w-[560px] max-w-none opacity-25 sm:block dark:opacity-40"
        />
        <img
          src="/images/art/planet-wide.png"
          alt=""
          className="absolute bottom-0 left-1/2 w-[1600px] max-w-none -translate-x-1/2 opacity-30 dark:opacity-45"
        />
      </div>

      <header className="page-container flex h-16 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg font-display text-lg font-semibold tracking-tight"
        >
          <Logo className="h-7 w-auto" />
          Tindy
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          На главную
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-[440px]">
          <div className="text-center">
            <h1 className="font-display text-[clamp(2rem,1.5rem+2vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.035em]">
              {heading}
            </h1>
            {description && (
              <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          <div className="mt-8 rounded-3xl border border-border bg-popover p-5 shadow-panel sm:p-7">
            {children}
          </div>
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-muted-foreground">
        Tindy © {new Date().getFullYear()}
      </footer>
    </div>
  )
}

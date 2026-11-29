import { Link } from "@tanstack/react-router"
import { ArrowRight, Phone, Send } from "lucide-react"

import { BlurFade } from "@/components/magicui/blur-fade"
import { Aurora } from "@/components/reactbits/aurora"
import { Particles } from "@/components/reactbits/particles"
import { Button } from "@/components/ui/button"
import type { SiteSettingsDto } from "@/types/api"

interface TelegramCtaProps {
  settings: SiteSettingsDto
}

export function TelegramCta({ settings }: TelegramCtaProps) {
  const phoneHref = `tel:${settings.supportPhone.replace(/[^\d+]/g, "")}`

  return (
    <section className="frame-container pb-3 sm:pb-5">
      <div className="relative isolate overflow-hidden rounded-2xl border border-inverse-foreground/10 bg-inverse px-5 py-9 text-inverse-foreground sm:rounded-[1.75rem] sm:px-12 sm:py-16 lg:px-16">
        <Aurora className="opacity-80" />
        <Particles />

        <BlurFade className="grid w-full grid-cols-1 items-center gap-8 text-left lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-inverse-foreground/15 bg-inverse-foreground/8">
                <Send className="size-5 text-highlight" />
              </span>
              <h2 className="font-display text-display-lg font-semibold">
                Старт за 10 секунд через Telegram.
              </h2>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-inverse-foreground/75 sm:mt-4 sm:text-lg">
              Никаких длинных анкет: входи в один клик через @tindy_auth_bot
              или напиши нам, чтобы подобрать программу под твой уровень.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <Button
              size="xl"
              variant="highlight"
              className="w-full sm:w-auto"
              asChild
            >
              <Link to="/login">
                Войти через Telegram
                <ArrowRight />
              </Link>
            </Button>
            <Button
              size="xl"
              variant="glass"
              className="w-full sm:w-auto"
              asChild
            >
              <a href={phoneHref}>
                <Phone />
                {settings.supportPhone}
              </a>
            </Button>
          </div>
        </BlurFade>
      </div>
    </section>
  )
}

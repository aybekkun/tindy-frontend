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
      <div className="relative isolate flex flex-col items-center overflow-hidden rounded-[1.75rem] border border-inverse-foreground/10 bg-inverse px-6 py-20 text-center text-inverse-foreground sm:py-28">
        <Aurora className="opacity-80" />
        <Particles />

        <BlurFade className="flex flex-col items-center">
          <span className="flex size-14 items-center justify-center rounded-full border border-inverse-foreground/15 bg-inverse-foreground/8">
            <Send className="size-6 text-highlight" />
          </span>
          <h2 className="mt-8 max-w-3xl font-display text-display-xl font-medium">
            Быстрый вход и поддержка{" "}
            <span className="text-highlight">в Telegram</span>.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-inverse-foreground/75 sm:text-lg">
            Авторизуйся в пару кликов через Telegram-бота @tindy_auth_bot или
            свяжись с нами для открытия доступа к любому курсу.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button size="xl" variant="highlight" asChild>
              <Link to="/login">
                Войти через Telegram
                <ArrowRight />
              </Link>
            </Button>
            <Button size="xl" variant="glass" asChild>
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

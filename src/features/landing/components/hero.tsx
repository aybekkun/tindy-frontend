import { Link } from "@tanstack/react-router"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Sparkles } from "lucide-react"

import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text"
import { DotPattern } from "@/components/magicui/dot-pattern"
import { Aurora } from "@/components/reactbits/aurora"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/stores/auth-store"

const EASE = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const user = useAuthStore((s) => s.user)
  const reduceMotion = useReducedMotion()

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, delay, ease: EASE },
  })

  return (
    <section className="frame-container pt-2">
      <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-inverse-foreground/10 bg-inverse text-inverse-foreground">
        <Aurora />

        <DotPattern
          width={24}
          height={24}
          cr={1}
          className="-z-10 text-inverse-foreground/14 [mask-image:radial-gradient(640px_circle_at_75%_35%,white,transparent)]"
        />

        <div className="px-6 pt-14 pb-12 sm:px-12 sm:pt-24 lg:px-16 lg:pt-28">
          <motion.div
            {...fadeUp(0)}
            className="inline-flex items-center gap-2 rounded-full border border-highlight/35 bg-highlight/10 px-3.5 py-1.5"
          >
            <Sparkles className="size-3.5 text-highlight" />
            <AnimatedShinyText className="text-sm font-medium text-highlight">
              Видеокурсы · Тесты · Сертификаты
            </AnimatedShinyText>
          </motion.div>

          <motion.h1
            {...fadeUp(0.06)}
            className="mt-7 max-w-3xl font-display text-display-2xl font-medium"
          >
            Осваивай востребованные навыки
            <br />с <span className="text-highlight">Tindy</span>.
          </motion.h1>

          <motion.p
            {...fadeUp(0.12)}
            className="mt-6 max-w-xl text-base leading-relaxed text-inverse-foreground/75 sm:text-lg"
          >
            Удобное обучение в своём ритме: видеоуроки, материалы для
            скачивания, интерактивные тесты и именной сертификат с QR-кодом
            после 100% прохождения.
          </motion.p>

          <motion.div
            {...fadeUp(0.18)}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button size="xl" variant="highlight" asChild>
              <Link to="/courses">
                Начать обучение
                <ArrowRight />
              </Link>
            </Button>
            <Button size="xl" variant="glass" asChild>
              <Link to={user ? "/account" : "/login"}>
                {user ? "Личный кабинет" : "Войти по Telegram"}
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

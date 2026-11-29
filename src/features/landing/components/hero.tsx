import { Link } from "@tanstack/react-router"
import { m } from "framer-motion"
import { ArrowRight, Sparkles } from "lucide-react"

import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text"
import { DotPattern } from "@/components/magicui/dot-pattern"
import { Aurora } from "@/components/reactbits/aurora"
import { Button } from "@/components/ui/button"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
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
      <div className="relative isolate overflow-hidden rounded-2xl border border-inverse-foreground/10 bg-inverse text-inverse-foreground sm:rounded-[1.75rem]">
        <Aurora />

        <DotPattern
          width={24}
          height={24}
          cr={1}
          className="-z-10 text-inverse-foreground/14 [mask-image:radial-gradient(640px_circle_at_75%_35%,white,transparent)]"
        />

        <div className="grid grid-cols-1 items-center gap-8 px-5 py-9 sm:gap-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12 lg:px-16 lg:py-20">
          <div className="min-w-0">
            <m.div
              {...fadeUp(0)}
              className="inline-flex items-center gap-2 rounded-full border border-highlight/35 bg-highlight/10 px-3 py-1 sm:px-3.5 sm:py-1.5"
            >
              <Sparkles className="size-3.5 text-highlight" />
              <AnimatedShinyText className="text-xs font-medium text-highlight sm:text-sm">
                Практические IT-курсы нового поколения
              </AnimatedShinyText>
            </m.div>

            <m.h1
              {...fadeUp(0.06)}
              className="mt-5 max-w-2xl font-display text-[1.875rem] leading-[1.08] font-semibold tracking-tight break-words text-inverse-foreground sm:mt-6 sm:text-display-2xl"
            >
              Осваивай современный IT-стек
              <br />
              на реальных задачах.
            </m.h1>

            <m.p
              {...fadeUp(0.12)}
              className="mt-4 max-w-xl text-sm leading-relaxed text-inverse-foreground/80 sm:mt-5 sm:text-lg"
            >
              Интенсивные курсы по backend, frontend и архитектуре без воды.
              Пиши чистый продакшен-код и собирай сильное портфолио.
            </m.p>

            <m.div
              {...fadeUp(0.18)}
              className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row"
            >
              <Button
                size="xl"
                variant="highlight"
                className="w-full sm:w-auto"
                asChild
              >
                <Link to="/courses">
                  Начать обучение
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                size="xl"
                variant="glass"
                className="w-full sm:w-auto"
                asChild
              >
                <Link to={user ? "/account" : "/login"}>
                  {user ? "Личный кабинет" : "Войти по Telegram"}
                </Link>
              </Button>
            </m.div>
          </div>

          <m.div
            {...fadeUp(0.2)}
            className="divide-y divide-inverse-foreground/10 rounded-2xl border border-inverse-foreground/12 bg-inverse-foreground/[0.04]"
          >
            <div className="flex items-start gap-4 p-4 sm:p-5">
              <span className="font-mono text-xs font-medium text-highlight tabular-nums">
                01
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-inverse-foreground">
                  Актуальный стек технологий
                </p>
                <p className="mt-1 text-sm leading-relaxed text-inverse-foreground/70">
                  TypeScript, React 19, Node.js, PostgreSQL и инструменты уровня
                  продакшен
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 sm:p-5">
              <span className="font-mono text-xs font-medium text-highlight tabular-nums">
                02
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-inverse-foreground">
                  Архитектура и разбор кода
                </p>
                <p className="mt-1 text-sm leading-relaxed text-inverse-foreground/70">
                  Проектирование реальных сервисов вместо скучных слайдов
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 sm:p-5">
              <span className="font-mono text-xs font-medium text-highlight tabular-nums">
                03
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-inverse-foreground">
                  Проекты для собеседований
                </p>
                <p className="mt-1 text-sm leading-relaxed text-inverse-foreground/70">
                  Уверенный опыт и готовые кейсы, которые ценят техлиды
                </p>
              </div>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  )
}

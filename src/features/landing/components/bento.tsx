import { Link } from "@tanstack/react-router"
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Infinity as InfinityIcon,
  Laptop,
  Layers,
  Smartphone,
} from "lucide-react"

import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text"
import { BlurFade } from "@/components/magicui/blur-fade"
import { BorderBeam } from "@/components/magicui/border-beam"
import { DotPattern } from "@/components/magicui/dot-pattern"
import { Marquee } from "@/components/magicui/marquee"
import { Meteors } from "@/components/magicui/meteors"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/magicui/terminal"
import { Aurora } from "@/components/reactbits/aurora"
import { Button } from "@/components/ui/button"
import type { LandingCourseSummary } from "@/types/api"
import { LESSON_FORMS, pluralize } from "@/utils/format"

interface BentoProps {
  courses: LandingCourseSummary[]
}

const PILLARS = [
  {
    step: "01",
    title: "Модульная система",
    description:
      "Темы выстроены от базовых концепций к масштабированию — никаких разрозненных роликов.",
    icon: InfinityIcon,
  },
  {
    step: "02",
    title: "Готовые шаблоны",
    description:
      "Забирай стартовые репозитории, SQL-скрипты и шпаргалки прямо внутри урока.",
    icon: Layers,
  },
  {
    step: "03",
    title: "Умный трекинг",
    description:
      "Платформа фиксирует пройденные темы, баллы за тесты и точный процент готовности.",
    icon: Award,
  },
  {
    step: "04",
    title: "Учёба в потоке",
    description:
      "Повторяй теорию со смартфона в дороге и переходи к коду дома на ноутбуке.",
    icon: Smartphone,
  },
] as const

const RESOURCE_FILES = [
  {
    name: "architecture-checklist.pdf",
    meta: "Конспект и схема API, 240 КБ",
  },
  {
    name: "zod-contracts-guide.pdf",
    meta: "Шпаргалка по валидации, 180 КБ",
  },
  {
    name: "prisma-indexes.sql",
    meta: "SQL-скрипты урока, 42 КБ",
  },
  {
    name: "starter-template.zip",
    meta: "Исходный код проекта, 1.4 МБ",
  },
]

export function Bento({ courses }: BentoProps) {
  const repeat =
    courses.length > 0
      ? Math.min(8, Math.max(3, Math.ceil(8 / courses.length)))
      : 0

  return (
    <section className="page-container pb-14 sm:pb-24 lg:pb-28">
      <BlurFade className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-display-lg font-semibold tracking-tight">
            Платформа для системного роста
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Рабочее пространство без лишнего шума: структура программы, файлы
            разработчика и аналитика прогресса.
          </p>
        </div>

        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            Открыть каталог
            <ArrowRight />
          </Link>
        </Button>
      </BlurFade>

      <div className="mt-8 grid grid-cols-1 divide-y divide-border border-y border-border sm:mt-10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x [&>*:nth-child(even)]:sm:border-l [&>*:nth-child(n+3)]:sm:border-t lg:[&>*]:border-t-0 lg:[&>*]:border-l-0">
        {PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon
          return (
            <BlurFade
              key={pillar.step}
              delay={idx * 0.05}
              className="min-w-0 p-5 sm:p-6 lg:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {pillar.step}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-foreground">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </BlurFade>
          )
        })}
      </div>

      <BlurFade delay={0.08} className="mt-10 sm:mt-14 lg:mt-16">
        <div className="relative isolate overflow-hidden rounded-2xl border border-inverse-foreground/10 bg-inverse text-inverse-foreground sm:rounded-[1.75rem]">
          <Aurora />

          <DotPattern
            width={24}
            height={24}
            cr={1}
            className="-z-10 text-inverse-foreground/14 [mask-image:radial-gradient(640px_circle_at_75%_35%,white,transparent)]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <Meteors
              number={22}
              minDuration={3}
              maxDuration={9}
              className="bg-highlight/80 text-highlight/60"
            />
          </div>

          <BorderBeam size={260} duration={12} borderWidth={1.5} />

          <div className="grid grid-cols-1 items-center gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 lg:p-14">
            <div className="min-w-0">
              <AnimatedShinyText className="inline-flex items-center gap-2 text-sm font-medium text-highlight">
                Личный трек разработчика
              </AnimatedShinyText>
              <h3 className="mt-3 font-display text-display-md font-semibold tracking-tight text-inverse-foreground">
                От первой строки кода до уверенного оффера
              </h3>
              <p className="mt-3 text-base leading-relaxed text-inverse-foreground/75">
                Отслеживай динамику по каждому модулю, возвращайся к сложным
                разборам и закрывай пробелы перед техническим интервью.
              </p>

              <ul className="mt-6 divide-y divide-inverse-foreground/10 border-t border-inverse-foreground/10 text-sm">
                <li className="flex items-start gap-3 py-3.5">
                  <FileText className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      Исходники и конфиги
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      Архивы проектов, индексы БД и контракты API под рукой.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      Оценка понимания темы
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      Автопроверка квизов с разбором ошибок и историей попыток.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <Laptop className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      Единая облачная сессия
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      Прогресс мгновенно подтягивается на ноутбуке и телефоне.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <Terminal className="min-w-0 border-inverse-foreground/15 bg-black/45 shadow-lifted">
              <TypingAnimation className="text-highlight">
                {"> tindy progress --course typescript-fastify"}
              </TypingAnimation>
              <AnimatedSpan className="text-inverse-foreground/90">
                {"✔ Модуль 1 завершён: 2 / 2 урока"}
              </AnimatedSpan>
              <AnimatedSpan className="text-inverse-foreground/90">
                {"✔ Материалы урока скачаны"}
              </AnimatedSpan>
              <AnimatedSpan className="text-inverse-foreground/90">
                {"✔ Итоговый тест сдан (100 баллов)"}
              </AnimatedSpan>
              <AnimatedSpan className="text-highlight">
                {"ℹ Прогресс: 100%, курс полностью завершён."}
              </AnimatedSpan>
            </Terminal>
          </div>
        </div>
      </BlurFade>

      <div className="mt-10 space-y-4 sm:mt-12">
        {courses.length > 0 && (
          <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <Marquee
              pauseOnHover
              repeat={repeat}
              className="p-0"
              style={{ ["--duration" as string]: "36s" }}
            >
              {courses.map((course) => (
                <Link
                  key={course.id}
                  to="/courses/$slug"
                  params={{ slug: course.slug }}
                  className="flex w-64 shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-card transition-colors hover:border-primary/40 sm:w-80 sm:p-5"
                >
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
                      <BookOpen className="size-3.5" />
                      {pluralize(course.lessonsCount, LESSON_FORMS)}
                    </p>
                    <p className="mt-2 line-clamp-2 font-display text-base leading-snug font-semibold text-foreground">
                      {course.title}
                    </p>
                  </div>
                  <p className="mt-3 truncate text-xs text-muted-foreground">
                    {course.teacherName}
                  </p>
                </Link>
              ))}
            </Marquee>
          </div>
        )}

        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <Marquee
            reverse
            pauseOnHover
            repeat={3}
            className="p-0"
            style={{ ["--duration" as string]: "32s" }}
          >
            {RESOURCE_FILES.map((file) => (
              <div
                key={file.name}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs shadow-xs sm:px-4 sm:py-2"
              >
                <FileText className="size-3.5 shrink-0 text-brand" />
                <span className="font-mono font-medium text-foreground">
                  {file.name}
                </span>
                <span className="text-muted-foreground">{file.meta}</span>
              </div>
            ))}
          </Marquee>
        </div>
      </div>

      <BlurFade delay={0.08}>
        <h2 className="pt-10 text-center font-display text-display-xl font-semibold text-foreground sm:pt-16 lg:pt-20">
          Учись на практике. Выходи в продакшен.
        </h2>
      </BlurFade>
    </section>
  )
}

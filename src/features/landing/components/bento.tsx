import { Link } from "@tanstack/react-router"
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Infinity as InfinityIcon,
  Layers,
  Laptop,
  Smartphone,
} from "lucide-react"

import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid"
import { BlurFade } from "@/components/magicui/blur-fade"
import { DotPattern } from "@/components/magicui/dot-pattern"
import { Marquee } from "@/components/magicui/marquee"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/magicui/terminal"
import type { LandingCourseSummary } from "@/types/api"
import { LESSON_FORMS, pluralize } from "@/utils/format"

interface BentoProps {
  courses: LandingCourseSummary[]
}

const RESOURCE_FILES = [
  {
    name: "architecture-checklist.pdf",
    meta: "Конспект и схема API · 240 КБ",
  },
  {
    name: "zod-contracts-guide.pdf",
    meta: "Шпаргалка по валидации · 180 КБ",
  },
  {
    name: "prisma-indexes.sql",
    meta: "SQL-скрипты урока · 42 КБ",
  },
  {
    name: "starter-template.zip",
    meta: "Исходный код проекта · 1.4 МБ",
  },
]

export function Bento({ courses }: BentoProps) {
  return (
    <section className="page-container pb-20 sm:pb-28">
      <BlurFade>
        <BentoGrid>
          {/* Card 1: Lifetime access with Magic UI Marquee background */}
          <BentoCard
            name="Вечный доступ ко всем материалам."
            description="После открытия курса все видеоуроки, конспекты и прикреплённые файлы остаются у тебя навсегда."
            icon={<InfinityIcon className="size-5" />}
            href="/courses"
            cta="Открыть каталог"
            className="min-h-[26rem] pt-28 sm:pt-32 lg:col-span-1"
            background={
              <div className="pointer-events-none absolute inset-x-0 top-6 overflow-hidden [mask-image:linear-gradient(to_top,transparent_12%,#000_92%)]">
                <Marquee
                  pauseOnHover
                  repeat={3}
                  style={{ ["--duration" as string]: "26s" }}
                >
                  {RESOURCE_FILES.map((file) => (
                    <div
                      key={file.name}
                      className="w-44 shrink-0 rounded-2xl border border-border bg-background/95 p-3 shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="size-3.5 shrink-0 text-brand" />
                        <span className="truncate font-mono text-xs font-medium text-foreground">
                          {file.name}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                        {file.meta}
                      </p>
                    </div>
                  ))}
                </Marquee>
              </div>
            }
          />

          {/* Card 2: Course structure & direct materials with Magic UI Marquee */}
          <BentoCard
            name="Уроки по порядку: видео, конспект и файлы."
            description="Каждый курс разделён на логичные модули: смотри видеоразбор, читай конспект и скачивай готовые шаблоны в один клик."
            icon={<Layers className="size-5" />}
            dark
            className="min-h-[25rem] lg:col-span-2"
            background={<CoursesMarqueeBackground courses={courses} />}
          />

          {/* Card 3: 100% progress & testing showcased via Magic UI Terminal */}
          <BentoCard
            name="Контроль прогресса до 100%."
            description="Отмечай пройденные уроки и сдавай проверочные тесты — система автоматически считает прогресс по каждому модулю."
            icon={<Award className="size-5" />}
            dark
            className="min-h-[25rem] lg:col-span-2"
            background={
              <DotPattern
                width={22}
                height={22}
                cr={1}
                className="text-inverse-foreground/10 [mask-image:radial-gradient(380px_circle_at_85%_20%,white,transparent)]"
              />
            }
          >
            <Terminal className="border-inverse-foreground/12 bg-black/35">
              <TypingAnimation className="text-highlight">
                {"> tindy progress --course typescript-fastify"}
              </TypingAnimation>
              <AnimatedSpan className="text-emerald-400">
                {"✔ Модуль 1 завершён: 2 / 2 урока"}
              </AnimatedSpan>
              <AnimatedSpan className="text-emerald-400">
                {"✔ Материалы урока скачаны"}
              </AnimatedSpan>
              <AnimatedSpan className="text-emerald-400">
                {"✔ Итоговый тест сдан (100 баллов)"}
              </AnimatedSpan>
              <AnimatedSpan className="text-sky-300">
                {"ℹ Прогресс: 100% — курс полностью завершён."}
              </AnimatedSpan>
            </Terminal>
          </BentoCard>

          {/* Card 4: Cross-device learning sync */}
          <BentoCard
            name="Учись с телефона и компьютера."
            description="Начинай урок в дороге со смартфона и продолжай дома на ноутбуке с того же места — весь прогресс синхронизируется автоматически."
            icon={<Smartphone className="size-5" />}
            className="min-h-[25rem] lg:col-span-1"
            background={
              <DotPattern
                width={20}
                height={20}
                cr={1}
                className="text-foreground/7 [mask-image:radial-gradient(240px_circle_at_85%_15%,white,transparent)]"
              />
            }
          >
            <SyncPreviewWidget />
          </BentoCard>
        </BentoGrid>
      </BlurFade>

      <BlurFade delay={0.08}>
        <h2 className="pt-16 text-center font-display text-display-xl font-medium text-brand sm:pt-24">
          Учись в своём ритме.
        </h2>
      </BlurFade>
    </section>
  )
}

function CoursesMarqueeBackground({
  courses,
}: {
  courses: LandingCourseSummary[]
}) {
  if (courses.length === 0) {
    return (
      <DotPattern
        width={22}
        height={22}
        cr={1}
        className="text-inverse-foreground/10 [mask-image:radial-gradient(380px_circle_at_80%_20%,white,transparent)]"
      />
    )
  }

  const repeat = Math.min(8, Math.max(3, Math.ceil(8 / courses.length)))

  return (
    <div className="pointer-events-auto relative z-10 px-6 pt-6 sm:px-8 sm:pt-8">
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <Marquee
          pauseOnHover
          repeat={repeat}
          className="p-0"
          style={{ ["--duration" as string]: "34s" }}
        >
          {courses.map((course) => (
            <Link
              key={course.id}
              to="/courses/$slug"
              params={{ slug: course.slug }}
              className="flex w-64 shrink-0 flex-col justify-between rounded-2xl border border-inverse-foreground/12 bg-inverse-foreground/6 p-4 text-inverse-foreground transition-colors hover:border-highlight/45 hover:bg-inverse-foreground/10 sm:w-72"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-highlight">
                  <BookOpen className="size-3" />
                  {pluralize(course.lessonsCount, LESSON_FORMS)}
                </p>
                <p className="mt-2 line-clamp-2 font-serif text-lg leading-snug font-medium">
                  {course.title}
                </p>
              </div>
              <p className="mt-3 truncate text-xs text-inverse-foreground/60">
                {course.teacherName}
              </p>
            </Link>
          ))}
        </Marquee>
      </div>
    </div>
  )
}

function SyncPreviewWidget() {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-background p-3.5">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Laptop className="size-4" />
          </span>
          <div>
            <p className="text-xs font-medium">Ноутбук</p>
            <p className="text-[11px] text-muted-foreground">
              Прогресс сохранён
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
          <CheckCircle2 className="size-3" />
          Онлайн
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-foreground">
            <Smartphone className="size-4" />
          </span>
          <div>
            <p className="text-xs font-medium">Смартфон</p>
            <p className="text-[11px] text-muted-foreground">
              Текущий урок и файлы
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] text-brand">100% sync</span>
      </div>
    </div>
  )
}

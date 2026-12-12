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
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/hooks/use-translation"
import type { LandingCourseSummary } from "@/types/api"
import { LESSON_FORMS, pluralize } from "@/utils/format"

interface BentoProps {
  courses: LandingCourseSummary[]
  isLoading?: boolean
}

export function Bento({ courses, isLoading = false }: BentoProps) {
  const { t, currentLang } = useTranslation()

  const pillars = [
    {
      step: "01",
      title: t("landing.bento.pillar1Title"),
      description: t("landing.bento.pillar1Desc"),
      icon: InfinityIcon,
    },
    {
      step: "02",
      title: t("landing.bento.pillar2Title"),
      description: t("landing.bento.pillar2Desc"),
      icon: Layers,
    },
    {
      step: "03",
      title: t("landing.bento.pillar3Title"),
      description: t("landing.bento.pillar3Desc"),
      icon: Award,
    },
    {
      step: "04",
      title: t("landing.bento.pillar4Title"),
      description: t("landing.bento.pillar4Desc"),
      icon: Smartphone,
    },
  ] as const

  const resourceFiles = [
    {
      name: "architecture-checklist.pdf",
      meta: t("landing.bento.file1Meta"),
    },
    {
      name: "zod-contracts-guide.pdf",
      meta: t("landing.bento.file2Meta"),
    },
    {
      name: "prisma-indexes.sql",
      meta: t("landing.bento.file3Meta"),
    },
    {
      name: "starter-template.zip",
      meta: t("landing.bento.file4Meta"),
    },
  ]

  const repeat =
    courses.length > 0
      ? Math.min(8, Math.max(3, Math.ceil(8 / courses.length)))
      : 0

  return (
    <section className="page-container pt-10 pb-6 sm:pt-14 sm:pb-10 lg:pt-16 lg:pb-12">
      <BlurFade className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-display-lg font-semibold tracking-tight">
            {t("landing.bento.title")}
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("landing.bento.subtitle")}
          </p>
        </div>

        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            {t("landing.bento.openCatalog")}
            <ArrowRight />
          </Link>
        </Button>
      </BlurFade>

      <div className="mt-8 grid grid-cols-1 divide-y divide-border border-y border-border sm:mt-10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x [&>*:nth-child(even)]:sm:border-l [&>*:nth-child(n+3)]:sm:border-t lg:[&>*]:border-t-0 lg:[&>*]:border-l-0">
        {pillars.map((pillar, idx) => {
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
                {t("landing.bento.trackBadge")}
              </AnimatedShinyText>
              <h3 className="mt-3 font-display text-display-md font-semibold tracking-tight text-inverse-foreground">
                {t("landing.bento.trackTitle")}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-inverse-foreground/75">
                {t("landing.bento.trackSubtitle")}
              </p>

              <ul className="mt-6 divide-y divide-inverse-foreground/10 border-t border-inverse-foreground/10 text-sm">
                <li className="flex items-start gap-3 py-3.5">
                  <FileText className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      {t("landing.bento.trackItem1Title")}
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      {t("landing.bento.trackItem1Desc")}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      {t("landing.bento.trackItem2Title")}
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      {t("landing.bento.trackItem2Desc")}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <Laptop className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <div>
                    <p className="font-medium text-inverse-foreground">
                      {t("landing.bento.trackItem3Title")}
                    </p>
                    <p className="mt-0.5 text-inverse-foreground/70">
                      {t("landing.bento.trackItem3Desc")}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <Terminal
              key={currentLang}
              className="min-w-0 border-inverse-foreground/15 bg-black/45 shadow-lifted"
            >
              <TypingAnimation className="text-highlight">
                {t("landing.bento.termCmd")}
              </TypingAnimation>
              <AnimatedSpan className="text-inverse-foreground/90">
                {t("landing.bento.termLine1")}
              </AnimatedSpan>
              <AnimatedSpan className="text-inverse-foreground/90">
                {t("landing.bento.termLine2")}
              </AnimatedSpan>
              <AnimatedSpan className="text-inverse-foreground/90">
                {t("landing.bento.termLine3")}
              </AnimatedSpan>
              <AnimatedSpan className="text-highlight">
                {t("landing.bento.termLine4")}
              </AnimatedSpan>
            </Terminal>
          </div>
        </div>
      </BlurFade>

      <div className="mt-10 space-y-4 sm:mt-12">
        {isLoading ? (
          <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="flex gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex w-64 shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-card sm:w-80 sm:p-5"
                >
                  <div>
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="mt-2.5 h-5 w-4/5" />
                    <Skeleton className="mt-1.5 h-5 w-3/5" />
                  </div>
                  <Skeleton className="mt-4 h-3 w-28" />
                </div>
              ))}
            </div>
          </div>
        ) : courses.length > 0 ? (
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
                      {pluralize(course.lessonsCount, LESSON_FORMS, currentLang)}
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
        ) : null}

        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <Marquee
            reverse
            pauseOnHover
            repeat={3}
            className="p-0"
            style={{ ["--duration" as string]: "32s" }}
          >
            {resourceFiles.map((file) => (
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
          {t("landing.bento.closingTitle")}
        </h2>
      </BlurFade>
    </section>
  )
}

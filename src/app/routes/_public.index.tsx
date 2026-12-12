import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { domAnimation, LazyMotion } from "framer-motion"

import { Seo } from "@/components/shared/seo"
import { resolveSiteUrl } from "@/config/env"
import { Bento } from "@/features/landing/components/bento"
import {
  FeaturedCourse,
  FeaturedCourseSkeleton,
} from "@/features/landing/components/featured-course"
import { Hero } from "@/features/landing/components/hero"
import {
  PopularCourses,
  PopularCoursesSkeleton,
} from "@/features/landing/components/popular-courses"
import { TelegramCta } from "@/features/landing/components/telegram-cta"
import { useTranslation } from "@/hooks/use-translation"
import { getLandingPageOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { LANG_OPTIONS } from "@/lib/i18n"

const DEFAULT_SECTION_ORDER = [
  "featured_course",
  "hero",
  "popular_courses",
  "bento",
  "telegram_cta",
] as const

export const Route = createFileRoute("/_public/")({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(getLandingPageOptions())
  },
  component: HomePage,
})

function HomePage() {
  const { t, currentLang } = useTranslation()
  const landingQuery = useQuery(getLandingPageOptions())
  const landing = landingQuery.data?.data
  const brandName = landing?.settings.brandName ?? t("common.brand")
  const siteUrl = resolveSiteUrl("/")
  const htmlLang =
    LANG_OPTIONS.find((item) => item.code === currentLang)?.htmlLang ?? "ru"

  const seoNode = (
    <Seo
      title={t("landing.seo.title")}
      rawTitle
      description={t("landing.seo.description")}
      keywords={[
        "онлайн курсы",
        "видеокурсы",
        "обучение",
        "сертификаты с QR",
        "Tindy",
      ]}
      canonicalPath="/"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: brandName,
          url: siteUrl,
          logo: resolveSiteUrl("/favicon.svg"),
          description: t("landing.seo.orgDescription"),
          ...(landing?.settings
            ? {
                sameAs: landing.settings.supportTelegram
                  ? [landing.settings.supportTelegram]
                  : undefined,
                contactPoint: {
                  "@type": "ContactPoint",
                  telephone: landing.settings.supportPhone,
                  email: landing.settings.supportEmail,
                  contactType: "customer support",
                  availableLanguage: ["Russian", "Uzbek", "Karakalpak"],
                },
              }
            : {}),
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: brandName,
          url: siteUrl,
          inLanguage: htmlLang,
        },
      ]}
    />
  )

  const orderedKeys =
    landing && landing.sections.length > 0
      ? landing.sections.map((s) => s.key)
      : [...DEFAULT_SECTION_ORDER]

  const isLoadingCourses = landingQuery.isPending

  return (
    <LazyMotion features={domAnimation} strict>
      <main>
        {seoNode}
        {orderedKeys.map((key) => {
          switch (key) {
            case "featured_course":
              if (isLoadingCourses) {
                return <FeaturedCourseSkeleton key={key} />
              }
              return landing?.featuredCourse ? (
                <FeaturedCourse key={key} course={landing.featuredCourse} />
              ) : null
            case "hero":
              return <Hero key={key} />
            case "popular_courses":
              if (isLoadingCourses) {
                return <PopularCoursesSkeleton key={key} />
              }
              return landing && landing.popularCourses.length > 0 ? (
                <PopularCourses key={key} courses={landing.popularCourses} />
              ) : null
            case "bento":
              return (
                <Bento
                  key={key}
                  courses={landing?.popularCourses ?? []}
                  isLoading={isLoadingCourses}
                />
              )
            case "telegram_cta":
              return <TelegramCta key={key} settings={landing?.settings} />
            default:
              return null
          }
        })}
      </main>
    </LazyMotion>
  )
}

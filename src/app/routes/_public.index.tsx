import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { domAnimation, LazyMotion } from "framer-motion"

import { Seo } from "@/components/shared/seo"
import { Skeleton } from "@/components/ui/skeleton"
import { resolveSiteUrl } from "@/config/env"
import { Bento } from "@/features/landing/components/bento"
import { FeaturedCourse } from "@/features/landing/components/featured-course"
import { Hero } from "@/features/landing/components/hero"
import { PopularCourses } from "@/features/landing/components/popular-courses"
import { TelegramCta } from "@/features/landing/components/telegram-cta"
import { getLandingPageOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_public/")({
  loader: ({ context }) =>
    context.queryClient
      .ensureQueryData(getLandingPageOptions())
      .catch(() => undefined),
  component: HomePage,
})

function HomePage() {
  const landingQuery = useQuery(getLandingPageOptions())
  const landing = landingQuery.data?.data
  const brandName = landing?.settings.brandName ?? "Tindy"
  const siteUrl = resolveSiteUrl("/")

  const seoNode = (
    <Seo
      title="Tindy — Видеокурсы, тесты и именные QR-сертификаты"
      rawTitle
      description="Удобное обучение в своём ритме: видеоуроки, материалы для скачивания, интерактивные тесты и именной сертификат с QR-кодом после 100% прохождения."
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
          description:
            "Образовательная платформа видеокурсов с практическими тестами и верифицируемыми QR-сертификатами.",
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
                  availableLanguage: ["Russian", "Uzbek"],
                },
              }
            : {}),
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: brandName,
          url: siteUrl,
          inLanguage: "ru",
        },
      ]}
    />
  )

  if (landingQuery.isPending) {
    return (
      <div className="frame-container space-y-6 pt-4 pb-16">
        {seoNode}
        <Skeleton className="h-80 w-full rounded-[1.75rem]" />
        <Skeleton className="h-[460px] w-full rounded-[1.75rem]" />
      </div>
    )
  }

  if (!landing) {
    return (
      <LazyMotion features={domAnimation} strict>
        {seoNode}
        <Hero />
      </LazyMotion>
    )
  }

  const orderedKeys =
    landing.sections.length > 0
      ? landing.sections.map((s) => s.key)
      : [
          "featured_course",
          "hero",
          "popular_courses",
          "bento",
          "telegram_cta",
        ]

  return (
    <LazyMotion features={domAnimation} strict>
      <main>
        {seoNode}
        {orderedKeys.map((key) => {
          switch (key) {
            case "featured_course":
              return landing.featuredCourse ? (
                <FeaturedCourse key={key} course={landing.featuredCourse} />
              ) : null
            case "hero":
              return <Hero key={key} />
            case "popular_courses":
              return (
                <PopularCourses key={key} courses={landing.popularCourses} />
              )
            case "bento":
              return <Bento key={key} courses={landing.popularCourses} />
            case "telegram_cta":
              return <TelegramCta key={key} settings={landing.settings} />
            default:
              return null
          }
        })}
      </main>
    </LazyMotion>
  )
}

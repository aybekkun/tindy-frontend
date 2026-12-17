import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { ShieldAlert, ShieldCheck } from "lucide-react"

import { Seo } from "@/components/shared/seo"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { resolveSiteUrl } from "@/config/env"
import { CertificateCard } from "@/features/certificates/components/certificate-card"
import { useTranslation } from "@/hooks/use-translation"
import { verifyCertificateOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"

export const Route = createFileRoute("/_public/certificates/verify/$code")({
  component: VerifyCertificatePage,
})

function VerifyCertificatePage() {
  const { t } = useTranslation()
  const { code } = Route.useParams()

  const verifyQuery = useQuery({
    ...verifyCertificateOptions({ path: { code } }),
    retry: false,
  })

  if (verifyQuery.isPending) {
    return (
      <div className="page-container py-16">
        <Seo title={t("cert.verify.loadingTitle")} noIndex />
        <Skeleton className="mx-auto h-72 max-w-3xl rounded-3xl" />
      </div>
    )
  }

  const certificate = verifyQuery.data?.data

  if (verifyQuery.isError || !certificate) {
    const err = normalizeApiError(verifyQuery.error)
    return (
      <main className="page-container py-20">
        <Seo title={t("cert.verify.notFoundTitle")} noIndex />
        <div className="mx-auto max-w-lg rounded-3xl border border-destructive/30 bg-card p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-medium">
            {t("cert.verify.notFoundTitle")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{err.message}</p>
          <Button className="mt-6" asChild>
            <Link to="/courses">{t("cert.verify.goCourses")}</Link>
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="page-container py-8 sm:py-16">
      <Seo
        title={t("cert.verify.seoTitle", {
          name: certificate.studentFullName,
          course: certificate.courseTitle,
        })}
        description={t("cert.verify.seoDesc", {
          code: certificate.code,
          course: certificate.courseTitle,
        })}
        canonicalPath={`/certificates/verify/${certificate.code}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOccupationalCredential",
          name: t("cert.verify.credentialName", {
            course: certificate.courseTitle,
          }),
          credentialCategory: "certificate",
          identifier: certificate.code,
          dateCreated: certificate.issuedAt,
          url: resolveSiteUrl(`/certificates/verify/${certificate.code}`),
          recognizedBy: {
            "@type": "EducationalOrganization",
            name: "Tindy",
            url: resolveSiteUrl("/"),
          },
        }}
      />
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-success/30 bg-success-soft/50 px-4 py-3.5 sm:items-center sm:px-5 sm:py-4">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-success sm:mt-0" />
          <div className="min-w-0">
            <p className="font-display font-medium text-foreground">
              {t("cert.verify.validTitle")}
            </p>
            <p className="text-xs break-all text-muted-foreground">
              {t("cert.verify.codeLabel", { code: certificate.code })}
            </p>
          </div>
        </div>

        <CertificateCard certificate={certificate} showVerifyLink={false} />

        <div className="flex justify-center pt-2">
          <Button variant="outline" asChild>
            <Link
              to="/courses/$slug"
              params={{ slug: certificate.courseSlug }}
            >
              {t("cert.verify.openCourse")}
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

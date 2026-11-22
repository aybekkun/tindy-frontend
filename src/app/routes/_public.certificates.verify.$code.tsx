import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { ShieldAlert, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CertificateCard } from "@/features/certificates/components/certificate-card"
import { verifyCertificateOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"

export const Route = createFileRoute("/_public/certificates/verify/$code")({
  component: VerifyCertificatePage,
})

function VerifyCertificatePage() {
  const { code } = Route.useParams()

  const verifyQuery = useQuery({
    ...verifyCertificateOptions({ path: { code } }),
    retry: false,
  })

  if (verifyQuery.isPending) {
    return (
      <div className="page-container py-16">
        <Skeleton className="mx-auto h-72 max-w-3xl rounded-3xl" />
      </div>
    )
  }

  const certificate = verifyQuery.data?.data

  if (verifyQuery.isError || !certificate) {
    const err = normalizeApiError(verifyQuery.error)
    return (
      <main className="page-container py-20">
        <div className="mx-auto max-w-lg rounded-3xl border border-destructive/30 bg-card p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-medium">
            Сертификат не найден
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{err.message}</p>
          <Button className="mt-6" asChild>
            <Link to="/courses">Перейти к курсам</Link>
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="page-container py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success-soft/50 px-5 py-4">
          <ShieldCheck className="size-6 shrink-0 text-success" />
          <div>
            <p className="font-display font-medium text-foreground">
              Сертификат подлинный и подтверждён платформой Tindy
            </p>
            <p className="text-xs text-muted-foreground">
              Код верификации: {certificate.code}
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
              Открыть страницу курса «{certificate.courseTitle}»
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

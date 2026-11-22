import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Award, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"

import { FormInput, FormModal } from "@/components"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CertificateCard } from "@/features/certificates/components/certificate-card"
import {
  getMyLearningOverviewOptions,
  getMyLearningOverviewQueryKey,
  issueCertificateMutation,
  listMyCertificatesOptions,
  listMyCertificatesQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { useAuthStore } from "@/stores/auth-store"

export const Route = createFileRoute("/_authenticated/account/certificates")({
  component: CertificatesPage,
})

const issueCertificateFormSchema = z.object({
  studentFullName: z
    .string()
    .trim()
    .min(2, "Укажите имя и фамилию (минимум 2 символа)")
    .max(120, "Имя слишком длинное"),
})

type IssueCertificateFormValues = z.infer<typeof issueCertificateFormSchema>

function CertificatesPage() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const [selectedCourse, setSelectedCourse] = useState<{
    id: string
    title: string
  } | null>(null)

  const certsQuery = useQuery(listMyCertificatesOptions())
  const overviewQuery = useQuery(getMyLearningOverviewOptions())

  const issueMutation = useMutation({
    ...issueCertificateMutation(),
    onSuccess: () => {
      toast.success("Сертификат успешно выпущен!")
      setSelectedCourse(null)
      void queryClient.invalidateQueries({
        queryKey: listMyCertificatesQueryKey(),
      })
      void queryClient.invalidateQueries({
        queryKey: getMyLearningOverviewQueryKey(),
      })
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const certificates = certsQuery.data?.data ?? []
  const courses = overviewQuery.data?.data.courses ?? []

  const eligibleCourses = courses.filter(
    (c) =>
      c.progressPercent === 100 && c.lessonsCount > 0 && !c.certificateCode
  )

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-display-lg font-medium">
          Сертификаты
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Выдаются после 100% прохождения курса. Каждый сертификат содержит
          уникальный QR-код для проверки подлинности, его можно скачать в PDF и
          поделиться ссылкой.
        </p>
      </header>

      {eligibleCourses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-medium">
            Готовы к получению
          </h2>
          <div className="space-y-3">
            {eligibleCourses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-brand/30 bg-brand-soft/50 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <Sparkles className="size-5" />
                  </span>
                  <div>
                    <p className="font-display font-medium">{course.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Прогресс 100% — можно выпустить сертификат
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() =>
                    setSelectedCourse({ id: course.id, title: course.title })
                  }
                >
                  <Award />
                  Получить сертификат
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-lg font-medium">
          Полученные сертификаты
        </h2>

        {certsQuery.isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
            <Award className="mx-auto size-10 text-muted-foreground" />
            <p className="mt-4 font-display text-lg font-medium">
              Сертификатов пока нет
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Пройди любой курс на 100%, чтобы выпустить свой первый именной
              сертификат с QR-кодом.
            </p>
            <Button variant="outline" className="mt-6" asChild>
              <Link to="/account">К моим курсам</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {certificates.map((cert) => (
              <CertificateCard key={cert.id} certificate={cert} />
            ))}
          </div>
        )}
      </section>

      <FormModal<IssueCertificateFormValues>
        open={Boolean(selectedCourse)}
        onOpenChange={(open) => {
          if (!open) setSelectedCourse(null)
        }}
        title="Выпуск сертификата"
        description={`Проверь имя и фамилию — они будут указаны в сертификате по курсу «${selectedCourse?.title ?? ""}».`}
        okText="Выпустить сертификат"
        size="md"
        schema={issueCertificateFormSchema}
        initialValues={{ studentFullName: user?.fullName ?? "" }}
        confirmLoading={issueMutation.isPending}
        onFinish={async (values) => {
          if (!selectedCourse) return false
          await issueMutation.mutateAsync({
            path: { courseId: selectedCourse.id },
            body: { studentFullName: values.studentFullName },
          })
          return true
        }}
      >
        <FormInput<IssueCertificateFormValues>
          name="studentFullName"
          label="Имя и фамилия"
          placeholder="Например: Дильшод Рахимов"
        />
      </FormModal>
    </div>
  )
}

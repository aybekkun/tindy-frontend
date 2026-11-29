import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { z } from "zod"

import { FormInput, FormModal } from "@/components"
import {
  getCourseBySlugQueryKey,
  getMyLearningOverviewQueryKey,
  issueCertificateMutation,
  listMyCertificatesQueryKey,
  listMyEnrolledCoursesQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { useAuthStore } from "@/stores/auth-store"

const issueCertificateFormSchema = z.object({
  studentFullName: z
    .string()
    .trim()
    .min(2, "Укажи имя и фамилию (минимум 2 символа)")
    .max(120, "Имя слишком длинное"),
})

type IssueCertificateFormValues = z.infer<typeof issueCertificateFormSchema>

interface IssueCertificateModalProps {
  course: { id: string; title: string; slug?: string } | null
  lessonId?: string
  onOpenChange: (open: boolean) => void
  onIssued?: (certificateCode: string) => void
}

export function IssueCertificateModal({
  course,
  lessonId,
  onOpenChange,
  onIssued,
}: IssueCertificateModalProps) {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const issueMutation = useMutation({
    ...issueCertificateMutation(),
    onSuccess: (response) => {
      toast.success("Сертификат успешно выпущен!")
      void queryClient.invalidateQueries({
        queryKey: listMyCertificatesQueryKey(),
      })
      void queryClient.invalidateQueries({
        queryKey: getMyLearningOverviewQueryKey(),
      })
      void queryClient.invalidateQueries({
        queryKey: listMyEnrolledCoursesQueryKey(),
      })
      if (course?.slug) {
        void queryClient.invalidateQueries({
          queryKey: getCourseBySlugQueryKey({ path: { slug: course.slug } }),
        })
      }
      if (lessonId || course?.id) {
        void queryClient.invalidateQueries({
          predicate: (q) =>
            (q.queryKey[0] as { _id?: string } | undefined)?._id ===
            "getLessonById",
        })
      }
      onOpenChange(false)
      onIssued?.(response.data.code)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  return (
    <FormModal<IssueCertificateFormValues>
      open={Boolean(course)}
      onOpenChange={onOpenChange}
      title="Выпуск сертификата"
      description={`Проверь имя и фамилию — они будут указаны в сертификате по курсу «${course?.title ?? ""}».`}
      okText="Выпустить сертификат"
      size="md"
      schema={issueCertificateFormSchema}
      initialValues={{ studentFullName: user?.fullName ?? "" }}
      confirmLoading={issueMutation.isPending}
      onFinish={async (values) => {
        if (!course) return false
        await issueMutation.mutateAsync({
          path: { courseId: course.id },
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
  )
}

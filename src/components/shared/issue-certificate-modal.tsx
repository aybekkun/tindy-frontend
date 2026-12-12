import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { z } from "zod"

import { FormInput, FormModal } from "@/components"
import { useTranslation } from "@/hooks/use-translation"
import {
  getCourseBySlugQueryKey,
  getMyLearningOverviewQueryKey,
  issueCertificateMutation,
  listMyCertificatesQueryKey,
  listMyEnrolledCoursesQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { translate } from "@/lib/i18n"
import { useAuthStore } from "@/stores/auth-store"

const issueCertificateFormSchema = z.object({
  studentFullName: z
    .string()
    .trim()
    .min(2, { error: () => translate("cert.issue.minError") })
    .max(120, { error: () => translate("cert.issue.maxError") }),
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
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const issueMutation = useMutation({
    ...issueCertificateMutation(),
    onSuccess: (response) => {
      toast.success(t("cert.issue.successToast"))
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
      title={t("cert.issue.modalTitle")}
      description={t("cert.issue.modalDesc", { course: course?.title ?? "" })}
      okText={t("cert.issue.okText")}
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
        label={t("cert.issue.label")}
        placeholder={t("cert.issue.placeholder")}
      />
    </FormModal>
  )
}

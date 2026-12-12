import { useState } from "react"
import { Download, FileText, Loader2, Paperclip } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { api, normalizeApiError } from "@/lib/api-client"
import type { LessonAttachmentDto } from "@/types/api"
import { formatFileSize } from "@/utils/format"

interface LessonAttachmentsProps {
  lessonId: string
  attachments: LessonAttachmentDto[]
}

export function LessonAttachments({
  lessonId,
  attachments,
}: LessonAttachmentsProps) {
  const { t, currentLang } = useTranslation()
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  if (attachments.length === 0) return null

  const handleDownload = async (attachment: LessonAttachmentDto) => {
    setDownloadingId(attachment.id)
    try {
      const response = await api.get<Blob>(
        `/api/v1/lessons/${lessonId}/attachments/${attachment.id}/download`,
        {
          responseType: "blob",
        }
      )

      const blobUrl = URL.createObjectURL(response.data)
      const link = document.createElement("a")
      link.href = blobUrl
      link.download = attachment.name
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000)
    } catch (err) {
      let parsedErr: unknown = err
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        (err as { response?: { data?: unknown } }).response?.data instanceof Blob
      ) {
        try {
          const text = await (
            (err as { response: { data: Blob } }).response.data
          ).text()
          const json = JSON.parse(text) as { error?: { message?: string } }
          if (json?.error?.message) {
            parsedErr = new Error(json.error.message)
          }
        } catch {
          // fall back to normalizeApiError(err)
        }
      }
      toast.error(normalizeApiError(parsedErr).message)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-medium">
        <Paperclip className="size-4 text-brand" />
        {t("lesson.attachmentsTitle")}
      </h2>
      <ul className="mt-4 divide-y divide-border">
        {attachments.map((att) => {
          const isDownloading = downloadingId === att.id

          return (
            <li key={att.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-secondary/40 sm:gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{att.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(att.size, currentLang)}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={downloadingId !== null}
                  onClick={() => handleDownload(att)}
                  className="shrink-0"
                >
                  {isDownloading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Download />
                  )}
                  {t("common.download")}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

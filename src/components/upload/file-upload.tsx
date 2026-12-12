import {
  ExternalLinkIcon,
  FileIcon,
  PaperclipIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { resolveAssetUrl } from "@/config/env"
import { useTranslation } from "@/hooks/use-translation"
import { formatFileSize } from "@/utils/format"

import type { FileUploadProps, UploadFileItem } from "./types"
import { useUpload } from "./use-upload"

const DEFAULT_ACCEPT =
  ".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx"

export function FileUpload({
  value = [],
  onChange,
  onRemove,
  maxCount = 5,
  maxSizeMb = 5,
  accept = DEFAULT_ACCEPT,
  buttonText,
  multiple = true,
  disabled = false,
}: FileUploadProps) {
  const { t, currentLang } = useTranslation()
  const resolvedButtonText = buttonText ?? t("upload.attachFile")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { validateFile } = useUpload({ maxSizeMb })

  const normalizedFileList = React.useMemo<UploadFileItem[]>(
    () =>
      (value ?? []).map((file, idx) => ({
        uid: file.uid ?? file.id ?? `file-${idx}`,
        id: file.id,
        name: file.name || "file",
        url: file.url,
        size: file.size,
        mimeType: file.mimeType,
        originFileObj: file.originFileObj,
      })),
    [value]
  )

  const isLimitReached = maxCount
    ? normalizedFileList.length >= maxCount
    : false

  function handlePick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (picked.length === 0) return

    const validFiles = picked.filter(validateFile)
    if (validFiles.length === 0) return

    const remaining = maxCount
      ? Math.max(0, maxCount - normalizedFileList.length)
      : validFiles.length

    if (validFiles.length > remaining) {
      toast.error(t("upload.maxFiles", { max: maxCount }))
    }

    const accepted = validFiles
      .slice(0, remaining)
      .map<UploadFileItem>((file) => ({
        uid: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        name: file.name,
        size: file.size,
        mimeType: file.type || undefined,
        originFileObj: file,
      }))

    if (accepted.length > 0) {
      onChange?.([...normalizedFileList, ...accepted])
    }
  }

  async function handleRemove(index: number, item: UploadFileItem) {
    const result = await onRemove?.(item)
    if (result === false) return
    onChange?.(normalizedFileList.filter((_, idx) => idx !== index))
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        disabled={disabled || isLimitReached}
        onChange={handlePick}
      />

      {!isLimitReached && !disabled ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          <UploadIcon />
          {resolvedButtonText}
        </Button>
      ) : null}

      {normalizedFileList.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {normalizedFileList.map((file, index) => (
            <div
              key={file.uid ?? `${file.name}-${index}`}
              className="flex items-center justify-between gap-2 rounded-md border bg-muted/30 px-2.5 py-1.5 text-xs"
            >
              {file.url ? (
                <a
                  href={resolveAssetUrl(file.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-w-0 flex-1 items-center gap-2 hover:underline"
                >
                  <PaperclipIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium" title={file.name}>
                    {file.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    ({formatFileSize(file.size, currentLang)})
                  </span>
                  <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
                </a>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <FileIcon className="size-3.5 shrink-0 text-primary" />
                  <span className="truncate font-medium" title={file.name}>
                    {file.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    ({formatFileSize(file.size, currentLang)})
                  </span>
                </div>
              )}

              {!disabled ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={t("upload.deleteFileAria", { name: file.name })}
                  onClick={() => void handleRemove(index, file)}
                >
                  <Trash2Icon className="text-destructive" />
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

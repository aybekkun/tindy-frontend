import { useCallback } from "react"
import { toast } from "sonner"

import { translate } from "@/lib/i18n"

import type { UploadFileItem } from "./types"

export interface UseUploadOptions {
  maxSizeMb?: number
  allowedTypes?: string[]
}

export function useUpload(options: UseUploadOptions = {}) {
  const { maxSizeMb = 5, allowedTypes } = options

  const validateFile = useCallback(
    (file: File): boolean => {
      if (maxSizeMb && file.size / 1024 / 1024 > maxSizeMb) {
        toast.error(
          translate("upload.fileTooLarge", { name: file.name, max: maxSizeMb })
        )
        return false
      }

      if (allowedTypes && allowedTypes.length > 0) {
        const matches = allowedTypes.some((type) => {
          if (type.startsWith(".")) {
            return file.name.toLowerCase().endsWith(type.toLowerCase())
          }
          if (type.endsWith("/*")) {
            const prefix = type.slice(0, -2)
            return file.type.startsWith(prefix)
          }
          return file.type === type
        })

        if (!matches) {
          toast.error(translate("upload.unsupportedType", { name: file.name }))
          return false
        }
      }

      return true
    },
    [maxSizeMb, allowedTypes]
  )

  /**
   * Сборка FormData для атомарного multipart-запроса:
   * - новые файлы (`originFileObj`) отправляются в `files`
   * - сохранённые файлы (`url`) сериализуются в `existingFiles`
   */
  const prepareFormData = useCallback(
    (
      values: Record<string, unknown>,
      fileList: UploadFileItem[] = []
    ): FormData => {
      const formData = new FormData()
      const existingFiles: Array<{
        id?: string
        name: string
        url: string
        size?: number
        mimeType?: string
      }> = []

      fileList.forEach((item) => {
        if (item.originFileObj) {
          formData.append("files", item.originFileObj, item.name)
        } else if (item.url) {
          existingFiles.push({
            id: item.id ?? item.uid,
            name: item.name,
            url: item.url,
            size: item.size,
            mimeType: item.mimeType,
          })
        }
      })

      formData.append("existingFiles", JSON.stringify(existingFiles))

      Object.entries(values).forEach(([key, val]) => {
        if (key === "files" || key === "existingFiles") return
        if (val === undefined || val === null) {
          formData.append(key, "")
        } else if (typeof val === "object") {
          formData.append(key, JSON.stringify(val))
        } else {
          formData.append(key, String(val))
        }
      })

      return formData
    },
    []
  )

  return {
    validateFile,
    prepareFormData,
  }
}

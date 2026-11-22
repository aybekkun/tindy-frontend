import type * as React from "react"

export type UploadFileItem = {
  id?: string
  uid?: string
  name: string
  url?: string
  size?: number
  mimeType?: string
  originFileObj?: File
}

export type FileUploadProps = {
  value?: UploadFileItem[]
  onChange?: (fileList: UploadFileItem[]) => void
  onRemove?: (file: UploadFileItem) => boolean | void | Promise<boolean | void>
  maxCount?: number
  maxSizeMb?: number
  accept?: string
  buttonText?: React.ReactNode
  multiple?: boolean
  disabled?: boolean
}

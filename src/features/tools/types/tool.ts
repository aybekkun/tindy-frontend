export type ToolBadgeIcon =
  | "link"
  | "text"
  | "wifi"
  | "telegram"
  | "vcard"
  | "book"
  | "layers"
  | "printer"
  | "copy"
  | "check"

export interface ToolBadge {
  label: string
  icon: ToolBadgeIcon
}

export type ToolRoutePath = "/tools/qr-generator" | "/tools/booklet-printer"

export interface ToolDefinition {
  slug: string
  to: ToolRoutePath
  title: string
  category: string
  shortDescription: string
  highlights: string[]
  badges: ToolBadge[]
  isClientOnly: true
}

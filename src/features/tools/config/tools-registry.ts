import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import type { ToolDefinition } from "@/features/tools/types/tool"
import type { AppLang } from "@/lib/i18n"

export function getToolsRegistry(lang: AppLang): ToolDefinition[] {
  const copy = getToolsCatalogCopy(lang)

  return [
    {
      slug: "qr-generator",
      to: "/tools/qr-generator",
      title: copy.qr.title,
      category: copy.qr.category,
      shortDescription: copy.qr.shortDescription,
      highlights: [],
      badges: [
        { label: copy.qr.badges.link, icon: "link" },
        { label: copy.qr.badges.text, icon: "text" },
        { label: copy.qr.badges.wifi, icon: "wifi" },
        { label: copy.qr.badges.telegram, icon: "telegram" },
        { label: copy.qr.badges.vcard, icon: "vcard" },
      ],
      isClientOnly: true,
    },
    {
      slug: "booklet-printer",
      to: "/tools/booklet-printer",
      title: copy.booklet.title,
      category: copy.booklet.category,
      shortDescription: copy.booklet.shortDescription,
      highlights: [],
      badges: [
        { label: copy.booklet.badges.book, icon: "book" },
        { label: copy.booklet.badges.layers, icon: "layers" },
        { label: copy.booklet.badges.printer, icon: "printer" },
        { label: copy.booklet.badges.copy, icon: "copy" },
        { label: copy.booklet.badges.check, icon: "check" },
      ],
      isClientOnly: true,
    },
  ]
}

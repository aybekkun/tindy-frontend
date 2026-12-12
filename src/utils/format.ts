import { getCurrentLang, translate, type AppLang } from "@/lib/i18n"

const ruDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

const uzDateFormatter = new Intl.DateTimeFormat("uz-Latn-UZ", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

const ruShortDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

const uzShortDateFormatter = new Intl.DateTimeFormat("uz-Latn-UZ", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

const QQ_SHORT_MONTHS = [
  "yan",
  "fev",
  "mar",
  "apr",
  "may",
  "iyun",
  "iyul",
  "avg",
  "sen",
  "okt",
  "noy",
  "dek",
] as const

const ruNumberFormatter = new Intl.NumberFormat("ru-RU")

export type PluralForms = readonly [one: string, few: string, many: string]

const ruPluralRules = new Intl.PluralRules("ru-RU")

export const COURSE_FORMS: PluralForms = ["курс", "курса", "курсов"]
export const LESSON_FORMS: PluralForms = ["урок", "урока", "уроков"]
export const SECTION_FORMS: PluralForms = ["раздел", "раздела", "разделов"]
export const ATTEMPT_FORMS: PluralForms = ["попытка", "попытки", "попыток"]

const UZ_FORMS = new Map<PluralForms, string>([
  [COURSE_FORMS, "kurs"],
  [LESSON_FORMS, "dars"],
  [SECTION_FORMS, "bo'lim"],
  [ATTEMPT_FORMS, "urinish"],
])

const QQ_FORMS = new Map<PluralForms, string>([
  [COURSE_FORMS, "kurs"],
  [LESSON_FORMS, "sabaq"],
  [SECTION_FORMS, "bólim"],
  [ATTEMPT_FORMS, "urınıw"],
])

export function plural(
  count: number,
  forms: PluralForms,
  lang: AppLang = getCurrentLang()
): string {
  if (lang === "uz") {
    return UZ_FORMS.get(forms) ?? forms[0]
  }
  if (lang === "qq") {
    return QQ_FORMS.get(forms) ?? forms[0]
  }
  switch (ruPluralRules.select(count)) {
    case "one":
      return forms[0]
    case "few":
      return forms[1]
    default:
      return forms[2]
  }
}

export function pluralize(
  count: number,
  forms: PluralForms,
  lang: AppLang = getCurrentLang()
): string {
  return `${count} ${plural(count, forms, lang)}`
}

export function formatDate(
  iso: string,
  lang: AppLang = getCurrentLang()
): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  if (lang === "uz" || lang === "qq") {
    return uzDateFormatter.format(date)
  }
  return ruDateFormatter.format(date)
}

export function formatShortDate(
  date: Date | string | number | undefined,
  lang: AppLang = getCurrentLang()
): string {
  if (date === undefined) return ""
  const parsed = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(parsed.getTime())) return ""
  if (lang === "qq") {
    const day = parsed.getDate()
    const month = QQ_SHORT_MONTHS[parsed.getMonth()] ?? ""
    const year = parsed.getFullYear()
    return `${day}-${month}, ${year}`
  }
  if (lang === "uz") {
    return uzShortDateFormatter.format(parsed)
  }
  return ruShortDateFormatter.format(parsed)
}

export function formatFileSize(
  bytes?: number,
  lang: AppLang = getCurrentLang()
): string {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return "—"
  }
  const units =
    lang === "ru"
      ? (["Б", "КБ", "МБ"] as const)
      : (["B", "KB", "MB"] as const)
  if (bytes < 1024) return `${bytes} ${units[0]}`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} ${units[1]}`
  const mb = kb / 1024
  return `${mb.toFixed(1)} ${units[2]}`
}

export function formatPhone(phone?: string | null): string {
  if (!phone) return "—"
  const match = phone.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/)
  if (!match) return phone
  return `+998 ${match[1]} ${match[2]}-${match[3]}-${match[4]}`
}

function getCurrencyLabel(lang: AppLang): string {
  if (lang === "uz") return "so'm"
  if (lang === "qq") return "som"
  return "сум"
}

export function formatPrice(
  value: number | string | null | undefined,
  currency?: string,
  lang: AppLang = getCurrentLang()
): string {
  if (value === null || value === undefined || value === "") return "—"
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return String(value)
  const resolvedCurrency = currency ?? getCurrencyLabel(lang)
  const displayCurrency =
    resolvedCurrency === "UZS" ? getCurrencyLabel(lang) : resolvedCurrency
  return displayCurrency
    ? `${ruNumberFormatter.format(numeric)} ${displayCurrency}`
    : ruNumberFormatter.format(numeric)
}

export function formatUzs(
  value: number | null | undefined,
  lang: AppLang = getCurrentLang()
): string {
  if (value === null || value === undefined) return "—"
  if (value === 0) {
    if (lang === "uz") return "Bepul"
    if (lang === "qq") return "Biypul"
    return translate("common.free")
  }
  return `${ruNumberFormatter.format(value)} ${getCurrencyLabel(lang)}`
}

export function getPayablePrice(
  price: number,
  discountPrice: number | null
): number {
  return discountPrice !== null && discountPrice < price ? discountPrice : price
}

export function getDiscountPercent(
  price: number,
  discountPrice: number | null
): number | null {
  if (discountPrice === null || discountPrice >= price || price <= 0) {
    return null
  }
  return Math.round(((price - discountPrice) / price) * 100)
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/

export function extractYoutubeId(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed

  try {
    const parsed = new URL(trimmed)
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase()

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0] ?? ""
      return YOUTUBE_ID_REGEX.test(id) ? id : null
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const watchId = parsed.searchParams.get("v")
      if (watchId && YOUTUBE_ID_REGEX.test(watchId)) return watchId

      const parts = parsed.pathname.split("/").filter(Boolean)
      if (
        parts.length >= 2 &&
        (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live")
      ) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null
      }
    }

    return null
  } catch {
    return null
  }
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const mm = String(minutes).padStart(2, "0")
  const ss = String(seconds).padStart(2, "0")
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`
  }
  return `${mm}:${ss}`
}

export function parseDurationClock(label: string): number | null {
  const match = label.trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/)
  if (!match) return null
  const hours = match[1] ? Number(match[1]) : 0
  const minutes = Number(match[2])
  const seconds = Number(match[3])
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    minutes >= 60 ||
    seconds >= 60
  ) {
    return null
  }
  return hours * 3600 + minutes * 60 + seconds
}

export function buildTelegramSupportUrl(
  rawTelegramUrl: string,
  prefillText?: string
): string {
  const base = rawTelegramUrl.trim() || "https://t.me/aybekkun"
  if (!prefillText?.trim()) return base

  try {
    const url = new URL(base)
    const isInvite =
      url.pathname.startsWith("/+") || url.pathname.startsWith("/joinchat")
    if (isInvite) return base
    url.searchParams.set("text", prefillText.trim())
    return url.toString()
  } catch {
    return base
  }
}

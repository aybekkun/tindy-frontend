import type { AppLang } from "./types"

export const LANG_STORAGE_KEY = "tindy-lang"

export function normalizeLang(value?: string | null): AppLang | null {
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  if (normalized === "ru" || normalized.startsWith("ru-")) return "ru"
  if (normalized === "uz" || normalized.startsWith("uz-")) return "uz"
  if (
    normalized === "qq" ||
    normalized === "kaa" ||
    normalized.startsWith("kaa-")
  ) {
    return "qq"
  }
  return null
}

export function getStoredLang(): AppLang | null {
  if (typeof window === "undefined") return null
  try {
    return normalizeLang(window.localStorage.getItem(LANG_STORAGE_KEY))
  } catch {
    return null
  }
}

export function saveStoredLang(lang: AppLang): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function detectBrowserLang(): AppLang {
  if (typeof navigator === "undefined") return "ru"
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language]

  for (const raw of candidates) {
    if (!raw) continue
    const primary = raw.trim().toLowerCase().split("-")[0]
    if (primary === "uz") return "uz"
    if (primary === "ru") return "ru"
  }

  return "ru"
}

export function getInitialLang(): AppLang {
  return getStoredLang() ?? detectBrowserLang()
}

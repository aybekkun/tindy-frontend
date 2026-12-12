import type { ru } from "./locales/ru"

export type AppLang = "ru" | "uz" | "qq"

export interface LangMeta {
  code: AppLang
  shortLabel: string
  nativeName: string
  htmlLang: string
  ogLocale: string
}

export const LANG_OPTIONS: readonly LangMeta[] = [
  {
    code: "ru",
    shortLabel: "RU",
    nativeName: "Русский",
    htmlLang: "ru",
    ogLocale: "ru_RU",
  },
  {
    code: "uz",
    shortLabel: "UZ",
    nativeName: "O'zbekcha",
    htmlLang: "uz",
    ogLocale: "uz_UZ",
  },
  {
    code: "qq",
    shortLabel: "QQ",
    nativeName: "Qaraqalpaqsha",
    htmlLang: "kaa",
    ogLocale: "kaa_UZ",
  },
] as const

export type TranslationKey = keyof typeof ru
export type TranslationDictionary = Record<TranslationKey, string>
export type TranslationParams = Record<string, string | number>

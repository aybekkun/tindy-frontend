import { ru } from "./locales/ru"
import type { AppLang, TranslationKey, TranslationParams } from "./types"
import { useLangStore } from "@/stores/lang-store"

export function interpolate(
  template: string,
  params?: TranslationParams
): string {
  if (!params) return template
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key)
      ? String(params[key])
      : `{{${key}}}`
  )
}

export function translateWithDict(
  dict: Record<TranslationKey, string>,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const template = dict[key] ?? ru[key] ?? key
  return interpolate(template, params)
}

export function translate(
  key: TranslationKey,
  params?: TranslationParams
): string {
  return translateWithDict(useLangStore.getState().dict, key, params)
}

export function getCurrentLang(): AppLang {
  return useLangStore.getState().lang
}

export function changeLanguage(lang: AppLang): Promise<void> {
  return useLangStore.getState().setLang(lang)
}

export { LANG_OPTIONS } from "./types"
export type {
  AppLang,
  LangMeta,
  TranslationDictionary,
  TranslationKey,
  TranslationParams,
} from "./types"

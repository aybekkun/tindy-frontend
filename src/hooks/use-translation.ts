import { useCallback, useMemo } from "react"

import {
  changeLanguage,
  translateWithDict,
  type AppLang,
  type TranslationKey,
  type TranslationParams,
} from "@/lib/i18n"
import { useLangStore } from "@/stores/lang-store"

export function useTranslation() {
  const currentLang = useLangStore((s) => s.lang)
  const dict = useLangStore((s) => s.dict)
  const isLoadingLang = useLangStore((s) => s.isLoadingLang)

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translateWithDict(dict, key, params),
    [dict]
  )

  const setLanguage = useCallback(
    (lang: AppLang) => changeLanguage(lang),
    []
  )

  return useMemo(
    () => ({
      t,
      currentLang,
      changeLanguage: setLanguage,
      isLoadingLang,
    }),
    [t, currentLang, setLanguage, isLoadingLang]
  )
}

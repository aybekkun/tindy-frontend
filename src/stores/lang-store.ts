import { create } from "zustand"

import { ru } from "@/lib/i18n/locales/ru"
import {
  getInitialLang,
  LANG_STORAGE_KEY,
  normalizeLang,
  saveStoredLang,
} from "@/lib/i18n/storage"
import {
  LANG_OPTIONS,
  type AppLang,
  type TranslationDictionary,
} from "@/lib/i18n/types"

const localeCache = new Map<AppLang, TranslationDictionary>([["ru", ru]])
const inflightLoads = new Map<AppLang, Promise<TranslationDictionary>>()

function syncDocumentLang(lang: AppLang): void {
  if (typeof document === "undefined") return
  const meta = LANG_OPTIONS.find((item) => item.code === lang)
  document.documentElement.lang = meta?.htmlLang ?? lang
}

async function loadLocale(lang: AppLang): Promise<TranslationDictionary> {
  const cached = localeCache.get(lang)
  if (cached) return cached

  const existing = inflightLoads.get(lang)
  if (existing) return existing

  const promise = (async (): Promise<TranslationDictionary> => {
    try {
      if (lang === "uz") {
        const mod = await import("@/lib/i18n/locales/uz")
        localeCache.set("uz", mod.uz)
        return mod.uz
      }
      if (lang === "qq") {
        const mod = await import("@/lib/i18n/locales/qq")
        localeCache.set("qq", mod.qq)
        return mod.qq
      }
      return ru
    } finally {
      inflightLoads.delete(lang)
    }
  })()

  inflightLoads.set(lang, promise)
  return promise
}

interface LangStore {
  lang: AppLang
  dict: TranslationDictionary
  isLoadingLang: boolean
  setLang: (lang: AppLang) => Promise<void>
}

const initialLang = getInitialLang()
syncDocumentLang(initialLang)

let requestSeq = 0

export const useLangStore = create<LangStore>()((set, get) => ({
  lang: initialLang,
  dict: localeCache.get(initialLang) ?? ru,
  isLoadingLang: initialLang !== "ru" && !localeCache.has(initialLang),

  setLang: async (nextLang: AppLang) => {
    const seq = ++requestSeq
    saveStoredLang(nextLang)
    syncDocumentLang(nextLang)

    const cached = localeCache.get(nextLang)
    if (cached) {
      set({ lang: nextLang, dict: cached, isLoadingLang: false })
      return
    }

    // Keep current text visible while tiny locale chunk loads (<10ms local / fast CDN)
    set({ lang: nextLang, isLoadingLang: true })
    try {
      const loaded = await loadLocale(nextLang)
      if (seq === requestSeq && get().lang === nextLang) {
        set({ dict: loaded, isLoadingLang: false })
      }
    } catch {
      if (seq === requestSeq) {
        set({ isLoadingLang: false })
      }
    }
  },
}))

if (typeof window !== "undefined") {
  if (initialLang !== "ru" && !localeCache.has(initialLang)) {
    const initSeq = requestSeq
    void loadLocale(initialLang)
      .then((loaded) => {
        if (initSeq === requestSeq && useLangStore.getState().lang === initialLang) {
          useLangStore.setState({ dict: loaded, isLoadingLang: false })
        }
      })
      .catch(() => {
        if (initSeq === requestSeq) {
          useLangStore.setState({ isLoadingLang: false })
        }
      })
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== LANG_STORAGE_KEY) return
    const nextLang = normalizeLang(event.newValue)
    if (!nextLang || nextLang === useLangStore.getState().lang) return
    const seq = ++requestSeq
    syncDocumentLang(nextLang)
    const cached = localeCache.get(nextLang)
    if (cached) {
      useLangStore.setState({ lang: nextLang, dict: cached, isLoadingLang: false })
      return
    }
    useLangStore.setState({ lang: nextLang, isLoadingLang: true })
    void loadLocale(nextLang)
      .then((loaded) => {
        if (seq === requestSeq && useLangStore.getState().lang === nextLang) {
          useLangStore.setState({ dict: loaded, isLoadingLang: false })
        }
      })
      .catch(() => {
        if (seq === requestSeq) {
          useLangStore.setState({ isLoadingLang: false })
        }
      })
  })
}

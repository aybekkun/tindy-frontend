import * as React from "react"

export type AccessibilityFontScale = "100" | "115" | "130"
export type AccessibilityContrast = "normal" | "high" | "mono"

export interface AccessibilitySettings {
  fontScale: AccessibilityFontScale
  contrast: AccessibilityContrast
  readableFont: boolean
  reduceMotion: boolean
  underlineLinks: boolean
}

const STORAGE_KEY = "tindy-a11y"

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontScale: "100",
  contrast: "normal",
  readableFont: false,
  reduceMotion: false,
  underlineLinks: false,
}

interface AccessibilityContextValue {
  settings: AccessibilitySettings
  updateSettings: (patch: Partial<AccessibilitySettings>) => void
  resetSettings: () => void
  hasCustomSettings: boolean
}

const AccessibilityContext = React.createContext<
  AccessibilityContextValue | undefined
>(undefined)

function parseStoredSettings(raw: string | null): AccessibilitySettings {
  if (!raw) return DEFAULT_SETTINGS
  try {
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>
    return {
      fontScale:
        parsed.fontScale === "115" || parsed.fontScale === "130"
          ? parsed.fontScale
          : "100",
      contrast:
        parsed.contrast === "high" || parsed.contrast === "mono"
          ? parsed.contrast
          : "normal",
      readableFont: Boolean(parsed.readableFont),
      reduceMotion: Boolean(parsed.reduceMotion),
      underlineLinks: Boolean(parsed.underlineLinks),
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function syncRootAttributes(settings: AccessibilitySettings) {
  const root = document.documentElement

  if (settings.fontScale === "100") {
    root.removeAttribute("data-a11y-scale")
  } else {
    root.setAttribute("data-a11y-scale", settings.fontScale)
  }

  if (settings.contrast === "normal") {
    root.removeAttribute("data-a11y-contrast")
  } else {
    root.setAttribute("data-a11y-contrast", settings.contrast)
  }

  if (settings.readableFont) {
    root.setAttribute("data-a11y-readable", "true")
  } else {
    root.removeAttribute("data-a11y-readable")
  }

  if (settings.reduceMotion) {
    root.setAttribute("data-a11y-reduce-motion", "true")
  } else {
    root.removeAttribute("data-a11y-reduce-motion")
  }

  if (settings.underlineLinks) {
    root.setAttribute("data-a11y-links", "true")
  } else {
    root.removeAttribute("data-a11y-links")
  }
}

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, setSettings] = React.useState<AccessibilitySettings>(() => {
    if (typeof window === "undefined") return DEFAULT_SETTINGS
    return parseStoredSettings(localStorage.getItem(STORAGE_KEY))
  })

  React.useEffect(() => {
    syncRootAttributes(settings)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage quota errors
    }
  }, [settings])

  React.useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage || event.key !== STORAGE_KEY) {
        return
      }
      setSettings(parseStoredSettings(event.newValue))
    }
    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  const updateSettings = React.useCallback(
    (patch: Partial<AccessibilitySettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }))
    },
    []
  )

  const resetSettings = React.useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const hasCustomSettings =
    settings.fontScale !== DEFAULT_SETTINGS.fontScale ||
    settings.contrast !== DEFAULT_SETTINGS.contrast ||
    settings.readableFont !== DEFAULT_SETTINGS.readableFont ||
    settings.reduceMotion !== DEFAULT_SETTINGS.reduceMotion ||
    settings.underlineLinks !== DEFAULT_SETTINGS.underlineLinks

  const value = React.useMemo<AccessibilityContextValue>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      hasCustomSettings,
    }),
    [settings, updateSettings, resetSettings, hasCustomSettings]
  )

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  const ctx = React.useContext(AccessibilityContext)
  if (!ctx) {
    throw new Error(
      "useAccessibility must be used within an AccessibilityProvider"
    )
  }
  return ctx
}

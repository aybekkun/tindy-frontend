export interface QrColorPreset {
  id: "classic" | "brand" | "inverted"
  fgColor: string
  bgColor: string
}

export const QR_COLOR_PRESETS: QrColorPreset[] = [
  {
    id: "classic",
    fgColor: "#111827",
    bgColor: "#ffffff",
  },
  {
    id: "brand",
    fgColor: "#1d4ed8",
    bgColor: "#f8fafc",
  },
  {
    id: "inverted",
    fgColor: "#f8fafc",
    bgColor: "#16243d",
  },
]

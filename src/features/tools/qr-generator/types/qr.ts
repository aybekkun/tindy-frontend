export type QrPayloadTab = "url" | "text" | "wifi" | "contact" | "vcard"

export type QrDotStyle = "square" | "rounded"
export type QrErrorCorrection = "L" | "M" | "Q" | "H"
export type QrExportSize = 512 | 1024 | 2048

export type WifiEncryption = "WPA" | "WEP" | "nopass"
export type ContactChannel = "telegram" | "phone" | "whatsapp"

export interface QrPayloadState {
  tab: QrPayloadTab
  url: string
  text: string
  wifi: {
    ssid: string
    password: string
    encryption: WifiEncryption
    hidden: boolean
  }
  contact: {
    channel: ContactChannel
    value: string
  }
  vcard: {
    fullName: string
    organization: string
    title: string
    phone: string
    email: string
    website: string
  }
}

export interface QrStyleConfig {
  fgColor: string
  bgColor: string
  dotStyle: QrDotStyle
  ecLevel: QrErrorCorrection
  margin: number
  exportSize: QrExportSize
  logoDataUrl: string | null
  logoName: string | null
  logoSizeRatio: number
}

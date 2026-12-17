import type { QrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import type { QrPayloadState } from "@/features/tools/qr-generator/types/qr"

export interface BuiltQrPayload {
  value: string
  isValid: boolean
  hint: string
}

function escapeWifiField(raw: string): string {
  return raw.replace(/([\\;,:"])/g, "\\$1")
}

function escapeVCardField(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

export function buildQrPayload(
  state: QrPayloadState,
  hints: QrGeneratorCopy["payloadHints"]
): BuiltQrPayload {
  switch (state.tab) {
    case "url": {
      const trimmed = state.url.trim()
      if (!trimmed) {
        return {
          value: "",
          isValid: false,
          hint: hints.urlEmpty,
        }
      }
      const normalized = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
      return {
        value: normalized,
        isValid: true,
        hint: hints.urlValid,
      }
    }

    case "text": {
      const trimmed = state.text.trim()
      if (!trimmed) {
        return {
          value: "",
          isValid: false,
          hint: hints.textEmpty,
        }
      }
      return {
        value: trimmed,
        isValid: true,
        hint: hints.textLength(trimmed.length),
      }
    }

    case "wifi": {
      const ssid = state.wifi.ssid.trim()
      if (!ssid) {
        return {
          value: "",
          isValid: false,
          hint: hints.wifiEmpty,
        }
      }
      const enc = state.wifi.encryption
      const pass =
        enc === "nopass" ? "" : escapeWifiField(state.wifi.password)
      const hidden = state.wifi.hidden ? "H:true;" : ""
      const payload = `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${pass};${hidden};`
      return {
        value: payload,
        isValid: true,
        hint: hints.wifiValid,
      }
    }

    case "contact": {
      const raw = state.contact.value.trim()
      if (!raw) {
        return {
          value: "",
          isValid: false,
          hint: hints.contactEmpty,
        }
      }
      if (state.contact.channel === "telegram") {
        const handle = raw
          .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, "")
          .replace(/^@/, "")
        return {
          value: `https://t.me/${handle}`,
          isValid: Boolean(handle),
          hint: hints.contactTelegram(handle),
        }
      }
      if (state.contact.channel === "whatsapp") {
        const digits = raw.replace(/[^\d]/g, "")
        if (!digits) {
          return {
            value: "",
            isValid: false,
            hint: hints.contactWhatsappEmpty,
          }
        }
        return {
          value: `https://wa.me/${digits}`,
          isValid: true,
          hint: hints.contactWhatsapp(digits),
        }
      }
      const phone = raw.replace(/[^\d+]/g, "")
      if (!phone) {
        return {
          value: "",
          isValid: false,
          hint: hints.contactPhoneEmpty,
        }
      }
      return {
        value: `tel:${phone}`,
        isValid: true,
        hint: hints.contactPhone(phone),
      }
    }

    case "vcard": {
      const name = state.vcard.fullName.trim()
      const phone = state.vcard.phone.trim()
      const email = state.vcard.email.trim()
      if (!name && !phone && !email) {
        return {
          value: "",
          isValid: false,
          hint: hints.vcardEmpty,
        }
      }
      const lines = ["BEGIN:VCARD", "VERSION:3.0"]
      if (name) {
        lines.push(`FN:${escapeVCardField(name)}`)
        lines.push(`N:${escapeVCardField(name)};;;;`)
      }
      if (state.vcard.organization.trim()) {
        lines.push(`ORG:${escapeVCardField(state.vcard.organization.trim())}`)
      }
      if (state.vcard.title.trim()) {
        lines.push(`TITLE:${escapeVCardField(state.vcard.title.trim())}`)
      }
      if (phone) {
        lines.push(`TEL;TYPE=CELL:${escapeVCardField(phone)}`)
      }
      if (email) {
        lines.push(`EMAIL:${escapeVCardField(email)}`)
      }
      if (state.vcard.website.trim()) {
        const site = state.vcard.website.trim()
        const normalizedSite = /^https?:\/\//i.test(site)
          ? site
          : `https://${site}`
        lines.push(`URL:${escapeVCardField(normalizedSite)}`)
      }
      lines.push("END:VCARD")
      return {
        value: lines.join("\n"),
        isValid: true,
        hint: hints.vcardValid,
      }
    }
  }
}

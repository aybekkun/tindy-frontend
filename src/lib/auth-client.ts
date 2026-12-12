import { createAuthClient } from "better-auth/react"
import type { BetterAuthClientPlugin } from "better-auth/client"
import { phoneNumberClient } from "better-auth/client/plugins"

import { env } from "@/config/env"
import { translate, type TranslationKey } from "@/lib/i18n"

export interface RequestTelegramOtpResult {
  status: "OTP_SENT" | "TELEGRAM_LINK_REQUIRED"
  deepLink: string | null
  botUsername: string
  expiresInSeconds: number
}

export interface TelegramOtpVerifyResult {
  token: string | null
  user: {
    id: string
    email: string | null
    name: string | null
    phoneNumber?: string | null
    role?: string
  }
}

const telegramOtpClient = () =>
  ({
    id: "telegram-otp",
    atomListeners: [
      {
        matcher: (path: string) => path === "/telegram-otp/verify",
        signal: "$sessionSignal",
      },
    ],
    getActions: ($fetch, $store) => ({
      telegramOtp: {
        request: (body: { phone: string }) =>
          $fetch<RequestTelegramOtpResult>("/telegram-otp/request", {
            method: "POST",
            body,
          }),
        verify: async (body: { phone: string; code: string }) => {
          const result = await $fetch<TelegramOtpVerifyResult>(
            "/telegram-otp/verify",
            {
              method: "POST",
              body,
            }
          )
          if (!result.error) {
            $store.notify("$sessionSignal")
          }
          return result
        },
      },
    }),
  }) satisfies BetterAuthClientPlugin

const resolvedBaseURL =
  env.API_URL ||
  (typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:5173")

export const authClient = createAuthClient({
  baseURL: resolvedBaseURL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [phoneNumberClient(), telegramOtpClient()],
})

export const { useSession, signIn, signOut, getSession } = authClient

const BETTER_AUTH_ERROR_KEY_MAP: Record<string, TranslationKey> = {
  INVALID_PHONE_NUMBER: "err.INVALID_PHONE_NUMBER",
  INVALID_PHONE_NUMBER_OR_PASSWORD: "err.INVALID_CREDENTIALS",
  INVALID_CREDENTIALS: "err.INVALID_CREDENTIALS",
  INVALID_PASSWORD: "err.INVALID_CREDENTIALS",
  USER_NOT_FOUND: "err.USER_NOT_FOUND",
  USER_BANNED: "oauth.account_blocked",
  TOO_MANY_REQUESTS: "err.RATE_LIMIT_EXCEEDED",
  RATE_LIMIT_EXCEEDED: "err.RATE_LIMIT_EXCEEDED",
  FORBIDDEN: "err.STATUS_403",
  UNAUTHORIZED: "err.AUTHENTICATION_REQUIRED",
}

export function translateBetterAuthError(
  error?: { code?: string; message?: string } | null
): string {
  if (!error) {
    return translate("oauth.generic")
  }

  if (error.code && BETTER_AUTH_ERROR_KEY_MAP[error.code]) {
    return translate(BETTER_AUTH_ERROR_KEY_MAP[error.code])
  }

  // Preserve backend localized Russian messages when Russian is active
  if (error.message && /[А-Яа-яЁё]/.test(error.message)) {
    return error.message
  }

  if (
    error.code === "BANNED" ||
    error.message?.toLowerCase().includes("banned")
  ) {
    return translate("oauth.account_blocked")
  }

  return error.message || translate("err.CHECK_DATA")
}

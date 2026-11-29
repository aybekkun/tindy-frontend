import { createAuthClient } from "better-auth/react"
import type { BetterAuthClientPlugin } from "better-auth/client"
import { phoneNumberClient } from "better-auth/client/plugins"

import { env } from "@/config/env"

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

const BETTER_AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_PHONE_NUMBER: "Номер телефона должен быть в формате +998XXXXXXXXX",
  INVALID_PHONE_NUMBER_OR_PASSWORD: "Неверный номер телефона или пароль",
  INVALID_CREDENTIALS: "Неверный номер телефона или пароль",
  INVALID_PASSWORD: "Неверный номер телефона или пароль",
  USER_NOT_FOUND: "Пользователь с таким номером телефона не найден",
  USER_BANNED: "Ваш аккаунт заблокирован. Обратитесь в поддержку.",
  TOO_MANY_REQUESTS: "Слишком много запросов. Попробуйте позже.",
  RATE_LIMIT_EXCEEDED: "Слишком много запросов. Попробуйте позже.",
  FORBIDDEN: "Доступ запрещён",
  UNAUTHORIZED: "Требуется авторизация",
}

export function translateBetterAuthError(
  error?: { code?: string; message?: string } | null
): string {
  if (!error) {
    return "Произошла ошибка авторизации. Попробуйте ещё раз."
  }

  if (error.code && BETTER_AUTH_ERROR_MESSAGES[error.code]) {
    return BETTER_AUTH_ERROR_MESSAGES[error.code]
  }

  // Backend custom APIErrors already return localized Russian messages
  if (error.message && /[А-Яа-яЁё]/.test(error.message)) {
    return error.message
  }

  if (error.code === "BANNED" || error.message?.toLowerCase().includes("banned")) {
    return "Ваш аккаунт заблокирован. Обратитесь в поддержку."
  }

  return (
    error.message || "Не удалось выполнить вход. Проверьте данные и попробуйте снова."
  )
}

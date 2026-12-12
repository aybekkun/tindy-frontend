import axios, { type AxiosRequestConfig } from "axios"
import { toast } from "sonner"

import { env } from "@/config/env"
import type { ApiErrorResponse } from "@/lib/api/generated/types.gen"
import { translate, type TranslationKey } from "@/lib/i18n"
import { useAuthStore } from "@/stores/auth-store"

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown
  readonly requestId?: string

  constructor(
    message: string,
    status = 500,
    code = "UNKNOWN_ERROR",
    details?: unknown,
    requestId?: string
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }
}

const BACKEND_ERROR_KEY_MAP: Record<string, TranslationKey> = {
  INVALID_CREDENTIALS: "err.INVALID_CREDENTIALS",
  PHONE_ALREADY_EXISTS: "err.PHONE_ALREADY_EXISTS",
  ACCOUNT_BLOCKED: "err.ACCOUNT_BLOCKED",
  INVALID_OTP: "err.INVALID_OTP",
  OTP_EXPIRED: "err.OTP_EXPIRED",
  OTP_MAX_ATTEMPTS: "err.OTP_MAX_ATTEMPTS",
  TOKEN_EXPIRED: "err.TOKEN_EXPIRED",
  AUTHENTICATION_REQUIRED: "err.AUTHENTICATION_REQUIRED",
  UNAUTHORIZED: "err.AUTHENTICATION_REQUIRED",
  FORBIDDEN: "err.FORBIDDEN",
  COURSE_ACCESS_REQUIRED: "err.COURSE_ACCESS_REQUIRED",
  COURSE_NOT_COMPLETED: "err.COURSE_NOT_COMPLETED",
  FULL_NAME_REQUIRED: "err.FULL_NAME_REQUIRED",
  QUIZ_MUST_BE_PASSED: "err.QUIZ_MUST_BE_PASSED",
  MAX_ATTEMPTS_REACHED: "err.MAX_ATTEMPTS_REACHED",
  RETAKE_NOT_ALLOWED: "err.RETAKE_NOT_ALLOWED",
  CERTIFICATE_NOT_FOUND: "err.CERTIFICATE_NOT_FOUND",
  COURSE_NOT_FOUND: "err.COURSE_NOT_FOUND",
  LESSON_NOT_FOUND: "err.LESSON_NOT_FOUND",
  RATE_LIMIT_EXCEEDED: "err.RATE_LIMIT_EXCEEDED",
  VALIDATION_ERROR: "err.VALIDATION_ERROR",
  NOT_FOUND: "err.NOT_FOUND",
  FILE_TOO_LARGE: "err.FILE_TOO_LARGE",
  INVALID_FILE_TYPE: "err.INVALID_FILE_TYPE",
  EMPTY_FILE: "err.EMPTY_FILE",
  SERVICE_UNAVAILABLE: "err.SERVICE_UNAVAILABLE",
}

const STATUS_FALLBACK_KEY_MAP: Record<number, TranslationKey> = {
  400: "err.STATUS_400",
  401: "err.STATUS_401",
  403: "err.STATUS_403",
  404: "err.STATUS_404",
  409: "err.STATUS_409",
  413: "err.STATUS_413",
  429: "err.STATUS_429",
  500: "err.STATUS_500",
  503: "err.STATUS_503",
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return new ApiError(translate("err.TIMEOUT"), 408, "TIMEOUT")
    }

    if (!error.response) {
      return new ApiError(
        translate("err.NETWORK_ERROR"),
        0,
        "NETWORK_ERROR"
      )
    }

    const status = error.response.status
    const payload = error.response.data as Partial<ApiErrorResponse> | undefined

    if (payload && payload.success === false && payload.error) {
      const code = payload.error.code || "API_ERROR"
      const details = payload.error.details as { banReason?: string } | undefined

      const errorKey = BACKEND_ERROR_KEY_MAP[code]
      const statusKey = STATUS_FALLBACK_KEY_MAP[status]

      let translatedMessage = errorKey
        ? translate(errorKey)
        : payload.error.message ||
          (statusKey ? translate(statusKey) : translate("err.SERVER_ERROR"))

      if (code === "ACCOUNT_BLOCKED" && details?.banReason) {
        translatedMessage = translate("err.ACCOUNT_BLOCKED_REASON", {
          reason: details.banReason,
        })
      }

      return new ApiError(
        translatedMessage,
        status,
        code,
        payload.error.details,
        payload.requestId
      )
    }

    const statusKey = STATUS_FALLBACK_KEY_MAP[status]
    return new ApiError(
      statusKey
        ? translate(statusKey)
        : error.message || translate("err.REQUEST_ERROR"),
      status,
      "HTTP_ERROR"
    )
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 500, "UNEXPECTED_ERROR")
  }

  return new ApiError(translate("err.UNKNOWN_ERROR"), 500, "UNKNOWN_ERROR")
}

let unauthorizedHandler: (() => void) | null = null

export function registerUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

export const rawApi = axios.create({
  baseURL: env.API_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
})

export const api = axios.create({
  baseURL: env.API_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
})

const AUTH_BYPASS_PATHS = ["/api/v1/auth/me", "/api/auth/"]

function isAuthBypassRequest(url?: string): boolean {
  if (!url) return false
  return AUTH_BYPASS_PATHS.some((path) => url.includes(path))
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(normalizeApiError(error))
    }

    const url = error.config?.url
    if (error.response?.status === 401 && !isAuthBypassRequest(url)) {
      const wasAuthenticated =
        useAuthStore.getState().status === "authenticated"
      useAuthStore.getState().clearAuth()
      if (wasAuthenticated) {
        toast.error(translate("err.SESSION_EXPIRED"))
      }
      unauthorizedHandler?.()
    }

    return Promise.reject(normalizeApiError(error))
  }
)

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await api.post<{ data: T }>(url, data, config)
  return response.data.data
}

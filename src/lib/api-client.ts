import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios"
import { toast } from "sonner"

import { env } from "@/config/env"
import type {
  ApiErrorResponse,
  GetCsrfTokenResponse,
  RefreshTokenResponse,
} from "@/lib/api/generated/types.gen"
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

const BACKEND_ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Неверный номер телефона или пароль",
  PHONE_ALREADY_EXISTS: "Пользователь с таким номером телефона уже существует",
  ACCOUNT_BLOCKED: "Учётная запись заблокирована",
  INVALID_OTP: "Неверный 6-значный код из Telegram",
  OTP_EXPIRED: "Срок действия кода истёк. Запросите новый код",
  OTP_MAX_ATTEMPTS: "Превышено количество попыток. Запросите новый код",
  TOKEN_EXPIRED: "Срок действия сессии истёк",
  TOKEN_REUSE_DETECTED:
    "Обнаружено повторное использование токена. Все сессии отозваны",
  INVALID_REFRESH_TOKEN: "Недействительный токен обновления",
  EXPIRED_REFRESH_TOKEN: "Срок действия сессии истёк",
  REFRESH_TOKEN_REQUIRED: "Требуется повторная авторизация",
  AUTHENTICATION_REQUIRED: "Требуется авторизация",
  UNAUTHORIZED: "Требуется авторизация",
  FORBIDDEN: "Недостаточно прав для выполнения действия",
  COURSE_ACCESS_REQUIRED: "Доступ к курсу закрыт. Свяжитесь с нами для открытия доступа",
  COURSE_NOT_COMPLETED: "Для получения сертификата нужно пройти 100% уроков курса",
  FULL_NAME_REQUIRED: "Укажите полное имя для выпуска сертификата",
  QUIZ_MUST_BE_PASSED: "Этот урок является тестом — пройдите тест, чтобы завершить его",
  MAX_ATTEMPTS_REACHED: "Попытки прохождения теста исчерпаны",
  RETAKE_NOT_ALLOWED: "Повторная пересдача этого теста отключена",
  CERTIFICATE_NOT_FOUND: "Сертификат с таким кодом не найден",
  COURSE_NOT_FOUND: "Курс не найден",
  LESSON_NOT_FOUND: "Урок не найден",
  INVALID_CSRF_TOKEN: "Недействительный CSRF-токен",
  RATE_LIMIT_EXCEEDED: "Слишком много запросов. Попробуйте позже",
  VALIDATION_ERROR: "Проверьте корректность введённых данных",
  NOT_FOUND: "Запрошенный ресурс не найден",
  FILE_TOO_LARGE: "Размер файла превышает допустимый лимит",
  INVALID_FILE_TYPE: "Недопустимый формат файла",
  EMPTY_FILE: "Загруженный файл пуст",
  SERVICE_UNAVAILABLE: "Сервис временно недоступен",
}

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: "Некорректный запрос",
  401: "Требуется авторизация",
  403: "Доступ запрещён",
  404: "Ресурс не найден",
  409: "Конфликт данных",
  413: "Слишком большой размер загружаемых данных",
  429: "Слишком много запросов. Повторите позже",
  500: "Внутренняя ошибка сервера",
  503: "Сервер временно недоступен",
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return new ApiError(
        "Превышено время ожидания ответа от сервера",
        408,
        "TIMEOUT"
      )
    }

    if (!error.response) {
      return new ApiError(
        "Нет соединения с сервером. Проверьте сеть или запуск бэкенда",
        0,
        "NETWORK_ERROR"
      )
    }

    const status = error.response.status
    const payload = error.response.data as Partial<ApiErrorResponse> | undefined

    if (payload && payload.success === false && payload.error) {
      const code = payload.error.code || "API_ERROR"
      const details = payload.error.details as { banReason?: string } | undefined

      let translatedMessage =
        BACKEND_ERROR_MESSAGES[code] ??
        payload.error.message ??
        STATUS_FALLBACK_MESSAGES[status] ??
        "Произошла ошибка при обращении к серверу"

      if (code === "ACCOUNT_BLOCKED" && details?.banReason) {
        translatedMessage = `Учётная запись заблокирована: ${details.banReason}`
      }

      return new ApiError(
        translatedMessage,
        status,
        code,
        payload.error.details,
        payload.requestId
      )
    }

    return new ApiError(
      STATUS_FALLBACK_MESSAGES[status] ??
        error.message ??
        "Ошибка при выполнении запроса",
      status,
      "HTTP_ERROR"
    )
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 500, "UNEXPECTED_ERROR")
  }

  return new ApiError("Неизвестная ошибка", 500, "UNKNOWN_ERROR")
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

let csrfPromise: Promise<string> | null = null
let refreshPromise: Promise<string | null> | null = null

export async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh) {
    const existing = useAuthStore.getState().csrfToken
    if (existing) {
      return existing
    }
  }

  if (csrfPromise) {
    return csrfPromise
  }

  csrfPromise = rawApi
    .get<GetCsrfTokenResponse>("/api/v1/auth/csrf")
    .then((response) => {
      const token = response.data.data.csrfToken
      useAuthStore.getState().setCsrfToken(token)
      return token
    })
    .finally(() => {
      csrfPromise = null
    })

  return csrfPromise
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = (async () => {
    try {
      let csrfToken = await ensureCsrfToken()

      try {
        const response = await rawApi.post<RefreshTokenResponse>(
          "/api/v1/auth/refresh",
          {},
          {
            headers: {
              "x-csrf-token": csrfToken,
            },
          }
        )

        const { accessToken, csrfToken: nextCsrfToken } = response.data.data
        useAuthStore.getState().setTokens({
          accessToken,
          csrfToken: nextCsrfToken,
        })
        return accessToken
      } catch (err) {
        if (
          axios.isAxiosError<ApiErrorResponse>(err) &&
          err.response?.status === 403 &&
          err.response.data?.error?.code === "INVALID_CSRF_TOKEN"
        ) {
          csrfToken = await ensureCsrfToken(true)
          const retryResponse = await rawApi.post<RefreshTokenResponse>(
            "/api/v1/auth/refresh",
            {},
            {
              headers: {
                "x-csrf-token": csrfToken,
              },
            }
          )

          const { accessToken, csrfToken: nextCsrfToken } =
            retryResponse.data.data
          useAuthStore.getState().setTokens({
            accessToken,
            csrfToken: nextCsrfToken,
          })
          return accessToken
        }

        throw err
      }
    } catch {
      useAuthStore.getState().clearAuth()
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

const AUTH_BYPASS_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/otp/request",
  "/api/v1/auth/otp/verify",
  "/api/v1/auth/refresh",
  "/api/v1/auth/logout",
]

function isAuthBypassRequest(url?: string): boolean {
  if (!url) return false
  return AUTH_BYPASS_PATHS.some((path) => url.includes(path))
}

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

api.interceptors.request.use((config) => {
  const { accessToken, csrfToken } = useAuthStore.getState()

  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`)
  }

  const method = (config.method ?? "get").toUpperCase()
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && csrfToken) {
    config.headers.set("x-csrf-token", csrfToken)
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(normalizeApiError(error))
    }

    const config = error.config as RetryableRequestConfig | undefined

    if (
      error.response?.status === 401 &&
      config &&
      !config._retry &&
      !isAuthBypassRequest(config.url)
    ) {
      config._retry = true
      const newAccessToken = await refreshAccessToken()

      if (newAccessToken) {
        config.headers.set("Authorization", `Bearer ${newAccessToken}`)
        return api(config)
      }

      toast.error("Сессия истекла. Пожалуйста, войдите снова.")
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

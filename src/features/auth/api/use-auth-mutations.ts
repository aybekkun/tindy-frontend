import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ensureCsrfToken, normalizeApiError } from "@/lib/api-client"
import {
  getMeQueryKey,
  loginMutation,
  logoutAllMutation,
  logoutMutation,
  registerMutation,
  requestTelegramOtpMutation,
  verifyTelegramOtpMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { useAuthStore } from "@/stores/auth-store"

type AuthCallbackOptions = {
  onSuccess?: () => void
  onError?: () => void
}

export function useLogin({ onSuccess }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()
  const base = loginMutation()

  return useMutation({
    ...base,
    onSuccess: (response) => {
      useAuthStore.getState().setSession({
        user: response.data.user,
        accessToken: response.data.accessToken,
        csrfToken: response.data.csrfToken,
      })
      queryClient.setQueryData(getMeQueryKey(), {
        success: true,
        data: response.data.user,
        requestId: response.requestId,
      })
      toast.success("Вы успешно вошли в систему")
      onSuccess?.()
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })
}

export function useRegister({ onSuccess }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()
  const base = registerMutation()

  return useMutation({
    ...base,
    onSuccess: (response) => {
      useAuthStore.getState().setSession({
        user: response.data.user,
        accessToken: response.data.accessToken,
        csrfToken: response.data.csrfToken,
      })
      queryClient.setQueryData(getMeQueryKey(), {
        success: true,
        data: response.data.user,
        requestId: response.requestId,
      })
      toast.success("Аккаунт успешно создан")
      onSuccess?.()
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })
}

export function useRequestTelegramOtp() {
  const base = requestTelegramOtpMutation()
  return useMutation({
    ...base,
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })
}

export function useVerifyTelegramOtp({ onSuccess }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()
  const base = verifyTelegramOtpMutation()

  return useMutation({
    ...base,
    onSuccess: (response) => {
      useAuthStore.getState().setSession({
        user: response.data.user,
        accessToken: response.data.accessToken,
        csrfToken: response.data.csrfToken,
      })
      queryClient.setQueryData(getMeQueryKey(), {
        success: true,
        data: response.data.user,
        requestId: response.requestId,
      })
      toast.success("Добро пожаловать в Tindy!")
      onSuccess?.()
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })
}

export function useLogout({ onSuccess, onError }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()
  const base = logoutMutation()

  return useMutation({
    mutationFn: async () => {
      try {
        await ensureCsrfToken()
        return await base.mutationFn!({ body: {} }, {} as never)
      } finally {
        useAuthStore.getState().clearAuth()
      }
    },
    onSuccess: () => {
      queryClient.clear()
      toast.success("Вы вышли из системы")
      onSuccess?.()
    },
    onError: () => {
      queryClient.clear()
      onError?.()
    },
  })
}

export function useLogoutAll({ onSuccess, onError }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()
  const base = logoutAllMutation()

  return useMutation({
    mutationFn: async () => {
      try {
        return await base.mutationFn!({}, {} as never)
      } finally {
        useAuthStore.getState().clearAuth()
      }
    },
    onSuccess: () => {
      queryClient.clear()
      toast.success("Все активные сессии завершены")
      onSuccess?.()
    },
    onError: () => {
      queryClient.clear()
      onError?.()
    },
  })
}

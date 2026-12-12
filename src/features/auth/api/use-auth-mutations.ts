import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  invalidatePersonalizedContent,
  syncAuthenticatedUser,
} from "@/lib/auth-bootstrap"
import {
  authClient,
  translateBetterAuthError,
  type RequestTelegramOtpResult,
} from "@/lib/auth-client"
import { translate } from "@/lib/i18n"
import { useAuthStore } from "@/stores/auth-store"

type AuthCallbackOptions = {
  onSuccess?: () => void
  onError?: () => void
}

export function useLogin({ onSuccess }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { phone: string; password: string }) => {
      const res = await authClient.signIn.phoneNumber({
        phoneNumber: input.phone,
        password: input.password,
      })

      if (res.error) {
        throw new Error(translateBetterAuthError(res.error))
      }

      const user = await syncAuthenticatedUser(queryClient)
      if (!user) {
        throw new Error(translate("auth.profileLoadError"))
      }

      return user
    },
    onSuccess: () => {
      invalidatePersonalizedContent(queryClient)
      toast.success(translate("auth.loginSuccess"))
      onSuccess?.()
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : translate("auth.loginFailed")
      )
    },
  })
}

export function useSocialLogin() {
  return useMutation({
    mutationFn: async (input: {
      provider: "google" | "github"
      redirect?: string
    }) => {
      const origin = window.location.origin
      const callbackPath = input.redirect || "/account"
      const res = await authClient.signIn.social({
        provider: input.provider,
        callbackURL: `${origin}${callbackPath}`,
        errorCallbackURL: `${origin}/login`,
      })

      if (res.error) {
        throw new Error(translateBetterAuthError(res.error))
      }

      return res.data
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : translate("auth.socialFailed")
      )
    },
  })
}

export function useRequestTelegramOtp() {
  return useMutation({
    mutationFn: async (input: {
      phone: string
    }): Promise<RequestTelegramOtpResult> => {
      const res = await authClient.telegramOtp.request({
        phone: input.phone,
      })

      if (res.error || !res.data) {
        throw new Error(translateBetterAuthError(res.error))
      }

      return res.data
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : translate("auth.otpRequestFailed")
      )
    },
  })
}

export function useVerifyTelegramOtp({ onSuccess }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { phone: string; code: string }) => {
      const res = await authClient.telegramOtp.verify({
        phone: input.phone,
        code: input.code,
      })

      if (res.error) {
        throw new Error(translateBetterAuthError(res.error))
      }

      const user = await syncAuthenticatedUser(queryClient)
      if (!user) {
        throw new Error(translate("auth.profileLoadError"))
      }

      return user
    },
    onSuccess: () => {
      invalidatePersonalizedContent(queryClient)
      toast.success(translate("auth.welcomeToast"))
      onSuccess?.()
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : translate("auth.otpVerifyFailed")
      )
    },
  })
}

export function useLogout({ onSuccess, onError }: AuthCallbackOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      try {
        await authClient.signOut()
      } finally {
        useAuthStore.getState().clearAuth()
      }
    },
    onSuccess: () => {
      queryClient.clear()
      toast.success(translate("auth.logoutSuccess"))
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

  return useMutation({
    mutationFn: async () => {
      try {
        await authClient.revokeSessions()
        await authClient.signOut()
      } finally {
        useAuthStore.getState().clearAuth()
      }
    },
    onSuccess: () => {
      queryClient.clear()
      toast.success(translate("auth.logoutAllSuccess"))
      onSuccess?.()
    },
    onError: () => {
      queryClient.clear()
      onError?.()
    },
  })
}

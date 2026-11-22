import type { QueryClient } from "@tanstack/react-query"

import { refreshAccessToken } from "@/lib/api-client"
import { getMeQueryKey } from "@/lib/api/generated/@tanstack/react-query.gen"
import { getMe } from "@/lib/api/generated/sdk.gen"
import { useAuthStore } from "@/stores/auth-store"
import type { User } from "@/types/api"

export function getSafeRedirectPath(redirect?: string): string {
  if (!redirect) return "/"
  if (redirect.startsWith("/") && !redirect.startsWith("//")) {
    return redirect
  }
  return "/"
}

let bootstrapPromise: Promise<User | null> | null = null

export function ensureAuthenticated(
  queryClient: QueryClient
): Promise<User | null> {
  const state = useAuthStore.getState()

  if (state.status === "authenticated" && state.user) {
    return Promise.resolve(state.user)
  }

  if (state.status === "unauthenticated") {
    return Promise.resolve(null)
  }

  if (bootstrapPromise) {
    return bootstrapPromise
  }

  useAuthStore.getState().setStatus("authenticating")

  bootstrapPromise = (async () => {
    try {
      const accessToken = await refreshAccessToken()
      if (!accessToken) {
        useAuthStore.getState().clearAuth()
        return null
      }

      const { data: meEnvelope } = await getMe({ throwOnError: true })
      const user = meEnvelope.data
      useAuthStore.getState().setUser(user)
      useAuthStore.getState().setStatus("authenticated")
      queryClient.setQueryData(getMeQueryKey(), meEnvelope)
      return user
    } catch {
      useAuthStore.getState().clearAuth()
      return null
    } finally {
      bootstrapPromise = null
    }
  })()

  return bootstrapPromise
}

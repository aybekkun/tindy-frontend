import type { QueryClient } from "@tanstack/react-query"

import { getMeQueryKey } from "@/lib/api/generated/@tanstack/react-query.gen"
import { getMe } from "@/lib/api/generated/sdk.gen"
import { authClient } from "@/lib/auth-client"
import { useAuthStore } from "@/stores/auth-store"
import type { User } from "@/types/api"

export function getSafeRedirectPath(redirect?: string): string {
  if (!redirect) return "/"
  if (redirect.startsWith("/") && !redirect.startsWith("//")) {
    return redirect
  }
  return "/"
}

export function invalidatePersonalizedContent(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({
    predicate: (q) => {
      const id = (q.queryKey[0] as { _id?: string } | undefined)?._id
      return (
        id === "getLandingPage" ||
        id === "listCourses" ||
        id === "getCourseBySlug" ||
        id === "getLessonById"
      )
    },
  })
}

let lastSyncedUserId: string | null | undefined = undefined
let syncPromise: Promise<User | null> | null = null
let bootstrapPromise: Promise<User | null> | null = null

export function markUnauthenticated(queryClient: QueryClient): void {
  const hadAuthenticatedUser =
    lastSyncedUserId !== undefined && lastSyncedUserId !== null
  lastSyncedUserId = null
  useAuthStore.getState().clearAuth()
  if (hadAuthenticatedUser) {
    invalidatePersonalizedContent(queryClient)
  }
}

export function syncAuthenticatedUser(
  queryClient: QueryClient,
  options?: { forceInvalidate?: boolean }
): Promise<User | null> {
  if (syncPromise) {
    return syncPromise
  }

  syncPromise = (async () => {
    try {
      const { data: meEnvelope } = await getMe({ throwOnError: true })
      const user = meEnvelope.data
      const userChanged =
        lastSyncedUserId !== undefined && lastSyncedUserId !== user.id
      lastSyncedUserId = user.id
      useAuthStore.getState().setSession(user)
      queryClient.setQueryData(getMeQueryKey(), meEnvelope)
      if (options?.forceInvalidate || userChanged) {
        invalidatePersonalizedContent(queryClient)
      }
      return user
    } catch {
      markUnauthenticated(queryClient)
      return null
    } finally {
      syncPromise = null
    }
  })()

  return syncPromise
}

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
      const sessionRes = await authClient.getSession()
      if (!sessionRes.data?.session) {
        markUnauthenticated(queryClient)
        return null
      }

      return await syncAuthenticatedUser(queryClient)
    } catch {
      markUnauthenticated(queryClient)
      return null
    } finally {
      bootstrapPromise = null
    }
  })()

  return bootstrapPromise
}

import { create } from "zustand"

import type { User } from "@/types/api"

export type AuthStatus =
  "idle" | "authenticating" | "authenticated" | "unauthenticated"

type AuthState = {
  user: User | null
  accessToken: string | null
  csrfToken: string | null
  status: AuthStatus
  setSession: (payload: {
    user: User
    accessToken: string
    csrfToken: string
  }) => void
  setTokens: (payload: { accessToken: string; csrfToken: string }) => void
  setCsrfToken: (csrfToken: string | null) => void
  setUser: (user: User | null) => void
  setStatus: (status: AuthStatus) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  csrfToken: null,
  status: "idle",
  setSession: ({ user, accessToken, csrfToken }) =>
    set({
      user,
      accessToken,
      csrfToken,
      status: "authenticated",
    }),
  setTokens: ({ accessToken, csrfToken }) =>
    set((state) => ({
      ...state,
      accessToken,
      csrfToken,
    })),
  setCsrfToken: (csrfToken) => set({ csrfToken }),
  setUser: (user) => set({ user }),
  setStatus: (status) => set({ status }),
  clearAuth: () =>
    set({
      user: null,
      accessToken: null,
      csrfToken: null,
      status: "unauthenticated",
    }),
}))

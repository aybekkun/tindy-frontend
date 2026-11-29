import { create } from "zustand"

import type { User } from "@/types/api"

export type AuthStatus =
  | "idle"
  | "authenticating"
  | "authenticated"
  | "unauthenticated"

type AuthState = {
  user: User | null
  status: AuthStatus
  setSession: (user: User) => void
  setUser: (user: User | null) => void
  setStatus: (status: AuthStatus) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  setSession: (user) =>
    set({
      user,
      status: "authenticated",
    }),
  setUser: (user) => set({ user }),
  setStatus: (status) => set({ status }),
  clearAuth: () =>
    set({
      user: null,
      status: "unauthenticated",
    }),
}))

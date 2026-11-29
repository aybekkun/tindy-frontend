import { useEffect } from "react"
import {
  createFileRoute,
  Outlet,
  redirect,
  useLocation,
  useNavigate,
} from "@tanstack/react-router"

import { AccountShell } from "@/features/account/components/account-shell"
import { ensureAuthenticated } from "@/lib/auth-bootstrap"
import { useSession } from "@/lib/auth-client"
import { useAuthStore } from "@/stores/auth-store"

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const user = await ensureAuthenticated(context.queryClient)
    if (!user) {
      throw redirect({
        to: "/login",
        search: {
          redirect: location.href,
        },
      })
    }
    return { user }
  },
  component: AuthenticatedRouteLayout,
})

function AuthenticatedRouteLayout() {
  const { user: contextUser } = Route.useRouteContext()
  const storeUser = useAuthStore((state) => state.user)
  const sessionQuery = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const user = storeUser ?? contextUser

  // Guard active session via Better Auth hook against cross-tab logout or revocation
  useEffect(() => {
    if (!sessionQuery.isPending && !sessionQuery.data?.session) {
      useAuthStore.getState().clearAuth()
      void navigate({
        to: "/login",
        search: { redirect: location.href },
        replace: true,
      })
    }
  }, [location.href, navigate, sessionQuery.data?.session, sessionQuery.isPending])

  return (
    <AccountShell user={user}>
      <Outlet />
    </AccountShell>
  )
}

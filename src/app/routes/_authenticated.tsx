import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

import { AccountShell } from "@/features/account/components/account-shell"
import { ensureAuthenticated } from "@/lib/auth-bootstrap"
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
  const user = storeUser ?? contextUser

  return (
    <AccountShell user={user}>
      <Outlet />
    </AccountShell>
  )
}

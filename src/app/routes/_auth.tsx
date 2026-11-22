import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

import { ensureAuthenticated } from "@/lib/auth-bootstrap"

export const Route = createFileRoute("/_auth")({
  beforeLoad: async ({ context }) => {
    const user = await ensureAuthenticated(context.queryClient)
    if (user) {
      throw redirect({
        to: "/account",
      })
    }
  },
  component: AuthRouteLayout,
})

function AuthRouteLayout() {
  return <Outlet />
}

import { useEffect } from "react"
import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
} from "@tanstack/react-router"

import { ensureAuthenticated } from "@/lib/auth-bootstrap"
import { useSession } from "@/lib/auth-client"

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
  const sessionQuery = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    if (!sessionQuery.isPending && sessionQuery.data?.session) {
      void navigate({ to: "/account", replace: true })
    }
  }, [navigate, sessionQuery.data?.session, sessionQuery.isPending])

  return <Outlet />
}

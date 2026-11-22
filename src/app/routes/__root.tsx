import { useEffect } from "react"
import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  Link,
  Outlet,
} from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"

import { Button } from "@/components/ui/button"
import { env } from "@/config/env"
import { ensureAuthenticated } from "@/lib/auth-bootstrap"
import { useAuthStore } from "@/stores/auth-store"

export type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
})

function RootComponent() {
  const { queryClient } = Route.useRouteContext()
  const status = useAuthStore((s) => s.status)

  useEffect(() => {
    if (status === "idle") {
      void ensureAuthenticated(queryClient)
    }
  }, [queryClient, status])

  return (
    <>
      <Outlet />
      {env.IS_DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </>
  )
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <p className="font-mono text-sm font-medium text-muted-foreground">404</p>
      <h1 className="font-display text-2xl font-medium tracking-tight">
        Страница не найдена
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Запрашиваемая страница не существует или была перемещена.
      </p>
      <Button asChild>
        <Link to="/">На главную</Link>
      </Button>
    </div>
  )
}

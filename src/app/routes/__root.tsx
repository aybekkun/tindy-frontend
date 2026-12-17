import { useEffect, useRef } from "react"
import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"

import { Seo } from "@/components/shared/seo"
import { Button } from "@/components/ui/button"
import { env } from "@/config/env"
import { useTranslation } from "@/hooks/use-translation"
import {
  markUnauthenticated,
  syncAuthenticatedUser,
} from "@/lib/auth-bootstrap"
import { useSession } from "@/lib/auth-client"
import { useAuthStore } from "@/stores/auth-store"

export type RouterContext = {
  queryClient: QueryClient
}

const YANDEX_METRIKA_ID = 106779517

type YandexMetrikaFn = (...args: unknown[]) => void

function getYandexMetrika(): YandexMetrikaFn | undefined {
  return (window as Window & { ym?: YandexMetrikaFn }).ym
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
})

function RootComponent() {
  const { t } = useTranslation()
  const { queryClient } = Route.useRouteContext()
  const status = useAuthStore((s) => s.status)
  const sessionQuery = useSession()
  const routerHref = useRouterState({ select: (s) => s.location.href })
  const prevUrlRef = useRef<string | null>(null)

  useEffect(() => {
    const currentUrl = window.location.href
    if (prevUrlRef.current === null) {
      prevUrlRef.current = currentUrl
      return
    }
    if (currentUrl === prevUrlRef.current) return
    const referer = prevUrlRef.current
    prevUrlRef.current = currentUrl
    getYandexMetrika()?.(YANDEX_METRIKA_ID, "hit", currentUrl, { referer })
  }, [routerHref])

  // Single-flight Better Auth session sync with Zustand LMS profile store
  useEffect(() => {
    if (sessionQuery.isPending) return

    if (sessionQuery.data?.session) {
      if (status !== "authenticated" && status !== "authenticating") {
        void syncAuthenticatedUser(queryClient)
      }
    } else if (status !== "unauthenticated") {
      markUnauthenticated(queryClient)
    }
  }, [queryClient, sessionQuery.data?.session, sessionQuery.isPending, status])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
      >
        {t("common.skipToContent")}
      </a>
      <Outlet />
      {env.IS_DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </>
  )
}

function NotFoundComponent() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <Seo title={t("seo.notFoundTitle")} noIndex />
      <p className="font-mono text-sm font-medium text-muted-foreground">404</p>
      <h1 className="font-display text-2xl font-medium tracking-tight">
        {t("seo.notFoundTitle")}
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {t("seo.notFoundDesc")}
      </p>
      <Button asChild>
        <Link to="/">{t("common.toHome")}</Link>
      </Button>
    </div>
  )
}

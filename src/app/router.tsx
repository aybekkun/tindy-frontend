import { createRouter, RouterProvider } from "@tanstack/react-router"
import { Loader2Icon } from "lucide-react"

import { registerUnauthorizedHandler } from "@/lib/api-client"
import { queryClient } from "@/lib/react-query"

import { routeTree } from "./route-tree.gen"

function FullPageLoader() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
      <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
    </div>
  )
}

export const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: "intent",
  defaultPendingComponent: FullPageLoader,
})

registerUnauthorizedHandler(() => {
  queryClient.clear()
  const currentPath = router.state.location.pathname
  if (currentPath !== "/login" && currentPath !== "/register") {
    router.navigate({
      to: "/login",
      search: {
        redirect: window.location.pathname + window.location.search,
      },
      replace: true,
    })
  }
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

export function AppRouter() {
  return <RouterProvider router={router} />
}

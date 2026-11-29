import { createFileRoute, Outlet } from "@tanstack/react-router"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"

export const Route = createFileRoute("/_public")({
  component: PublicLayout,
})

function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-stone-100 dark:bg-background">
      <PublicHeader />
      <div id="main-content" className="flex-1">
        <Outlet />
      </div>
      <PublicFooter />
    </div>
  )
}

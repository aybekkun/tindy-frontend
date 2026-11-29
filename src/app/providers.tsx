import * as React from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { ErrorBoundary } from "react-error-boundary"
import { MainErrorFallback } from "@/components/errors/main-error-fallback"
import { AccessibilityProvider } from "@/components/accessibility-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { env } from "@/config/env"
import { queryClient } from "@/lib/react-query"

type AppProviderProps = {
  children: React.ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <ErrorBoundary FallbackComponent={MainErrorFallback}>
      <ThemeProvider defaultTheme="system">
        <AccessibilityProvider>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              {children}
              <Toaster richColors position="top-right" />
              {env.IS_DEV ? (
                <ReactQueryDevtools buttonPosition="bottom-left" />
              ) : null}
            </TooltipProvider>
          </QueryClientProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default AppProvider

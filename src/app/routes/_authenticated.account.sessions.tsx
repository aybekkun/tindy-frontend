import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Laptop, ShieldAlert, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Seo } from "@/components/shared/seo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLogoutAll } from "@/features/auth/api"
import { useTranslation } from "@/hooks/use-translation"
import { authClient, translateBetterAuthError, useSession } from "@/lib/auth-client"
import { formatDate } from "@/utils/format"

export const Route = createFileRoute("/_authenticated/account/sessions")({
  component: AccountSessionsPage,
})

const BETTER_AUTH_SESSIONS_QUERY_KEY = ["better-auth", "sessions"] as const

function AccountSessionsPage() {
  const { t, currentLang } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const currentSessionQuery = useSession()
  const currentToken = currentSessionQuery.data?.session.token

  const sessionsQuery = useQuery({
    queryKey: BETTER_AUTH_SESSIONS_QUERY_KEY,
    queryFn: async () => {
      const res = await authClient.listSessions()
      if (res.error) {
        throw new Error(translateBetterAuthError(res.error))
      }
      return res.data ?? []
    },
  })

  const revokeMutation = useMutation({
    mutationFn: async (token: string) => {
      const res = await authClient.revokeSession({ token })
      if (res.error) {
        throw new Error(translateBetterAuthError(res.error))
      }
    },
    onSuccess: (_data, revokedToken) => {
      toast.success(t("account.sessions.terminatedToast"))
      if (currentToken && revokedToken === currentToken) {
        void authClient.signOut().finally(() => {
          queryClient.clear()
          void navigate({ to: "/login", replace: true })
        })
        return
      }
      void queryClient.invalidateQueries({
        queryKey: BETTER_AUTH_SESSIONS_QUERY_KEY,
      })
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : t("account.sessions.terminateError")
      )
    },
  })

  const logoutAll = useLogoutAll({
    onSuccess: () => navigate({ to: "/login", replace: true }),
    onError: () => navigate({ to: "/login", replace: true }),
  })

  const sessions = sessionsQuery.data ?? []

  return (
    <div className="space-y-8">
      <Seo title={t("account.sessions.title")} noIndex />
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-display-lg font-medium">
            {t("account.sessions.title")}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            {t("account.sessions.subtitle")}
          </p>
        </div>

        {sessions.length > 0 && (
          <Button
            variant="destructive"
            className="w-full sm:w-auto sm:shrink-0"
            onClick={() => logoutAll.mutate()}
            isLoading={logoutAll.isPending}
          >
            <ShieldAlert />
            {t("account.sessions.terminateAll")}
          </Button>
        )}
      </header>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card sm:rounded-3xl">
        {sessionsQuery.isPending ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            {t("account.sessions.empty")}
          </div>
        ) : (
          sessions.map((session) => {
            const isCurrent = Boolean(
              currentToken && session.token === currentToken
            )

            return (
              <div
                key={session.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-foreground">
                    <Laptop className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">
                        {t("account.sessions.sessionPrefix", {
                          id: session.id.slice(0, 8),
                        })}
                      </p>
                      {isCurrent && (
                        <Badge variant="secondary">
                          {t("account.sessions.currentBadge")}
                        </Badge>
                      )}
                    </div>
                    {session.userAgent && (
                      <p className="mt-0.5 max-w-xl truncate text-xs text-muted-foreground">
                        {session.userAgent}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                      {session.ipAddress && <span>IP: {session.ipAddress}</span>}
                      <span>
                        {t("account.sessions.createdAt", {
                          date: formatDate(
                            String(session.createdAt),
                            currentLang
                          ),
                        })}
                      </span>
                      <span>
                        {t("account.sessions.expiresAt", {
                          date: formatDate(
                            String(session.expiresAt),
                            currentLang
                          ),
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto sm:shrink-0"
                  isLoading={
                    revokeMutation.isPending &&
                    revokeMutation.variables === session.token
                  }
                  onClick={() => revokeMutation.mutate(session.token)}
                >
                  <Trash2 />
                  {t("account.sessions.terminate")}
                </Button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

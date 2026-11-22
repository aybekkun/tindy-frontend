import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Laptop, ShieldAlert, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLogoutAll } from "@/features/auth/api"
import {
  listMySessionsOptions,
  listMySessionsQueryKey,
  revokeMySessionMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { formatDate } from "@/utils/format"

export const Route = createFileRoute("/_authenticated/account/sessions")({
  component: AccountSessionsPage,
})

function AccountSessionsPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const sessionsQuery = useQuery(listMySessionsOptions())

  const revokeMutation = useMutation({
    ...revokeMySessionMutation(),
    onSuccess: () => {
      toast.success("Сессия завершена")
      void queryClient.invalidateQueries({
        queryKey: listMySessionsQueryKey(),
      })
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const logoutAll = useLogoutAll({
    onSuccess: () => navigate({ to: "/login", replace: true }),
    onError: () => navigate({ to: "/login", replace: true }),
  })

  const sessions = sessionsQuery.data?.data ?? []

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-display-lg font-medium">
            Активные сессии
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Устройства и браузеры, с которых выполнен вход в твой аккаунт.
          </p>
        </div>

        {sessions.length > 0 && (
          <Button
            variant="destructive"
            onClick={() => logoutAll.mutate()}
            isLoading={logoutAll.isPending}
          >
            <ShieldAlert />
            Завершить все
          </Button>
        )}
      </header>

      <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
        {sessionsQuery.isPending ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Нет активных сессий
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-foreground">
                  <Laptop className="size-4" />
                </span>
                <div>
                  <p className="font-medium">
                    Сессия {session.id.slice(0, 8)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Создана: {formatDate(session.createdAt)} · Истекает:{" "}
                    {formatDate(session.expiresAt)}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                isLoading={revokeMutation.isPending}
                onClick={() =>
                  revokeMutation.mutate({ path: { id: session.id } })
                }
              >
                <Trash2 />
                Завершить
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

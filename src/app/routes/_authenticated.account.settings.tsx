import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import {
  CheckCircle2,
  LogOut,
  Monitor,
  Moon,
  ShieldAlert,
  Sun,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/shared/user-avatar"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLogout, useLogoutAll } from "@/features/auth/api"
import { api, normalizeApiError } from "@/lib/api-client"
import { getMeQueryKey } from "@/lib/api/generated/@tanstack/react-query.gen"
import { useAuthStore } from "@/stores/auth-store"
import type { User } from "@/types/api"
import { formatPhone } from "@/utils/format"

export const Route = createFileRoute("/_authenticated/account/settings")({
  component: AccountSettingsPage,
})

function AccountSettingsPage() {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()

  const [fullName, setFullName] = useState(user?.fullName ?? "")
  const [bio, setBio] = useState(user?.bio ?? "")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const logout = useLogout({
    onSuccess: () => navigate({ to: "/login", replace: true }),
    onError: () => navigate({ to: "/login", replace: true }),
  })

  const logoutAll = useLogoutAll({
    onSuccess: () => navigate({ to: "/login", replace: true }),
    onError: () => navigate({ to: "/login", replace: true }),
  })

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      if (avatarFile) {
        const formData = new FormData()
        formData.append("fullName", fullName.trim())
        formData.append("bio", bio.trim())
        formData.append("avatar", avatarFile)
        const res = await api.patch<{
          success: true
          data: User
          requestId: string
        }>("/api/v1/auth/me", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        return res.data
      }

      const res = await api.patch<{
        success: true
        data: User
        requestId: string
      }>("/api/v1/auth/me", {
        fullName: fullName.trim() || null,
        bio: bio.trim() || null,
      })
      return res.data
    },
    onSuccess: (response) => {
      setUser(response.data)
      setAvatarFile(null)
      queryClient.setQueryData(getMeQueryKey(), response)
      toast.success("Профиль обновлён")
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-display-lg font-medium">
          Профиль и настройки
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Управляй личными данными (имя используется в сертификатах) и темой
          оформления.
        </p>
      </header>

      <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-lg font-medium">Личные данные</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateProfileMutation.mutate()
          }}
          className="mt-6 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-4">
            <UserAvatar
              fullName={user?.fullName}
              phone={user?.phone}
              avatarUrl={user?.avatarUrl}
              size="lg"
            />

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary">
                <Upload className="size-4" />
                {avatarFile ? avatarFile.name : "Загрузить фото"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={(e) =>
                    setAvatarFile(e.target.files?.[0] ?? null)
                  }
                />
              </label>
              <p className="mt-1.5 text-xs text-muted-foreground">
                JPG, PNG или WebP до 3 МБ
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-fullname">Имя и фамилия</Label>
              <Input
                id="profile-fullname"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Имя для сертификата"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label>Номер телефона</Label>
              <div className="flex h-11 items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 text-sm">
                <span className="font-mono">
                  {user ? formatPhone(user.phone) : "—"}
                </span>
                {user?.telegramLinked && (
                  <span className="inline-flex items-center gap-1 text-xs text-success">
                    <CheckCircle2 className="size-3.5" />
                    Telegram
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-bio">О себе</Label>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Коротко о целях обучения или специализации"
              rows={3}
              className="rounded-xl"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={updateProfileMutation.isPending}
            >
              Сохранить изменения
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-lg font-medium">Тема оформления</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Выбери светлую, тёмную или системную тему.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Button
            type="button"
            variant={theme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
          >
            <Sun />
            Светлая
          </Button>
          <Button
            type="button"
            variant={theme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
          >
            <Moon />
            Тёмная
          </Button>
          <Button
            type="button"
            variant={theme === "system" ? "default" : "outline"}
            onClick={() => setTheme("system")}
          >
            <Monitor />
            Системная
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-destructive/30 bg-card p-6 sm:p-8">
        <h2 className="font-display text-lg font-medium">Выход из аккаунта</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Заверши текущую сессию или выйди сразу со всех устройств.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => logout.mutate()}
            isLoading={logout.isPending}
          >
            <LogOut />
            Выйти
          </Button>
          <Button
            variant="destructive"
            onClick={() => logoutAll.mutate()}
            isLoading={logoutAll.isPending}
          >
            <ShieldAlert />
            Выйти со всех устройств
          </Button>
        </div>
      </section>
    </div>
  )
}

import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import {
  CheckCircle2,
  Crop,
  LogOut,
  Monitor,
  Moon,
  ShieldAlert,
  Sun,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { InputPhone } from "@/components/inputs/input-phone"
import { Seo } from "@/components/shared/seo"

const ImageCropDialog = lazy(() =>
  import("@/components/shared/image-crop-dialog").then((m) => ({
    default: m.ImageCropDialog,
  }))
)
import { UserAvatar } from "@/components/shared/user-avatar"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLogout, useLogoutAll } from "@/features/auth/api"
import { phoneSchema } from "@/features/auth/api/auth-schemas"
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
  const [phoneInput, setPhoneInput] = useState(user?.phone ?? "")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(
    null
  )
  const croppedPreviewUrlRef = useRef<string | null>(null)
  const [rawAvatarUrl, setRawAvatarUrl] = useState<string | null>(null)
  const [rawAvatarName, setRawAvatarName] = useState<string>("avatar")
  const rawAvatarUrlRef = useRef<string | null>(null)
  const [cropOpen, setCropOpen] = useState(false)

  useEffect(() => {
    return () => {
      if (croppedPreviewUrlRef.current) {
        URL.revokeObjectURL(croppedPreviewUrlRef.current)
      }
      if (rawAvatarUrlRef.current) {
        URL.revokeObjectURL(rawAvatarUrlRef.current)
      }
    }
  }, [])

  const clearAvatarSelection = () => {
    if (croppedPreviewUrlRef.current) {
      URL.revokeObjectURL(croppedPreviewUrlRef.current)
      croppedPreviewUrlRef.current = null
    }
    if (rawAvatarUrlRef.current) {
      URL.revokeObjectURL(rawAvatarUrlRef.current)
      rawAvatarUrlRef.current = null
    }
    setCroppedPreviewUrl(null)
    setRawAvatarUrl(null)
    setAvatarFile(null)
  }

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
      const nextPhone =
        !user?.phone && phoneInput.trim() ? phoneInput.trim() : undefined
      if (nextPhone) {
        const parsedPhone = phoneSchema.safeParse(nextPhone)
        if (!parsedPhone.success) {
          throw new Error(
            parsedPhone.error.issues[0]?.message ?? "Некорректный номер телефона"
          )
        }
      }

      if (avatarFile) {
        const formData = new FormData()
        formData.append("fullName", fullName.trim())
        formData.append("bio", bio.trim())
        if (nextPhone) {
          formData.append("phone", nextPhone)
        }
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
        ...(nextPhone ? { phone: nextPhone } : {}),
      })
      return res.data
    },
    onSuccess: (response) => {
      setUser(response.data)
      clearAvatarSelection()
      queryClient.setQueryData(getMeQueryKey(), response)
      toast.success("Профиль обновлён")
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  return (
    <div className="space-y-8">
      <Seo title="Профиль и настройки" noIndex />
      <header>
        <h1 className="font-display text-display-lg font-medium">
          Профиль и настройки
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Управляй личными данными (имя используется в сертификатах) и темой
          оформления.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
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
              avatarUrl={croppedPreviewUrl ?? user?.avatarUrl}
              size="lg"
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary">
                  <Upload className="size-4 shrink-0" />
                  <span className="max-w-[200px] truncate sm:max-w-xs">
                    {avatarFile ? avatarFile.name : "Загрузить фото"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ""
                      if (!file) return
                      if (rawAvatarUrlRef.current) {
                        URL.revokeObjectURL(rawAvatarUrlRef.current)
                      }
                      const nextRawUrl = URL.createObjectURL(file)
                      rawAvatarUrlRef.current = nextRawUrl
                      setRawAvatarUrl(nextRawUrl)
                      setRawAvatarName(file.name)
                      setCropOpen(true)
                    }}
                  />
                </label>

                {avatarFile && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCropOpen(true)}
                  >
                    <Crop className="size-4" />
                    Изменить обрезку
                  </Button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                JPG, PNG или WebP до 3 МБ · обрезка 1:1 перед отправкой
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
              <Label htmlFor="profile-phone">Номер телефона</Label>
              {user?.phone ? (
                <div className="flex h-11 items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 text-sm">
                  <span className="truncate font-mono">
                    {formatPhone(user.phone)}
                  </span>
                  {user.telegramLinked && (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-3.5" />
                      Telegram
                    </span>
                  )}
                </div>
              ) : (
                <InputPhone
                  id="profile-phone"
                  value={phoneInput}
                  onChange={setPhoneInput}
                  className="h-11 rounded-xl"
                />
              )}
            </div>
          </div>

          {(user?.email || user?.googleLinked || user?.githubLinked) && (
            <div className="space-y-2">
              <Label>Привязанные аккаунты</Label>
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2 text-sm">
                <span className="truncate">{user?.email ?? "Привязан"}</span>
                <div className="flex flex-wrap items-center gap-3">
                  {user?.googleLinked && (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-3.5" />
                      Google
                    </span>
                  )}
                  {user?.githubLinked && (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-3.5" />
                      GitHub
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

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
              className="w-full sm:w-auto"
              isLoading={updateProfileMutation.isPending}
            >
              Сохранить изменения
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <h2 className="font-display text-lg font-medium">Тема оформления</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Выбери светлую, тёмную или системную тему.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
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

      <section className="rounded-2xl border border-destructive/30 bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <h2 className="font-display text-lg font-medium">Выход из аккаунта</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Заверши текущую сессию или выйди сразу со всех устройств.
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => logout.mutate()}
            isLoading={logout.isPending}
          >
            <LogOut />
            Выйти
          </Button>
          <Button
            variant="destructive"
            className="w-full sm:w-auto"
            onClick={() => logoutAll.mutate()}
            isLoading={logoutAll.isPending}
          >
            <ShieldAlert />
            Выйти со всех устройств
          </Button>
        </div>
      </section>

      {cropOpen && rawAvatarUrl ? (
        <Suspense fallback={null}>
          <ImageCropDialog
            open={cropOpen}
            imageSrc={rawAvatarUrl}
            fileName={rawAvatarName}
            title="Обрезка фото профиля"
            aspect={1}
            cropShape="round"
            maxWidth={512}
            maxHeight={512}
            maxOutputBytes={3 * 1024 * 1024}
            onOpenChange={(nextOpen) => {
              setCropOpen(nextOpen)
              if (!nextOpen && !avatarFile && rawAvatarUrlRef.current) {
                URL.revokeObjectURL(rawAvatarUrlRef.current)
                rawAvatarUrlRef.current = null
                setRawAvatarUrl(null)
              }
            }}
            onConfirm={(croppedFile) => {
              if (croppedPreviewUrlRef.current) {
                URL.revokeObjectURL(croppedPreviewUrlRef.current)
              }
              const nextPreview = URL.createObjectURL(croppedFile)
              croppedPreviewUrlRef.current = nextPreview
              setCroppedPreviewUrl(nextPreview)
              setAvatarFile(croppedFile)
            }}
          />
        </Suspense>
      ) : null}
    </div>
  )
}

import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import {
  CheckCircle2,
  Crop,
  KeyRound,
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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLogout, useLogoutAll } from "@/features/auth/api"
import { phoneSchema } from "@/features/auth/api/auth-schemas"
import { useTranslation } from "@/hooks/use-translation"
import { api, normalizeApiError } from "@/lib/api-client"
import {
  getMeQueryKey,
  listMySessionsQueryKey,
  setMyPasswordMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { getMe } from "@/lib/api/generated/sdk.gen"
import { authClient, translateBetterAuthError } from "@/lib/auth-client"
import { useAuthStore } from "@/stores/auth-store"
import type { User } from "@/types/api"
import { formatPhone } from "@/utils/format"

export const Route = createFileRoute("/_authenticated/account/settings")({
  component: AccountSettingsPage,
})

function AccountSettingsPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()

  const [fullName, setFullName] = useState(user?.fullName ?? "")
  const [bio, setBio] = useState(user?.bio ?? "")
  const [contactPhoneInput, setContactPhoneInput] = useState(
    user?.contactPhone ?? ""
  )
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true)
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
      const trimmedPhone = contactPhoneInput.trim()
      if (trimmedPhone) {
        const parsedPhone = phoneSchema.safeParse(trimmedPhone)
        if (!parsedPhone.success) {
          throw new Error(
            parsedPhone.error.issues[0]?.message ??
              t("account.settings.invalidPhone")
          )
        }
      }

      if (avatarFile) {
        const formData = new FormData()
        formData.append("fullName", fullName.trim())
        formData.append("bio", bio.trim())
        formData.append("contactPhone", trimmedPhone)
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
        contactPhone: trimmedPhone || null,
      })
      return res.data
    },
    onSuccess: (response) => {
      setUser(response.data)
      clearAvatarSelection()
      queryClient.setQueryData(getMeQueryKey(), response)
      toast.success(t("account.settings.profileUpdated"))
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const setPasswordMutation = useMutation({
    ...setMyPasswordMutation(),
    onSuccess: async () => {
      const meRes = await getMe({ throwOnError: true })
      setUser(meRes.data.data)
      queryClient.setQueryData(getMeQueryKey(), meRes.data)
      setNewPassword("")
      setConfirmPassword("")
      toast.success(t("account.settings.passwordSetSuccess"))
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const changePasswordMutation = useMutation({
    mutationFn: async () => {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      })
      if (res.error) {
        if (res.error.code === "INVALID_PASSWORD") {
          throw new Error(t("account.settings.invalidCurrentPassword"))
        }
        throw new Error(translateBetterAuthError(res.error))
      }
    },
    onSuccess: () => {
      if (revokeOtherSessions) {
        void queryClient.invalidateQueries({
          queryKey: listMySessionsQueryKey(),
        })
      }
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      toast.success(t("account.settings.passwordChangedSuccess"))
    },
    onError: (err) => {
      toast.error(
        err instanceof Error && err.message
          ? err.message
          : t("account.settings.passwordUpdateError")
      )
    },
  })

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (user?.hasPassword && !currentPassword) {
      toast.error(t("account.settings.enterCurrentPassword"))
      return
    }
    if (newPassword.length < 8) {
      toast.error(t("validation.passwordMin8"))
      return
    }
    if (newPassword.length > 128) {
      toast.error(t("validation.passwordMax"))
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("validation.passwordsMismatch"))
      return
    }

    if (user?.hasPassword) {
      changePasswordMutation.mutate()
    } else {
      setPasswordMutation.mutate({ body: { newPassword } })
    }
  }

  return (
    <div className="space-y-8">
      <Seo title={t("account.settings.title")} noIndex />
      <header>
        <h1 className="font-display text-display-lg font-medium">
          {t("account.settings.title")}
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          {t("account.settings.subtitle")}
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <h2 className="font-display text-lg font-medium">
          {t("account.settings.personalData")}
        </h2>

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
                    {avatarFile
                      ? avatarFile.name
                      : t("account.settings.uploadPhoto")}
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
                    {t("account.settings.changeCrop")}
                  </Button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t("account.settings.photoHint")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-fullname">
                {t("account.settings.fullNameLabel")}
              </Label>
              <Input
                id="profile-fullname"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("account.settings.fullNamePlaceholder")}
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">
                {t("account.settings.contactPhoneLabel")}
              </Label>
              <InputPhone
                id="profile-phone"
                value={contactPhoneInput}
                onChange={setContactPhoneInput}
                className="h-11 rounded-xl"
              />
              <p className="text-xs text-muted-foreground">
                {t("account.settings.contactPhoneHint")}
              </p>
            </div>
          </div>

          {(user?.email ||
            user?.phone ||
            user?.telegramLinked ||
            user?.googleLinked ||
            user?.githubLinked) && (
            <div className="space-y-2">
              <Label>{t("account.settings.linkedAccounts")}</Label>
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2 text-sm">
                <span className="truncate">
                  {user?.email ??
                    (user?.phone ? formatPhone(user.phone) : null) ??
                    t("account.settings.linkedFallback")}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {user?.phone && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-success">
                      <CheckCircle2 className="size-3.5" />
                      {formatPhone(user.phone)}
                    </span>
                  )}
                  {user?.telegramLinked && !user?.phone && (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-3.5" />
                      Telegram
                    </span>
                  )}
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
            <Label htmlFor="profile-bio">{t("account.settings.bioLabel")}</Label>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t("account.settings.bioPlaceholder")}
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
              {t("account.settings.saveChanges")}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <div className="flex items-center gap-2.5">
          <KeyRound className="size-5 text-brand" />
          <h2 className="font-display text-lg font-medium">
            {user?.hasPassword
              ? t("account.settings.changePasswordTitle")
              : t("account.settings.setPasswordTitle")}
          </h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {user?.hasPassword
            ? t("account.settings.changePasswordDesc")
            : t("account.settings.setPasswordDesc")}
        </p>

        <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-5">
          <div
            className={
              user?.hasPassword
                ? "grid grid-cols-1 gap-4 sm:grid-cols-3"
                : "grid grid-cols-1 gap-4 sm:grid-cols-2"
            }
          >
            {user?.hasPassword && (
              <div className="space-y-2">
                <Label htmlFor="current-password">
                  {t("account.settings.currentPasswordLabel")}
                </Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={t("account.settings.currentPasswordPlaceholder")}
                  className="h-11 rounded-xl"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="new-password">
                {t("account.settings.newPasswordLabel")}
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t("account.settings.newPasswordPlaceholder")}
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                {t("account.settings.confirmPasswordLabel")}
              </Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t("account.settings.confirmPasswordPlaceholder")}
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          {user?.hasPassword && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
              <Checkbox
                checked={revokeOtherSessions}
                onCheckedChange={(checked) =>
                  setRevokeOtherSessions(checked === true)
                }
              />
              <span>{t("account.settings.revokeOtherSessions")}</span>
            </label>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              className="w-full sm:w-auto"
              isLoading={
                setPasswordMutation.isPending ||
                changePasswordMutation.isPending
              }
            >
              {user?.hasPassword
                ? t("account.settings.updatePasswordCta")
                : t("account.settings.setPasswordCta")}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <h2 className="font-display text-lg font-medium">
          {t("account.settings.themeTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("account.settings.themeDesc")}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Button
            type="button"
            variant={theme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
          >
            <Sun />
            {t("account.settings.themeLight")}
          </Button>
          <Button
            type="button"
            variant={theme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
          >
            <Moon />
            {t("account.settings.themeDark")}
          </Button>
          <Button
            type="button"
            variant={theme === "system" ? "default" : "outline"}
            onClick={() => setTheme("system")}
          >
            <Monitor />
            {t("account.settings.themeSystem")}
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-destructive/30 bg-card p-4 shadow-card sm:rounded-3xl sm:p-8">
        <h2 className="font-display text-lg font-medium">
          {t("account.settings.logoutTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("account.settings.logoutDesc")}
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => logout.mutate()}
            isLoading={logout.isPending}
          >
            <LogOut />
            {t("common.logout")}
          </Button>
          <Button
            variant="destructive"
            className="w-full sm:w-auto"
            onClick={() => logoutAll.mutate()}
            isLoading={logoutAll.isPending}
          >
            <ShieldAlert />
            {t("account.settings.logoutAll")}
          </Button>
        </div>
      </section>

      {cropOpen && rawAvatarUrl ? (
        <Suspense fallback={null}>
          <ImageCropDialog
            open={cropOpen}
            imageSrc={rawAvatarUrl}
            fileName={rawAvatarName}
            title={t("account.settings.cropTitle")}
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

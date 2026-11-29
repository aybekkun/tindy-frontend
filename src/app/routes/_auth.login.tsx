import { createFileRoute } from "@tanstack/react-router"
import { AlertCircle } from "lucide-react"
import { z } from "zod"

import { Seo } from "@/components/shared/seo"
import { AuthWrapper, TelegramOtpLogin } from "@/features/auth/components"
import { getSafeRedirectPath } from "@/lib/auth-bootstrap"

const authSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
  oauthError: z.string().optional().catch(undefined),
  error: z.string().optional().catch(undefined),
})

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: "Вход через Google был отменён.",
  google_not_configured: "Вход через Google временно недоступен.",
  invalid_state: "Сессия авторизации устарела. Попробуйте войти снова.",
  state_mismatch: "Сессия авторизации устарела. Попробуйте войти снова.",
  google_auth_failed:
    "Не удалось завершить авторизацию через Google. Попробуйте ещё раз.",
  access_denied: "Авторизация была отменена.",
  email_not_verified: "Ваш email в провайдере не подтверждён.",
  account_not_linked: "Не удалось привязать аккаунт. Обратитесь в поддержку.",
  unable_to_create_user:
    "Не удалось завершить регистрацию. Попробуйте другой способ входа.",
  signup_disabled: "Вход с этой ролью через внешний провайдер недоступен.",
  account_blocked: "Ваш аккаунт заблокирован. Обратитесь в поддержку.",
  banned: "Ваш аккаунт заблокирован. Обратитесь в поддержку.",
  role_not_allowed:
    "Вход через внешний сервис доступен только для учеников.",
}

export const Route = createFileRoute("/_auth/login")({
  validateSearch: (search) => authSearchSchema.parse(search),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const safeRedirect = search.redirect
    ? getSafeRedirectPath(search.redirect)
    : "/account"
  const rawError = search.oauthError ?? search.error
  const oauthErrorMessage = rawError
    ? (OAUTH_ERROR_MESSAGES[rawError] ??
      (rawError.toLowerCase().includes("ban") ||
      rawError.toLowerCase().includes("block")
        ? "Ваш аккаунт заблокирован. Обратитесь в поддержку."
        : "Ошибка авторизации. Попробуйте ещё раз."))
    : null

  return (
    <>
      <Seo
        title="Вход в аккаунт"
        description="Авторизация в Tindy через Google, GitHub, Telegram-код или по паролю."
        noIndex
      />
      <AuthWrapper
        heading="Вход в Tindy"
        description="Войди через Google, GitHub, одноразовый код в Telegram или по паролю."
      >
        {oauthErrorMessage && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{oauthErrorMessage}</span>
          </div>
        )}
        <TelegramOtpLogin
          redirect={safeRedirect}
          onSuccess={() => {
            navigate({
              to: safeRedirect,
              replace: true,
            })
          }}
        />
      </AuthWrapper>
    </>
  )
}

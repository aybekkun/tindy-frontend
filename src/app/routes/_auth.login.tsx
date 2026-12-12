import { createFileRoute } from "@tanstack/react-router"
import { AlertCircle } from "lucide-react"
import { z } from "zod"

import { Seo } from "@/components/shared/seo"
import { AuthWrapper, TelegramOtpLogin } from "@/features/auth/components"
import { useTranslation } from "@/hooks/use-translation"
import { getSafeRedirectPath } from "@/lib/auth-bootstrap"
import type { TranslationKey } from "@/lib/i18n"

const authSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
  oauthError: z.string().optional().catch(undefined),
  error: z.string().optional().catch(undefined),
})

const OAUTH_ERROR_KEY_MAP: Record<string, TranslationKey> = {
  google_cancelled: "oauth.google_cancelled",
  google_not_configured: "oauth.google_not_configured",
  invalid_state: "oauth.invalid_state",
  state_mismatch: "oauth.invalid_state",
  google_auth_failed: "oauth.generic",
  access_denied: "oauth.access_denied",
  email_not_verified: "oauth.email_not_verified",
  account_not_linked: "oauth.account_not_linked",
  unable_to_create_user: "oauth.unable_to_create_user",
  signup_disabled: "oauth.signup_disabled",
  account_blocked: "oauth.account_blocked",
  banned: "oauth.account_blocked",
  role_not_allowed: "oauth.role_not_allowed",
}

export const Route = createFileRoute("/_auth/login")({
  validateSearch: (search) => authSearchSchema.parse(search),
  component: LoginPage,
})

function LoginPage() {
  const { t } = useTranslation()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const safeRedirect = search.redirect
    ? getSafeRedirectPath(search.redirect)
    : "/account"
  const rawError = search.oauthError ?? search.error
  const oauthErrorKey = rawError ? OAUTH_ERROR_KEY_MAP[rawError] : undefined
  const oauthErrorMessage = rawError
    ? oauthErrorKey
      ? t(oauthErrorKey)
      : rawError.toLowerCase().includes("ban") ||
          rawError.toLowerCase().includes("block")
        ? t("oauth.account_blocked")
        : t("oauth.generic")
    : null

  return (
    <>
      <Seo
        title={t("auth.seoTitle")}
        description={t("auth.seoDescription")}
        noIndex
      />
      <AuthWrapper
        heading={t("auth.heading")}
        description={t("auth.description")}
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

import { createFileRoute } from "@tanstack/react-router"
import { z } from "zod"

import { AuthWrapper, TelegramOtpLogin } from "@/features/auth/components"
import { getSafeRedirectPath } from "@/lib/auth-bootstrap"

const authSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
})

export const Route = createFileRoute("/_auth/login")({
  validateSearch: (search) => authSearchSchema.parse(search),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <AuthWrapper
      heading="Вход в Tindy"
      description="Авторизуйся с помощью одноразового кода в Telegram или по паролю."
    >
      <TelegramOtpLogin
        onSuccess={() => {
          navigate({
            to: search.redirect
              ? getSafeRedirectPath(search.redirect)
              : "/account",
            replace: true,
          })
        }}
      />
    </AuthWrapper>
  )
}

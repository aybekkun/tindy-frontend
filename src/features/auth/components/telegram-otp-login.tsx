import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft, ExternalLink, KeyRound, Send } from "lucide-react"
import { toast } from "sonner"

import { InputPhone } from "@/components/inputs/input-phone"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useLogin,
  useRequestTelegramOtp,
  useSocialLogin,
  useVerifyTelegramOtp,
} from "@/features/auth/api"
import { phoneSchema } from "@/features/auth/api/auth-schemas"
import { useTranslation } from "@/hooks/use-translation"
import type { RequestTelegramOtpResult } from "@/types/api"
import { formatPhone } from "@/utils/format"

interface TelegramOtpLoginProps {
  redirect?: string
  onSuccess: () => void
}

export function TelegramOtpLogin({
  redirect = "/account",
  onSuccess,
}: TelegramOtpLoginProps) {
  const { t } = useTranslation()
  const [phone, setPhone] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [password, setPassword] = useState("")
  const [otpChallenge, setOtpChallenge] =
    useState<RequestTelegramOtpResult | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [pendingProvider, setPendingProvider] = useState<
    "google" | "github" | null
  >(null)

  const requestOtp = useRequestTelegramOtp()
  const verifyOtp = useVerifyTelegramOtp({ onSuccess })
  const passwordLogin = useLogin({ onSuccess })
  const socialLogin = useSocialLogin()

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleSocialLogin = (provider: "google" | "github") => {
    setPendingProvider(provider)
    socialLogin.mutate(
      { provider, redirect },
      {
        onSettled: () => setPendingProvider(null),
      }
    )
  }

  const handleRequestOtp = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const parsed = phoneSchema.safeParse(phone)
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t("auth.invalidPhone"))
      return
    }

    const challenge = await requestOtp.mutateAsync({ phone: parsed.data })
    setOtpChallenge(challenge)
    setCooldown(45)
    if (challenge.status === "OTP_SENT") {
      toast.success(t("auth.otpSentToast", { bot: challenge.botUsername }))
    }
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6) {
      toast.error(t("auth.enterOtpToast"))
      return
    }
    verifyOtp.mutate({ phone, code: otpCode })
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = phoneSchema.safeParse(phone)
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t("auth.invalidPhone"))
      return
    }
    if (!password) {
      toast.error(t("auth.enterPasswordToast"))
      return
    }
    passwordLogin.mutate({ phone: parsed.data, password })
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full gap-2.5 font-medium"
          isLoading={pendingProvider === "google"}
          disabled={socialLogin.isPending}
          onClick={() => handleSocialLogin("google")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {t("auth.continueGoogle")}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full gap-2.5 font-medium"
          isLoading={pendingProvider === "github"}
          disabled={socialLogin.isPending}
          onClick={() => handleSocialLogin("github")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="size-4 shrink-0"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
            />
          </svg>
          {t("auth.continueGithub")}
        </Button>
      </div>

      <div className="relative flex items-center">
        <div className="h-px flex-1 bg-border" />
        <span className="px-3 text-xs uppercase tracking-wider text-muted-foreground">
          {t("common.or")}
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <Tabs defaultValue="telegram" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger
            value="telegram"
            className="px-2 text-xs sm:px-4 sm:text-sm"
          >
            <Send className="size-3.5" />
            {t("auth.telegramOtpTab")}
          </TabsTrigger>
          <TabsTrigger
            value="password"
            className="px-2 text-xs sm:px-4 sm:text-sm"
          >
            <KeyRound className="size-3.5" />
            {t("auth.passwordTab")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="telegram" className="mt-5">
          {!otpChallenge ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp-phone">{t("auth.phoneLabel")}</Label>
                <InputPhone
                  id="otp-phone"
                  value={phone}
                  onChange={setPhone}
                  className="h-11 rounded-xl"
                  disabled={requestOtp.isPending}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("auth.otpHintPrefix")}{" "}
                  <a
                    href="https://t.me/tindy_auth_bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand-soft/80 px-2 py-0.5 font-medium text-brand transition-colors hover:bg-brand-soft hover:underline"
                  >
                    <Send className="size-3 shrink-0" />
                    @tindy_auth_bot
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                  .
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={requestOtp.isPending}
              >
                <Send />
                {t("auth.getOtpCta")}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpChallenge(null)
                    setOtpCode("")
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="size-4" />
                  {formatPhone(phone)}
                </button>
                <span className="font-mono text-xs text-muted-foreground">
                  @{otpChallenge.botUsername}
                </span>
              </div>

              {otpChallenge.status === "TELEGRAM_LINK_REQUIRED" &&
              otpChallenge.deepLink ? (
                <div className="space-y-3 rounded-2xl border border-brand/25 bg-brand-soft/60 p-4">
                  <p className="text-sm font-medium text-foreground">
                    {t("auth.firstTelegramLogin")}
                  </p>
                  <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                    <li>
                      {t("auth.step1Start", { bot: otpChallenge.botUsername })}{" "}
                      <strong className="text-foreground">Start</strong>.
                    </li>
                    <li>
                      {t("auth.step2Share")}{" "}
                      <strong className="text-foreground">
                        {t("auth.step2Button")}
                      </strong>{" "}
                      {t("auth.step2Suffix")}
                    </li>
                  </ol>
                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    asChild
                  >
                    <a
                      href={otpChallenge.deepLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("auth.openBot", { bot: otpChallenge.botUsername })}
                      <ExternalLink />
                    </a>
                  </Button>
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-secondary/50 p-3.5 text-center text-sm text-muted-foreground">
                  {t("auth.codeSentTo")}{" "}
                  <a
                    href={`https://t.me/${otpChallenge.botUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand-soft/80 px-2.5 py-0.5 font-medium text-brand transition-colors hover:bg-brand-soft hover:underline"
                  >
                    <Send className="size-3 shrink-0" />
                    @{otpChallenge.botUsername}
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                </div>
              )}

              <div className="space-y-2">
                <Label>{t("auth.enter6Digit")}</Label>
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otpCode}
                    onChange={setOtpCode}
                    disabled={verifyOtp.isPending}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={verifyOtp.isPending}
                disabled={otpCode.length !== 6}
              >
                {t("auth.verifyAndLogin")}
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  disabled={cooldown > 0 || requestOtp.isPending}
                  onClick={() => handleRequestOtp()}
                >
                  {cooldown > 0
                    ? t("auth.resendIn", { seconds: cooldown })
                    : t("auth.resendCode")}
                </Button>
              </div>
            </form>
          )}
        </TabsContent>

        <TabsContent value="password" className="mt-5">
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-phone">{t("auth.phoneLabel")}</Label>
              <InputPhone
                id="login-phone"
                value={phone}
                onChange={setPhone}
                className="h-11 rounded-xl"
                disabled={passwordLogin.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">{t("auth.passwordLabel")}</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.passwordPlaceholder")}
                className="h-11 rounded-xl"
                disabled={passwordLogin.isPending}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={passwordLogin.isPending}
            >
              {t("auth.loginByPassword")}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        {t("auth.legalPrefix")}{" "}
        <Link to="/terms" className="underline hover:text-foreground">
          {t("auth.legalTerms")}
        </Link>{" "}
        {t("auth.legalAnd")}{" "}
        <Link to="/privacy" className="underline hover:text-foreground">
          {t("auth.legalPrivacy")}
        </Link>
        .
      </p>
    </div>
  )
}

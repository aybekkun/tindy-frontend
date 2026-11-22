import { useEffect, useState } from "react"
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
  useVerifyTelegramOtp,
} from "@/features/auth/api"
import { phoneSchema } from "@/features/auth/api/auth-schemas"
import type { RequestTelegramOtpResult } from "@/types/api"
import { formatPhone } from "@/utils/format"

interface TelegramOtpLoginProps {
  onSuccess: () => void
}

export function TelegramOtpLogin({ onSuccess }: TelegramOtpLoginProps) {
  const [phone, setPhone] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [password, setPassword] = useState("")
  const [otpChallenge, setOtpChallenge] =
    useState<RequestTelegramOtpResult | null>(null)
  const [cooldown, setCooldown] = useState(0)

  const requestOtp = useRequestTelegramOtp()
  const verifyOtp = useVerifyTelegramOtp({ onSuccess })
  const passwordLogin = useLogin({ onSuccess })

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleRequestOtp = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const parsed = phoneSchema.safeParse(phone)
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Некорректный номер")
      return
    }

    const res = await requestOtp.mutateAsync({
      body: { phone: parsed.data },
    })
    setOtpChallenge(res.data)
    setCooldown(45)
    if (res.data.status === "OTP_SENT") {
      toast.success(`Код отправлен в @${res.data.botUsername}`)
    }
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6) {
      toast.error("Введите 6-значный код из Telegram")
      return
    }
    verifyOtp.mutate({
      body: { phone, code: otpCode },
    })
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = phoneSchema.safeParse(phone)
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Некорректный номер")
      return
    }
    if (!password) {
      toast.error("Введите пароль")
      return
    }
    passwordLogin.mutate({
      body: { phone: parsed.data, password },
    })
  }

  return (
    <Tabs defaultValue="telegram" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="telegram">
          <Send className="size-3.5" />
          Telegram OTP
        </TabsTrigger>
        <TabsTrigger value="password">
          <KeyRound className="size-3.5" />
          По паролю
        </TabsTrigger>
      </TabsList>

      <TabsContent value="telegram" className="mt-5">
        {!otpChallenge ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp-phone">Номер телефона</Label>
              <InputPhone
                id="otp-phone"
                value={phone}
                onChange={setPhone}
                className="h-11 rounded-xl"
                disabled={requestOtp.isPending}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Мы отправим одноразовый 6-значный код через Telegram-бота{" "}
                <span className="font-medium text-foreground">
                  @tindy_auth_bot
                </span>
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
              Получить код в Telegram
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="flex items-center justify-between gap-2">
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
                  Первый вход через Telegram
                </p>
                <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                  <li>
                    Откройте бота @{otpChallenge.botUsername} и нажмите{" "}
                    <strong className="text-foreground">Start</strong>.
                  </li>
                  <li>
                    Нажмите{" "}
                    <strong className="text-foreground">
                      «Поделиться контактом»
                    </strong>{" "}
                    и скопируйте 6-значный код.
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
                    Открыть @{otpChallenge.botUsername}
                    <ExternalLink />
                  </a>
                </Button>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-secondary/50 p-3.5 text-center text-sm text-muted-foreground">
                Код отправлен в Telegram от{" "}
                <span className="font-medium text-foreground">
                  @{otpChallenge.botUsername}
                </span>
              </div>
            )}

            <div className="space-y-2">
              <Label>Введите 6-значный код</Label>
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

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={verifyOtp.isPending}
              disabled={otpCode.length !== 6}
            >
              Подтвердить и войти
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
                  ? `Отправить повторно через ${cooldown} с`
                  : "Отправить код повторно"}
              </Button>
            </div>
          </form>
        )}
      </TabsContent>

      <TabsContent value="password" className="mt-5">
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-phone">Номер телефона</Label>
            <InputPhone
              id="login-phone"
              value={phone}
              onChange={setPhone}
              className="h-11 rounded-xl"
              disabled={passwordLogin.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="login-password">Пароль</Label>
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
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
            Войти по паролю
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  )
}

import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Phone, Send } from "lucide-react"

import { NoiseTexture } from "@/components/magicui/noise-texture"
import { Logo } from "@/components/shared/logo"
import { getSiteSettingsOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export function PublicFooter() {
  const settingsQuery = useQuery({
    ...getSiteSettingsOptions(),
    staleTime: 5 * 60 * 1000,
  })

  const settings = settingsQuery.data?.data
  const brandName = settings?.brandName ?? "Tindy"
  const supportPhone = settings?.supportPhone ?? "+998 90 123 45 67"
  const supportTelegram = settings?.supportTelegram ?? "https://t.me/tindy_support"
  const supportEmail = settings?.supportEmail ?? "support@tindy.uz"
  const phoneHref = `tel:${supportPhone.replace(/[^\d+]/g, "")}`

  return (
    <footer className="relative isolate overflow-hidden bg-inverse text-inverse-foreground">
      <NoiseTexture className="mix-blend-overlay" patternAlpha={0.26} />

      <div className="page-container relative z-10 grid gap-12 pt-16 pb-10 sm:pt-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-lg font-display text-xl font-semibold tracking-tight"
          >
            <Logo className="h-8 w-auto" />
            {brandName}
          </Link>

          <p className="mt-6 max-w-md font-serif text-lg leading-snug text-inverse-foreground/75">
            Образовательная платформа видеокурсов с тестами и верифицируемыми
            сертификатами. Чтобы получить доступ к курсу, позвоните нам или
            напишите в Telegram:
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2.5 rounded-full bg-highlight px-5 py-2.5 text-sm font-medium text-inverse transition-colors hover:bg-highlight/85"
            >
              <Phone className="size-4" />
              {supportPhone}
            </a>
            <a
              href={supportTelegram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-inverse-foreground/15 bg-inverse-foreground/6 px-5 py-2.5 text-sm font-medium text-inverse-foreground transition-colors hover:bg-inverse-foreground/12"
            >
              <Send className="size-4" />
              Telegram-поддержка
            </a>
          </div>

          <p className="mt-4 text-xs text-inverse-foreground/50">
            Онлайн-оплата через Payme находится в разработке. Почта:{" "}
            <a
              href={`mailto:${supportEmail}`}
              className="underline decoration-inverse-foreground/30 underline-offset-4 hover:text-inverse-foreground"
            >
              {supportEmail}
            </a>
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
          <div>
            <h3 className="text-sm font-medium text-inverse-foreground">
              Навигация
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-inverse-foreground/65">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Главная
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Каталог курсов
                </Link>
              </li>
              <li>
                <Link
                  to="/account"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Личный кабинет
                </Link>
              </li>
              <li>
                <Link
                  to="/account/certificates"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Мои сертификаты
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-inverse-foreground">
              Покупка и доступ
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-inverse-foreground/65">
              <li>
                <a
                  href={phoneHref}
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Тел.: {supportPhone}
                </a>
              </li>
              <li>
                <a
                  href={supportTelegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  Написать в Telegram
                </a>
              </li>
              <li>
                <span className="text-inverse-foreground/45">
                  Именной сертификат после курса
                </span>
              </li>
              <li>
                <span className="text-inverse-foreground/45">
                  Payme — скоро
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="page-container relative z-10 flex flex-col gap-3 border-t border-inverse-foreground/10 py-6 text-sm text-inverse-foreground/50 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <p>
            {brandName} © {new Date().getFullYear()} Все права защищены.
          </p>
          <Link
            to="/privacy"
            className="transition-colors hover:text-inverse-foreground"
          >
            Политика конфиденциальности
          </Link>
          <Link
            to="/terms"
            className="transition-colors hover:text-inverse-foreground"
          >
            Пользовательское соглашение
          </Link>
        </div>
        <p>Телефон для подключения курсов: {supportPhone}</p>
      </div>
    </footer>
  )
}

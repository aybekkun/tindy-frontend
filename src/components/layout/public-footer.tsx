import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Phone, Send } from "lucide-react"

import { NoiseTexture } from "@/components/magicui/noise-texture"
import { Logo } from "@/components/shared/logo"
import { useTranslation } from "@/hooks/use-translation"
import { getSiteSettingsOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export function PublicFooter() {
  const { t } = useTranslation()
  const settingsQuery = useQuery({
    ...getSiteSettingsOptions(),
    staleTime: 5 * 60 * 1000,
  })

  const settings = settingsQuery.data?.data
  const brandName = settings?.brandName ?? "Tindy"
  const supportPhone = settings?.supportPhone ?? "+998 91 380 96 26"
  const supportTelegram = settings?.supportTelegram ?? "https://t.me/aybekkun"
  const supportEmail = settings?.supportEmail ?? "amanbayaybek@gmail.com"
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
            {t("footer.description")}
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
              {t("footer.telegramSupport")}
            </a>
          </div>

          <p className="mt-4 text-xs text-inverse-foreground/50">
            {t("footer.emailLabel")}{" "}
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
              {t("footer.navTitle")}
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-inverse-foreground/65">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("header.home")}
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("header.catalog")}
                </Link>
              </li>
              <li>
                <Link
                  to="/tools"
                  preload={false}
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("header.tools")}
                </Link>
              </li>
              <li>
                <Link
                  to="/account"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("landing.hero.accountCta")}
                </Link>
              </li>
              <li>
                <Link
                  to="/account/certificates"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("footer.myCertificates")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-inverse-foreground">
              {t("footer.purchaseTitle")}
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-inverse-foreground/65">
              <li>
                <a
                  href={phoneHref}
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("footer.phonePrefix")} {supportPhone}
                </a>
              </li>
              <li>
                <a
                  href={supportTelegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("footer.writeTelegram")}
                </a>
              </li>
              <li>
                <span className="text-inverse-foreground/45">
                  {t("footer.personalCert")}
                </span>
              </li>
              <li>
                <a
                  href="https://github.com/aybekkun/tindy-frontend"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-inverse-foreground"
                >
                  {t("footer.sourceCode")}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="page-container relative z-10 flex flex-col gap-3 border-t border-inverse-foreground/10 py-6 text-sm text-inverse-foreground/50 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <p>
            {brandName} © {new Date().getFullYear()} {t("footer.rights")}
          </p>
          <Link
            to="/privacy"
            className="transition-colors hover:text-inverse-foreground"
          >
            {t("footer.privacy")}
          </Link>
          <Link
            to="/terms"
            className="transition-colors hover:text-inverse-foreground"
          >
            {t("footer.terms")}
          </Link>
        </div>
        <p>
          {t("footer.connectPhone")} {supportPhone}
        </p>
      </div>
    </footer>
  )
}

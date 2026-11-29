import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"

export const Route = createFileRoute("/_public/privacy")({
  component: PrivacyPage,
})

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Seo
        title="Политика конфиденциальности — Tindy"
        description="Порядок сбора, хранения и защиты персональных данных пользователей платформы Tindy."
      />

      <article className="space-y-6 text-sm leading-7 text-foreground/90">
        <header className="space-y-2 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Политика конфиденциальности
          </h1>
          <p className="text-xs text-muted-foreground">
            Платформа онлайн-обучения Tindy (tindy.uz)
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Какие данные мы собираем
          </h2>
          <p>
            При регистрации и использовании платформы Tindy мы можем обрабатывать
            следующие данные:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              номер телефона (при регистрации, входе по паролю или через
              Telegram-бота);
            </li>
            <li>
              адрес электронной почты (email), имя и ссылку на фотографию
              профиля — при входе через Google OAuth 2.0;
            </li>
            <li>
              идентификатор и имя пользователя Telegram — при привязке аккаунта
              Telegram для подтверждения входа;
            </li>
            <li>
              данные об обучении: зачисление на курсы, прогресс по урокам,
              результаты тестов и выданные сертификаты;
            </li>
            <li>
              технические сведения о сессии (IP-адрес, User-Agent) для
              обеспечения безопасности аккаунта и управления активными
              устройствами.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Использование данных Google OAuth 2.0
          </h2>
          <p>
            При авторизации через Google запрашиваются только базовые данные
            профиля (<code>openid</code>, <code>email</code>,{" "}
            <code>profile</code>). Мы используем подтверждённый email и имя
            исключительно для создания и идентификации учётной записи ученика,
            отображения профиля и выдачи сертификатов. Платформа Tindy не
            получает доступ к вашим письмам, файлам Google Диска или другим
            личным сервисам Google и не передаёт данные третьим лицам в
            рекламных целях.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Цели обработки и файлы cookie
          </h2>
          <p>
            Персональные данные используются для предоставления доступа к
            учебным материалам, проверки знаний, формирования сертификатов,
            связи со службой поддержки и защиты от несанкционированного доступа.
          </p>
          <p>
            Для поддержания сессии авторизации и защиты от CSRF-атак
            используются технические <code>HttpOnly</code> cookie-файлы. Мы не
            используем рекламные трекеры сторонних сетей.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            4. Хранение и удаление данных
          </h2>
          <p>
            Вы можете просматривать, редактировать данные профиля и завершать
            активные сессии в разделе настроек личного кабинета. Для удаления
            учётной записи или отзыва согласия на обработку персональных данных
            обратитесь в службу поддержки платформы через контактные каналы на
            сайте tindy.uz.
          </p>
        </section>
      </article>
    </div>
  )
}

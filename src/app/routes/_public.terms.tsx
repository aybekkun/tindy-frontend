import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"

export const Route = createFileRoute("/_public/terms")({
  component: TermsPage,
})

function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Seo
        title="Пользовательское соглашение — Tindy"
        description="Условия использования образовательной платформы Tindy."
      />

      <article className="space-y-6 text-sm leading-7 text-foreground/90">
        <header className="space-y-2 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Пользовательское соглашение
          </h1>
          <p className="text-xs text-muted-foreground">
            Платформа онлайн-обучения Tindy (tindy.uz)
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Общие положения
          </h2>
          <p>
            Настоящее соглашение регулирует порядок использования
            образовательной платформы Tindy. Регистрируясь на сайте, включая
            вход через Telegram или Google, пользователь подтверждает согласие с
            данными условиями.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Учётная запись и безопасность
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Учётная запись предназначена для индивидуального использования.
              Передача доступа к аккаунту или приобретённым курсам третьим лицам
              не допускается.
            </li>
            <li>
              Пользователь несёт ответственность за сохранность своих средств
              аутентификации (пароля, доступа к Telegram-аккаунту и Google
              почте).
            </li>
            <li>
              Администрация платформы вправе ограничить или приостановить доступ
              при нарушении правил платформы или попытках вмешательства в её
              работу.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Доступ к курсам и материалы
          </h2>
          <p>
            После зачисления на курс пользователю предоставляется доступ к
            соответствующим урокам, тестам и учебным файлам. Все видеоматериалы,
            тексты и методические пособия защищены авторским правом; их
            копирование, распространение или публикация в открытом доступе без
            разрешения правообладателя запрещены.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            4. Сертификаты и оплата
          </h2>
          <p>
            Сертификат об окончании курса формируется автоматически после
            выполнения всех обязательных уроков и успешного прохождения
            предусмотренных тестов. Порядок оплаты и зачисления на платные курсы
            определяется тарифами, указанными на странице соответствующего курса.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            5. Изменение условий и контакты
          </h2>
          <p>
            Платформа может обновлять настоящее соглашение по мере развития
            сервиса. По всем вопросам, связанным с обучением, оплатой или работой
            учётной записи, пользователь может обратиться в службу поддержки на
            сайте tindy.uz.
          </p>
        </section>
      </article>
    </div>
  )
}

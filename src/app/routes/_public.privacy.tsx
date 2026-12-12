import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { useTranslation } from "@/hooks/use-translation"
import type { AppLang } from "@/lib/i18n"

export const Route = createFileRoute("/_public/privacy")({
  component: PrivacyPage,
})

const PRIVACY_CONTENT: Record<
  AppLang,
  {
    seoTitle: string
    seoDesc: string
    title: string
    subtitle: string
    s1Title: string
    s1Intro: string
    s1Items: string[]
    s2Title: string
    s2Before: string
    s2After: string
    s3Title: string
    s3P1: string
    s3P2Before: string
    s3P2After: string
    s4Title: string
    s4Body: string
  }
> = {
  ru: {
    seoTitle: "Политика конфиденциальности — Tindy",
    seoDesc:
      "Порядок сбора, хранения и защиты персональных данных пользователей платформы Tindy.",
    title: "Политика конфиденциальности",
    subtitle: "Платформа онлайн-обучения Tindy (tindy.uz)",
    s1Title: "1. Какие данные мы собираем",
    s1Intro:
      "При регистрации и использовании платформы Tindy мы можем обрабатывать следующие данные:",
    s1Items: [
      "номер телефона (при регистрации, входе по паролю или через Telegram-бота);",
      "адрес электронной почты (email), имя и ссылку на фотографию профиля — при входе через Google OAuth 2.0;",
      "идентификатор и имя пользователя Telegram — при привязке аккаунта Telegram для подтверждения входа;",
      "данные об обучении: зачисление на курсы, прогресс по урокам, результаты тестов и выданные сертификаты;",
      "технические сведения о сессии (IP-адрес, User-Agent) для обеспечения безопасности аккаунта и управления активными устройствами.",
    ],
    s2Title: "2. Использование данных Google OAuth 2.0",
    s2Before: "При авторизации через Google запрашиваются только базовые данные профиля (",
    s2After:
      "). Мы используем подтверждённый email и имя исключительно для создания и идентификации учётной записи ученика, отображения профиля и выдачи сертификатов. Платформа Tindy не получает доступ к вашим письмам, файлам Google Диска или другим личным сервисам Google и не передаёт данные третьим лицам в рекламных целях.",
    s3Title: "3. Цели обработки и файлы cookie",
    s3P1: "Персональные данные используются для предоставления доступа к учебным материалам, проверки знаний, формирования сертификатов, связи со службой поддержки и защиты от несанкционированного доступа.",
    s3P2Before:
      "Для поддержания сессии авторизации и защиты от CSRF-атак используются технические ",
    s3P2After:
      " cookie-файлы. Мы не используем рекламные трекеры сторонних сетей.",
    s4Title: "4. Хранение и удаление данных",
    s4Body:
      "Вы можете просматривать, редактировать данные профиля и завершать активные сессии в разделе настроек личного кабинета. Для удаления учётной записи или отзыва согласия на обработку персональных данных обратитесь в службу поддержки платформы через контактные каналы на сайте tindy.uz.",
  },
  uz: {
    seoTitle: "Maxfiylik siyosati — Tindy",
    seoDesc:
      "Tindy platformasi foydalanuvchilarining shaxsiy ma'lumotlarini yig'ish, saqlash va himoya qilish tartibi.",
    title: "Maxfiylik siyosati",
    subtitle: "Tindy onlayn ta'lim platformasi (tindy.uz)",
    s1Title: "1. Qanday ma'lumotlarni yig'amiz",
    s1Intro:
      "Tindy platformasida ro'yxatdan o'tish va undan foydalanishda quyidagi ma'lumotlarni qayta ishlashimiz mumkin:",
    s1Items: [
      "telefon raqami (ro'yxatdan o'tishda, parol bilan yoki Telegram-bot orqali kirishda);",
      "elektron pochta manzili (email), ism va profil rasmi havolasi — Google OAuth 2.0 orqali kirishda;",
      "Telegram identifikatori va foydalanuvchi nomi — kirishni tasdiqlash uchun Telegram akkaunti bog'langanda;",
      "ta'lim ma'lumotlari: kurslarga yozilish, darslar bo'yicha progress, test natijalari va berilgan sertifikatlar;",
      "akkaunt xavfsizligini ta'minlash va faol qurilmalarni boshqarish uchun sessiyaning texnik ma'lumotlari (IP-manzil, User-Agent).",
    ],
    s2Title: "2. Google OAuth 2.0 ma'lumotlaridan foydalanish",
    s2Before: "Google orqali avtorizatsiyada faqat asosiy profil ma'lumotlari (",
    s2After:
      ") so'raladi. Tasdiqlangan email va ism faqat o'quvchi hisobini yaratish va aniqlash, profilni ko'rsatish hamda sertifikatlar berish uchun ishlatiladi. Tindy platformasi xatlaringizga, Google Disk fayllaringizga yoki boshqa shaxsiy Google servislariga kirish huquqiga ega emas va ma'lumotlarni reklama maqsadida uchinchi shaxslarga bermaydi.",
    s3Title: "3. Qayta ishlash maqsadlari va cookie-fayllar",
    s3P1: "Shaxsiy ma'lumotlar o'quv materiallariga kirishni ta'minlash, bilimlarni tekshirish, sertifikatlarni shakllantirish, qo'llab-quvvatlash xizmati bilan bog'lanish va ruxsatsiz kirishdan himoyalash uchun ishlatiladi.",
    s3P2Before:
      "Avtorizatsiya sessiyasini saqlash va CSRF-hujumlardan himoyalanish uchun texnik ",
    s3P2After:
      " cookie-fayllari qo'llaniladi. Biz uchinchi tomon reklama trekerlaridan foydalanmaymiz.",
    s4Title: "4. Ma'lumotlarni saqlash va o'chirish",
    s4Body:
      "Siz shaxsiy kabinet sozlamalari bo'limida profil ma'lumotlarini ko'rishingiz, tahrirlashingiz va faol sessiyalarni yakunlashingiz mumkin. Hisobni o'chirish yoki shaxsiy ma'lumotlarni qayta ishlashga rozilikni bekor qilish uchun tindy.uz saytidagi aloqa kanallari orqali qo'llab-quvvatlash xizmatiga murojaat qiling.",
  },
  qq: {
    seoTitle: "Qupıyalıq siyasatı — Tindy",
    seoDesc:
      "Tindy platforması paydalanıwshılarınıń jeke maǵlıwmatların jıynaw, saqlaw hám qorǵaw tártibi.",
    title: "Qupıyalıq siyasatı",
    subtitle: "Tindy onlayn bilimlendiriw platforması (tindy.uz)",
    s1Title: "1. Qanday maǵlıwmatlardı jıynaymız",
    s1Intro:
      "Tindy platformasında dizimnen ótiw hám onnan paydalanıwda tómendegi maǵlıwmatlardı qayta islewimiz múmkin:",
    s1Items: [
      "telefon nomeri (dizimnen ótiwde, parol menen yamasa Telegram-bot arqalı kiriwde);",
      "elektron poshta mánzili (email), atı hám profil súwreti siltemesi — Google OAuth 2.0 arqalı kiriwde;",
      "Telegram identifikatorı hám paydalanıwshı atı — kiriwdi tastıyıqlaw ushın Telegram akkawntı baylanıstırılǵanda;",
      "oqıw maǵlıwmatları: kurslarǵa jazılıw, sabaqlar boyınsha progress, test nátiyjeleri hám berilgen sertifikatlar;",
      "akkawnt qáwipsizligin támiyinlew hám aktiv qurılmalardı basqarıw ushın sessiyanıń texnikalıq maǵlıwmatları (IP-mánzil, User-Agent).",
    ],
    s2Title: "2. Google OAuth 2.0 maǵlıwmatlarınan paydalanıw",
    s2Before: "Google arqalı avtorizaciyada tek tiykarǵı profil maǵlıwmatları (",
    s2After:
      ") soraladı. Tastıyıqlanǵan email hám atı tek oqıwshı esabın jaratıw hám anıqlaw, profildi kórsetiw hám sertifikatlar beriw ushın qollanıladı. Tindy platforması xatlarıńızǵa, Google Disk fayllarıńızǵa yamasa basqa jeke Google servislerine kire almaydı hám maǵlıwmatlardı reklama maqsetinde úshinshi táreplerge bermeydi.",
    s3Title: "3. Qayta islew maqsetleri hám cookie-fayllar",
    s3P1: "Jeke maǵlıwmatlar oqıw materiallarına kiriwdi támiyinlew, bilimlerdi tekseriw, sertifikatlardı qáliplestiriw, qollap-quwatlaw xızmeti menen baylanısıw hám ruxsatsız kiriwden qorǵaw ushın qollanıladı.",
    s3P2Before:
      "Avtorizaciya sessiyasın saqlaw hám CSRF-hújimlerden qorǵanıw ushın texnikalıq ",
    s3P2After:
      " cookie-faylları qollanıladı. Biz úshinshi tárep reklama trekerlerinen paydalanbaymız.",
    s4Title: "4. Maǵlıwmatlardı saqlaw hám óshiriw",
    s4Body:
      "Siz jeke kabinet sazlamaları bóliminde profil maǵlıwmatların kóriwińiz, ózgertiwińiz hám aktiv sessiyalardı juwmaqlawıńız múmkin. Esaptı óshiriw yamasa jeke maǵlıwmatlardı qayta islewge kelisimdi biykar etiw ushın tindy.uz saytındaǵı baylanıs kanalları arqalı qollap-quwatlaw xızmetine múrájaat etiń.",
  },
}

function PrivacyPage() {
  const { currentLang } = useTranslation()
  const c = PRIVACY_CONTENT[currentLang]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Seo title={c.seoTitle} description={c.seoDesc} />

      <article className="space-y-6 text-sm leading-7 text-foreground/90">
        <header className="space-y-2 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {c.title}
          </h1>
          <p className="text-xs text-muted-foreground">{c.subtitle}</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s1Title}
          </h2>
          <p>{c.s1Intro}</p>
          <ul className="list-disc space-y-1 pl-5">
            {c.s1Items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s2Title}
          </h2>
          <p>
            {c.s2Before}
            <code>openid</code>, <code>email</code>, <code>profile</code>
            {c.s2After}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s3Title}
          </h2>
          <p>{c.s3P1}</p>
          <p>
            {c.s3P2Before}
            <code>HttpOnly</code>
            {c.s3P2After}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s4Title}
          </h2>
          <p>{c.s4Body}</p>
        </section>
      </article>
    </div>
  )
}

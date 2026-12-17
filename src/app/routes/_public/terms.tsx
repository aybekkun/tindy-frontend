import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { useTranslation } from "@/hooks/use-translation"
import type { AppLang } from "@/lib/i18n"

export const Route = createFileRoute("/_public/terms")({
  component: TermsPage,
})

const TERMS_CONTENT: Record<
  AppLang,
  {
    seoTitle: string
    seoDesc: string
    title: string
    subtitle: string
    s1Title: string
    s1Body: string
    s2Title: string
    s2Items: string[]
    s3Title: string
    s3Body: string
    s4Title: string
    s4Body: string
    s5Title: string
    s5Body: string
  }
> = {
  ru: {
    seoTitle: "Пользовательское соглашение — Tindy",
    seoDesc: "Условия использования образовательной платформы Tindy.",
    title: "Пользовательское соглашение",
    subtitle: "Платформа онлайн-обучения Tindy (tindy.uz)",
    s1Title: "1. Общие положения",
    s1Body:
      "Настоящее соглашение регулирует порядок использования образовательной платформы Tindy. Регистрируясь на сайте, включая вход через Telegram или Google, пользователь подтверждает согласие с данными условиями.",
    s2Title: "2. Учётная запись и безопасность",
    s2Items: [
      "Учётная запись предназначена для индивидуального использования. Передача доступа к аккаунту или приобретённым курсам третьим лицам не допускается.",
      "Пользователь несёт ответственность за сохранность своих средств аутентификации (пароля, доступа к Telegram-аккаунту и Google почте).",
      "Администрация платформы вправе ограничить или приостановить доступ при нарушении правил платформы или попытках вмешательства в её работу.",
    ],
    s3Title: "3. Доступ к курсам и материалы",
    s3Body:
      "После зачисления на курс пользователю предоставляется доступ к соответствующим урокам, тестам и учебным файлам. Все видеоматериалы, тексты и методические пособия защищены авторским правом; их копирование, распространение или публикация в открытом доступе без разрешения правообладателя запрещены.",
    s4Title: "4. Сертификаты и оплата",
    s4Body:
      "Сертификат об окончании курса формируется автоматически после выполнения всех обязательных уроков и успешного прохождения предусмотренных тестов. Порядок оплаты и зачисления на платные курсы определяется тарифами, указанными на странице соответствующего курса.",
    s5Title: "5. Изменение условий и контакты",
    s5Body:
      "Платформа может обновлять настоящее соглашение по мере развития сервиса. По всем вопросам, связанным с обучением, оплатой или работой учётной записи, пользователь может обратиться в службу поддержки на сайте tindy.uz.",
  },
  uz: {
    seoTitle: "Foydalanuvchi shartnomasi — Tindy",
    seoDesc: "Tindy ta'lim platformasidan foydalanish shartlari.",
    title: "Foydalanuvchi shartnomasi",
    subtitle: "Tindy onlayn ta'lim platformasi (tindy.uz)",
    s1Title: "1. Umumiy qoidalar",
    s1Body:
      "Ushbu shartnoma Tindy ta'lim platformasidan foydalanish tartibini belgilaydi. Saytda ro'yxatdan o'tish, jumladan Telegram yoki Google orqali kirish orqali foydalanuvchi ushbu shartlarga roziligini tasdiqlaydi.",
    s2Title: "2. Hisob va xavfsizlik",
    s2Items: [
      "Hisob faqat shaxsiy foydalanish uchun mo'ljallangan. Akkauntga yoki sotib olingan kurslarga kirishni uchinchi shaxslarga berishga yo'l qo'yilmaydi.",
      "Foydalanuvchi o'z autentifikatsiya vositalari (parol, Telegram akkaunti va Google pochtasiga kirish) xavfsizligi uchun javobgardir.",
      "Platforma ma'muriyati platforma qoidalari buzilganda yoki uning ishiga aralashishga urinish bo'lganda kirishni cheklash yoki to'xtatib turish huquqiga ega.",
    ],
    s3Title: "3. Kurslarga kirish va materiallar",
    s3Body:
      "Kursga yozilgandan so'ng foydalanuvchiga tegishli darslar, testlar va o'quv fayllariga kirish imkoniyati beriladi. Barcha video materiallar, matnlar va uslubiy qo'llanmalar mualliflik huquqi bilan himoyalangan; ularni huquq egasining ruxsatisiz nusxalash, tarqatish yoki ochiq manbalarda e'lon qilish taqiqlanadi.",
    s4Title: "4. Sertifikatlar va to'lov",
    s4Body:
      "Kursni tugatganlik sertifikati barcha majburiy darslar bajarilgandan va ko'zda tutilgan testlar muvaffaqiyatli topshirilgandan so'ng avtomatik ravishda shakllantiriladi. Pullik kurslarga to'lov va yozilish tartibi tegishli kurs sahifasida ko'rsatilgan tariflar bilan belgilanadi.",
    s5Title: "5. Shartlarni o'zgartirish va aloqa",
    s5Body:
      "Platforma xizmat rivojlanishi bilan ushbu shartnomani yangilashi mumkin. O'qish, to'lov yoki hisob ishi bilan bog'liq barcha savollar bo'yicha foydalanuvchi tindy.uz saytidagi qo'llab-quvvatlash xizmatiga murojaat qilishi mumkin.",
  },
  qq: {
    seoTitle: "Paydalanıwshı kelisimi — Tindy",
    seoDesc: "Tindy bilimlendiriw platformasınan paydalanıw shártleri.",
    title: "Paydalanıwshı kelisimi",
    subtitle: "Tindy onlayn bilimlendiriw platforması (tindy.uz)",
    s1Title: "1. Ulıwma qaǵıydalar",
    s1Body:
      "Bul kelisim Tindy bilimlendiriw platformasınan paydalanıw tártibin belgileydi. Saytta dizimnen ótiw, sonıń ishinde Telegram yamasa Google arqalı kiriw arqalı paydalanıwshı usı shártlerge kelisimin tastıyıqlaydı.",
    s2Title: "2. Esap bet hám qáwipsizlik",
    s2Items: [
      "Esap bet tek jeke paydalanıw ushın arnalǵan. Akkawntqa yamasa satıp alınǵan kurslarǵa kiriwdi úshinshi shaxslarǵa beriwge ruxsat etilmeydi.",
      "Paydalanıwshı óz autentifikaciya qurallarınıń (parol, Telegram akkawntı hám Google poshtasına kiriw) saqlanıwı ushın juwapker.",
      "Platforma administraciyası platforma qaǵıydaları buzılǵanda yamasa onıń jumısına aralaspaqshı bolǵanda kiriwdi sheklew yamasa waqıtsha toqtatıw huqıqına iye.",
    ],
    s3Title: "3. Kurslarǵa kiriw hám materiallar",
    s3Body:
      "Kursqa jazılǵannan soń paydalanıwshıǵa tiyisli sabaqlar, testler hám oqıw fayllarına kiriw beriledi. Barlıq video materiallar, tekstler hám metodikalıq qollanbalar avtorlıq huqıqı menen qorǵalǵan; olardı huqıq iyesiniń ruxsatısız kóshiriw, tarqatıw yamasa ashıq túrde járiyalaw qadaǵan etiledi.",
    s4Title: "4. Sertifikatlar hám tólem",
    s4Body:
      "Kurstı tamamlaǵanlıq sertifikatı barlıq májbúriy sabaqlar orınlanǵannan hám názerde tutılǵan testler tabıslı tapsırılǵannan soń avtomatikalıq túrde qáliplestiriledi. Pullı kurslarǵa tólem hám jazılıw tártibi tiyisli kurs betinde kórsetilgen tarifler menen anıqlanadı.",
    s5Title: "5. Shártlerdi ózgertiw hám baylanıs",
    s5Body:
      "Platforma servis rawajlanıwı menen usı kelisimdi jańalawı múmkin. Oqıw, tólem yamasa esap bet jumısı menen baylanıslı barlıq sorawlar boyınsha paydalanıwshı tindy.uz saytındaǵı qollap-quwatlaw xızmetine múrájaat ete aladı.",
  },
}

function TermsPage() {
  const { currentLang } = useTranslation()
  const c = TERMS_CONTENT[currentLang]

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
          <p>{c.s1Body}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s2Title}
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            {c.s2Items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s3Title}
          </h2>
          <p>{c.s3Body}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s4Title}
          </h2>
          <p>{c.s4Body}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {c.s5Title}
          </h2>
          <p>{c.s5Body}</p>
        </section>
      </article>
    </div>
  )
}

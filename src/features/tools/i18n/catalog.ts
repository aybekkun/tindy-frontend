import type { AppLang } from "@/lib/i18n"

export type ToolCtaVariant = "catalog" | "qr" | "booklet"

export interface ToolsCatalogCopy {
  seo: {
    title: string
    description: string
    keywords: string[]
    collectionName: string
    collectionDesc: string
    breadcrumbHome: string
    breadcrumbTools: string
  }
  eyebrow: string
  heading: string
  subtitle: string
  localBadge: string
  openToolLabel: string
  capabilitiesLabel: (title: string) => string
  backToAllTools: string
  qr: {
    title: string
    category: string
    shortDescription: string
    badges: {
      link: string
      text: string
      wifi: string
      telegram: string
      vcard: string
    }
  }
  booklet: {
    title: string
    category: string
    shortDescription: string
    badges: {
      book: string
      layers: string
      printer: string
      copy: string
      check: string
    }
  }
  cta: {
    coursesButton: string
    telegramButton: string
    variants: Record<
      ToolCtaVariant,
      {
        title: string
        description: string
      }
    >
  }
}

const ruCatalog: ToolsCatalogCopy = {
  seo: {
    title: "Бесплатные инструменты — tindy.uz",
    description:
      "Бесплатные онлайн-инструменты от tindy.uz для учёбы, работы за компьютером и офисных задач: генератор QR-кодов и калькулятор двусторонней печати документов и буклетов.",
    keywords: [
      "инструменты онлайн",
      "генератор QR кода",
      "двусторонняя печать буклетов",
      "компьютерные курсы",
      "tindy.uz",
    ],
    collectionName: "Бесплатные инструменты tindy.uz",
    collectionDesc:
      "Набор автономных браузерных инструментов от платформы обучения IT и работе на компьютере tindy.uz: генератор QR-кодов и помощник двусторонней печати.",
    breadcrumbHome: "Главная",
    breadcrumbTools: "Инструменты",
  },
  eyebrow: "Браузерные утилиты · 100% локально",
  heading: "Полезные инструменты для учёбы и работы",
  subtitle:
    "Автономные мини-приложения, которые работают прямо в вашем браузере. Без регистрации, серверов, очередей и ограничений на скачивание.",
  localBadge: "Работает локально",
  openToolLabel: "Открыть",
  capabilitiesLabel: (title) => `Возможности инструмента ${title}`,
  backToAllTools: "Ко всем инструментам",
  qr: {
    title: "QR-генератор",
    category: "Маркетинг и визитки",
    shortDescription:
      "Создание QR-кодов для сайтов, Wi-Fi сетей, Telegram, контактов vCard и текста со скачиванием в PNG до 2048 px и векторном SVG.",
    badges: {
      link: "Ссылка",
      text: "Текст",
      wifi: "Wi-Fi",
      telegram: "Telegram",
      vcard: "Визитка",
    },
  },
  booklet: {
    title: "Двусторонняя печать и буклеты",
    category: "Печать и документы",
    shortDescription:
      "Расчёт порядка страниц для ручной двусторонней печати на одностороннем принтере: обычные документы A4 (1 стр./лист), буклеты A5 (2 стр./лист) и мини-формат A6 / 4-на-1.",
    badges: {
      book: "Буклет A5 и A6",
      layers: "Тетради",
      printer: "1, 2 или 4 на листе",
      copy: "Копирование строк",
      check: "Контроль проходов",
    },
  },
  cta: {
    coursesButton: "Смотреть курсы",
    telegramButton: "Написать в Telegram",
    variants: {
      catalog: {
        title: "Хотите уверенно работать на компьютере и освоить IT?",
        description:
          "На платформе tindy.uz вас ждут понятные видеокурсы по компьютерной грамотности, офисным программам и современным IT-навыкам — или напишите нам в Telegram, если нужна помощь с выбором обучения.",
      },
      qr: {
        title: "Изучайте компьютер и полезные IT-инструменты на практике",
        description:
          "Осваивайте работу за компьютером, цифровые сервисы и прикладные IT-навыки с нуля на курсах tindy.uz. По всем вопросам об обучении пишите в нашу поддержку в Telegram.",
      },
      booklet: {
        title: "Готовите документы или конспекты к печати?",
        description:
          "Посмотрите каталог видеокурсов tindy.uz по работе с компьютером, Word, PDF и основам IT — или напишите в поддержку в Telegram, если нужен совет по выбору курса.",
      },
    },
  },
}

const uzCatalog: ToolsCatalogCopy = {
  seo: {
    title: "Bepul vositalar — tindy.uz",
    description:
      "O'qish, kompyuterda ishlash va ofis vazifalari uchun tindy.uz bepul onlayn vositalari: QR-kod generatori va bir tomonlama printerda ikki tomonlama chop etish kalkulyatori.",
    keywords: [
      "onlayn vositalar",
      "QR kod generatori",
      "ikki tomonlama chop etish",
      "kompyuter kurslari",
      "tindy.uz",
    ],
    collectionName: "tindy.uz bepul vositalari",
    collectionDesc:
      "IT va kompyuter savodxonligi ta'lim platformasi tindy.uz ning avtonom brauzer vositalari to'plami: QR-kod generatori va chop etish yordamchisi.",
    breadcrumbHome: "Bosh sahifa",
    breadcrumbTools: "Asboblar",
  },
  eyebrow: "Brauzer utilitalari · 100% lokal",
  heading: "O'qish va ish uchun foydali vositalar",
  subtitle:
    "To'g'ridan-to'g'ri brauzeringizda ishlaydigan avtonom mini-ilovalar. Ro'yxatdan o'tishsiz, serversiz, navbatlarsiz va yuklab olish cheklovlarisiz.",
  localBadge: "Lokal ishlaydi",
  openToolLabel: "Ochish",
  capabilitiesLabel: (title) => `${title} vositasi imkoniyatlari`,
  backToAllTools: "Barcha vositalarga",
  qr: {
    title: "QR-generator",
    category: "Marketing va vizitkalar",
    shortDescription:
      "Saytlar, Wi-Fi tarmoqlari, Telegram, vCard kontaktlari va matn uchun QR-kodlarni 2048 px gacha PNG va vektor SVG formatida yaratish.",
    badges: {
      link: "Havola",
      text: "Matn",
      wifi: "Wi-Fi",
      telegram: "Telegram",
      vcard: "Vizitka",
    },
  },
  booklet: {
    title: "Ikki tomonlama chop etish va bukletlar",
    category: "Chop etish va hujjatlar",
    shortDescription:
      "Bir tomonlama printerda qo'lda ikki tomonlama chop etish uchun sahifalar tartibini hisoblash: oddiy A4 hujjatlar (1 sahifa), A5 bukletlar (2 sahifa) va mini A6 / 4-tadan-1.",
    badges: {
      book: "A5 va A6 buklet",
      layers: "Daftarlar",
      printer: "1, 2 yoki 4 sahifa",
      copy: "Qatorlarni nusxalash",
      check: "Bosqichlar nazorati",
    },
  },
  cta: {
    coursesButton: "Kurslarni ko'rish",
    telegramButton: "Telegram'da yozish",
    variants: {
      catalog: {
        title: "Kompyuterda ishonchli ishlash va IT sohasini o'rganishni xohlaysizmi?",
        description:
          "tindy.uz platformasida kompyuter savodxonligi, ofis dasturlari va zamonaviy IT ko'nikmalari bo'yicha tushunarli video kurslar kutmoqda — savollaringiz bo'lsa, Telegram qo'llab-quvvatlashga yozing.",
      },
      qr: {
        title: "Kompyuter va foydali IT-vositalarni amaliyotda o'zlashtiring",
        description:
          "tindy.uz kurslarida kompyuterda ishlash, raqamli xizmatlar va amaliy IT ko'nikmalarini noldan o'rganing. Ta'lim bo'yicha barcha savollar uchun Telegram'ga yozing.",
      },
      booklet: {
        title: "Hujjatlar yoki konspektlarni chop etishga tayyorlayapsizmi?",
        description:
          "Kompyuter, Word, PDF va IT asoslari bo'yicha tindy.uz video kurslari katalogini ko'ring yoki kurs tanlash uchun Telegram'ga murojaat qiling.",
      },
    },
  },
}

const qqCatalog: ToolsCatalogCopy = {
  seo: {
    title: "Biypul ásbaplar — tindy.uz",
    description:
      "Oqıw, kompyuterde islew hám ofis tapsırmaları ushın tindy.uz biypul onlayn ásbapları: QR-kod generatorı hám bir tárepleme printerde eki tárepleme basıp shıǵarıw kalkulyatorı.",
    keywords: [
      "onlayn ásbaplar",
      "QR kod generatorı",
      "eki tárepleme basıp shıǵarıw",
      "kompyuter kursları",
      "tindy.uz",
    ],
    collectionName: "tindy.uz biypul ásbapları",
    collectionDesc:
      "IT hám kompyuter sawatlılıǵı bilimlendiriw platforması tindy.uz dıń avtonom brauzer ásbapları toplamı: QR-kod generatorı hám basıp shıǵarıw járdemshisi.",
    breadcrumbHome: "Bas bet",
    breadcrumbTools: "Ásbaplar",
  },
  eyebrow: "Brauzer utilitaları · 100% lokal",
  heading: "Oqıw hám jumıs ushın paydalı ásbaplar",
  subtitle:
    "Tuwrıdan-tuwrı brauzerińizde isleytuǵın avtonom mini-qosımshalar. Dizimnen ótiwsiz, serversiz, gezeklersiz hám júklep alıw sheklewlerisiz.",
  localBadge: "Lokal isleydi",
  openToolLabel: "Ashıw",
  capabilitiesLabel: (title) => `${title} ásbabı múmkinshilikleri`,
  backToAllTools: "Barlıq ásbaplarǵa",
  qr: {
    title: "QR-generator",
    category: "Marketing hám vizitkalar",
    shortDescription:
      "Saytlar, Wi-Fi tarmaqları, Telegram, vCard kontaktları hám tekst ushın QR-kodlardı 2048 px shekem PNG hám vektor SVG formatında jaratıw.",
    badges: {
      link: "Silteme",
      text: "Tekst",
      wifi: "Wi-Fi",
      telegram: "Telegram",
      vcard: "Vizitka",
    },
  },
  booklet: {
    title: "Eki tárepleme basıp shıǵarıw hám bukletler",
    category: "Basıp shıǵarıw hám hújjetler",
    shortDescription:
      "Bir tárepleme printerde qolda eki tárepleme basıp shıǵarıw ushın betler tártibin esaplaw: ápiwayı A4 hújjetler (1 bet), A5 bukletler (2 bet) hám mini A6 / 4-ten-1.",
    badges: {
      book: "A5 hám A6 buklet",
      layers: "Dápterler",
      printer: "1, 2 yamasa 4 bet",
      copy: "Qatarlardı kóshiriw",
      check: "Basqıshlar baqlawı",
    },
  },
  cta: {
    coursesButton: "Kurslardı kóriw",
    telegramButton: "Telegram arqalı jazıw",
    variants: {
      catalog: {
        title: "Kompyuterde isenimli islewdi hám IT tarawın úyrengińiz kele me?",
        description:
          "tindy.uz platformasında kompyuter sawatlılıǵı, ofis baǵdarlamaları hám zamanagóy IT kónlikpeleri boyınsha túsinikli video kurslar bar — sorawlarıńız bolsa, Telegram qollap-quwatlawǵa jazıń.",
      },
      qr: {
        title: "Kompyuter hám paydalı IT-ásbaplardı ámeliyatta ózlestiriń",
        description:
          "tindy.uz kurslarında kompyuterde islew, sanlı xızmetler hám ámeliy IT kónlikpelerin nólden úyreniń. Oqıw boyınsha barlıq sorawlar ushın Telegramǵa jazıń.",
      },
      booklet: {
        title: "Hújjetler yamasa konspektlerdi basıp shıǵarıwǵa tayarlap atırsız ba?",
        description:
          "Kompyuter, Word, PDF hám IT tiykarları boyınsha tindy.uz video kursları katalogın kóriń yamasa kurs tańlaw ushın Telegramǵa xabarlasıń.",
      },
    },
  },
}

const CATALOG_COPY: Record<AppLang, ToolsCatalogCopy> = {
  ru: ruCatalog,
  uz: uzCatalog,
  qq: qqCatalog,
}

export function getToolsCatalogCopy(lang: AppLang): ToolsCatalogCopy {
  return CATALOG_COPY[lang] ?? ruCatalog
}

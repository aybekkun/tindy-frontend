import type { ToolSeoFaqItem } from "@/features/tools/components/tool-seo-guide"
import type { AppLang } from "@/lib/i18n"

export interface QrGeneratorCopy {
  seo: {
    title: string
    description: string
    keywords: string[]
    appName: string
    featureList: string[]
  }
  header: {
    badge: string
    title: string
    subtitle: string
  }
  tabs: {
    url: string
    text: string
    wifi: string
    contact: string
    vcard: string
  }
  forms: {
    urlLabel: string
    urlPlaceholder: string
    textLabel: string
    textPlaceholder: string
    wifiSsidLabel: string
    wifiSsidPlaceholder: string
    wifiEncryptionLabel: string
    wifiEncryptionWpa: string
    wifiEncryptionWep: string
    wifiEncryptionOpen: string
    wifiPasswordLabel: string
    wifiPasswordPlaceholder: string
    wifiHiddenLabel: string
    contactChannelLabel: string
    contactChannelTelegram: string
    contactChannelPhone: string
    contactChannelWhatsapp: string
    contactUsernameLabel: string
    contactPhoneLabel: string
    contactTelegramPlaceholder: string
    contactPhonePlaceholder: string
    vcardNameLabel: string
    vcardNamePlaceholder: string
    vcardPhoneLabel: string
    vcardPhonePlaceholder: string
    vcardOrgLabel: string
    vcardOrgPlaceholder: string
    vcardTitleLabel: string
    vcardTitlePlaceholder: string
    vcardEmailLabel: string
    vcardEmailPlaceholder: string
    vcardSiteLabel: string
    vcardSitePlaceholder: string
  }
  payloadHints: {
    urlEmpty: string
    urlValid: string
    textEmpty: string
    textLength: (len: number) => string
    wifiEmpty: string
    wifiValid: string
    contactEmpty: string
    contactTelegram: (handle: string) => string
    contactWhatsappEmpty: string
    contactWhatsapp: (digits: string) => string
    contactPhoneEmpty: string
    contactPhone: (phone: string) => string
    vcardEmpty: string
    vcardValid: string
  }
  renderer: {
    limitExceeded: string
    svgAriaLabel: string
  }
  style: {
    heading: string
    contrastLabel: (ratio: string) => string
    contrastLow: string
    contrastGood: string
    presets: {
      classic: string
      brand: string
      inverted: string
    }
    fgColorLabel: string
    fgColorAria: string
    fgColorHexAria: string
    bgColorLabel: string
    bgColorAria: string
    bgColorHexAria: string
    dotStyleLabel: string
    dotSquare: string
    dotRounded: string
    ecLevelLabel: string
    exportSizeLabel: string
    marginLabel: string
    marginAria: string
    marginUnits: (count: number) => string
    logoTitle: string
    logoSubtitle: string
    logoChoose: string
    logoReplace: string
    logoRemoveAria: string
    logoFileLabel: (name: string) => string
    logoSizeLabel: (pct: number) => string
    logoSizeAria: string
    logoTooLarge: string
    logoReadFailed: string
    logoReadError: string
  }
  preview: {
    title: string
    modulesCount: (size: number) => string
    waitingInput: string
    emptyPrompt: string
    downloadPng: (size: number) => string
    downloadSvg: string
    copyButton: string
    statusPngDownloaded: (size: number) => string
    statusPngError: string
    statusSvgDownloaded: string
    statusCopyUnsupported: string
    statusCopied: string
    statusCopyFailed: string
    privacyNote: string
  }
  guide: {
    title: string
    description: string
    faqs: ToolSeoFaqItem[]
  }
}

const ruQr: QrGeneratorCopy = {
  seo: {
    title: "Бесплатный QR-генератор онлайн",
    description:
      "Создайте QR-код бесплатно и без регистрации для ссылки, Wi-Fi, Telegram, текста или визитки vCard. Настройка цвета, логотипа и экспорт в PNG до 2048 px и SVG.",
    keywords: [
      "генератор QR кода бесплатно",
      "создать QR код онлайн",
      "скачать QR код PNG SVG",
      "QR код для Wi-Fi",
      "QR код визитка vCard",
      "QR код с логотипом",
      "tindy.uz",
    ],
    appName: "Бесплатный генератор QR-кодов tindy.uz",
    featureList: [
      "Генерация QR для URL, текста, Wi-Fi, Telegram, телефона и vCard",
      "Настройка цветов и контроль контрастности",
      "Добавление логотипа локально в браузере",
      "Экспорт в PNG (512, 1024, 2048 px) и векторный SVG",
    ],
  },
  header: {
    badge: "Локальная генерация · PNG и SVG",
    title: "Бесплатный QR-генератор",
    subtitle:
      "Создайте QR-код для ссылки, Wi-Fi, Telegram или визитки vCard и скачайте в PNG или SVG без регистрации.",
  },
  tabs: {
    url: "Ссылка",
    text: "Текст",
    wifi: "Wi-Fi",
    contact: "Связь",
    vcard: "Визитка",
  },
  forms: {
    urlLabel: "Адрес сайта или страницы",
    urlPlaceholder: "https://tindy.uz",
    textLabel: "Произвольный текст",
    textPlaceholder: "Промокод, номер заказа, инструкция или заметка",
    wifiSsidLabel: "Название сети (SSID)",
    wifiSsidPlaceholder: "Office_Guest",
    wifiEncryptionLabel: "Тип защиты",
    wifiEncryptionWpa: "WPA / WPA2 / WPA3",
    wifiEncryptionWep: "WEP",
    wifiEncryptionOpen: "Без пароля (Открытая)",
    wifiPasswordLabel: "Пароль сети",
    wifiPasswordPlaceholder: "Введите пароль от Wi-Fi",
    wifiHiddenLabel: "Скрытая сеть (SSID не транслируется)",
    contactChannelLabel: "Канал связи",
    contactChannelTelegram: "Telegram",
    contactChannelPhone: "Звонок по телефону",
    contactChannelWhatsapp: "WhatsApp",
    contactUsernameLabel: "Имя пользователя Telegram",
    contactPhoneLabel: "Номер телефона",
    contactTelegramPlaceholder: "@tindy_uz",
    contactPhonePlaceholder: "+998 91 380-96-26",
    vcardNameLabel: "Имя и фамилия",
    vcardNamePlaceholder: "Имя Фамилия",
    vcardPhoneLabel: "Телефон",
    vcardPhonePlaceholder: "+998 91 380-96-26",
    vcardOrgLabel: "Компания",
    vcardOrgPlaceholder: "Название компании",
    vcardTitleLabel: "Должность",
    vcardTitlePlaceholder: "Руководитель / Разработчик",
    vcardEmailLabel: "Email",
    vcardEmailPlaceholder: "hello@tindy.uz",
    vcardSiteLabel: "Сайт",
    vcardSitePlaceholder: "https://tindy.uz",
  },
  payloadHints: {
    urlEmpty: "Введите адрес сайта, например https://tindy.uz.",
    urlValid: "Кодируется прямая веб-ссылка.",
    textEmpty: "Введите текст, промокод или заметку.",
    textLength: (len) => `Длина текста: ${len} симв.`,
    wifiEmpty: "Укажите имя Wi-Fi сети (SSID).",
    wifiValid:
      "Камера смартфона предложит подключиться к Wi-Fi автоматически.",
    contactEmpty: "Укажите username или номер телефона.",
    contactTelegram: (handle) => `Ссылка откроет профиль Telegram @${handle}.`,
    contactWhatsappEmpty: "Введите номер телефона в международном формате.",
    contactWhatsapp: (digits) => `Откроет чат WhatsApp для +${digits}.`,
    contactPhoneEmpty: "Введите корректный номер телефона.",
    contactPhone: (phone) => `Смартфон предложит позвонить на ${phone}.`,
    vcardEmpty: "Заполните хотя бы имя, телефон или email для визитки.",
    vcardValid: "Смартфон сохранит карточку контакта в адресную книгу.",
  },
  renderer: {
    limitExceeded:
      "Объём данных превышает лимит для выбранного уровня коррекции ошибок. Уменьшите текст или выберите уровень L/M.",
    svgAriaLabel: "Сгенерированный QR-код",
  },
  style: {
    heading: "Оформление и параметры экспорта",
    contrastLabel: (ratio) => `Контраст ${ratio}:1`,
    contrastLow: "(слабо читается)",
    contrastGood: "(надёжно)",
    presets: {
      classic: "Классический",
      brand: "Синий Tindy",
      inverted: "Инверсный тёмный",
    },
    fgColorLabel: "Цвет кода",
    fgColorAria: "Выбрать цвет модулей QR-кода",
    fgColorHexAria: "HEX цвет модулей QR-кода",
    bgColorLabel: "Цвет фона",
    bgColorAria: "Выбрать цвет фона QR-кода",
    bgColorHexAria: "HEX цвет фона QR-кода",
    dotStyleLabel: "Форма точек",
    dotSquare: "Квадратные модули",
    dotRounded: "Скруглённые точки",
    ecLevelLabel: "Коррекция ошибок",
    exportSizeLabel: "Размер PNG",
    marginLabel: "Отступ поля вокруг кода",
    marginAria: "Отступ поля вокруг QR-кода",
    marginUnits: (count) => `${count} модул.`,
    logoTitle: "Логотип в центре (по желанию)",
    logoSubtitle:
      "PNG, JPG или SVG до 2 МБ. Коррекция автоматически ставится на H.",
    logoChoose: "Выбрать файл",
    logoReplace: "Заменить",
    logoRemoveAria: "Удалить логотип",
    logoFileLabel: (name) => `Файл: ${name}`,
    logoSizeLabel: (pct) => `Размер: ${pct}%`,
    logoSizeAria: "Размер логотипа в центре QR-кода",
    logoTooLarge:
      "Файл логотипа больше 2 МБ. Выберите более лёгкое изображение.",
    logoReadFailed: "Не удалось прочитать изображение.",
    logoReadError: "Ошибка чтения локального файла.",
  },
  preview: {
    title: "Предпросмотр",
    modulesCount: (size) => `${size}x${size} модулей`,
    waitingInput: "Ожидание ввода",
    emptyPrompt: "Заполните данные слева, чтобы сформировать QR-код.",
    downloadPng: (size) => `Скачать PNG (${size} px)`,
    downloadSvg: "Скачать SVG",
    copyButton: "Копировать",
    statusPngDownloaded: (size) => `PNG-файл (${size}x${size} px) скачан.`,
    statusPngError:
      "Не удалось сформировать PNG. Проверьте логотип или цвета.",
    statusSvgDownloaded: "Векторный SVG-файл скачан.",
    statusCopyUnsupported:
      "Ваш браузер не поддерживает копирование изображений. Используйте скачивание PNG.",
    statusCopied: "QR-код скопирован в буфер обмена как PNG.",
    statusCopyFailed: "Не удалось скопировать в буфер. Нажмите «Скачать PNG».",
    privacyNote:
      "Генерация выполняется локально в вашем браузере. Ссылки, пароли от Wi-Fi и загруженные логотипы никуда не отправляются.",
  },
  guide: {
    title: "Как получить QR-код, который безошибочно сканируется",
    description:
      "Бесплатный генератор подходит для визиток, учебных материалов, меню, подключения гостей к офисному Wi-Fi и быстрого перехода в Telegram. Векторный формат SVG масштабируется до любого размера без потери чёткости для типографии, а PNG до 2048 px готов для презентаций и соцсетей.",
    faqs: [
      {
        q: "Какой уровень коррекции ошибок выбрать?",
        a: "Для чистых ссылок без логотипа достаточно M (15%). Если вы добавляете логотип в центр или печатаете наклейку для улицы, используйте H (30%), чтобы код считывался даже при частичном перекрытии.",
      },
      {
        q: "Почему важен контраст между фоном и точками?",
        a: "Камеры смартфонов распознают код по разнице яркости. Тёмный код на светлом фоне с контрастом выше 4.5:1 считывается быстрее всего при слабом освещении.",
      },
      {
        q: "Сколько действует созданный QR-код?",
        a: "Код статический и содержит ваши данные напрямую, поэтому он работает бессрочно и не зависит от сторонних сервисов редиректа.",
      },
    ],
  },
}

const uzQr: QrGeneratorCopy = {
  seo: {
    title: "Bepul onlayn QR-generator",
    description:
      "Havola, Wi-Fi, Telegram, matn yoki vCard vizitka uchun ro'yxatdan o'tmasdan bepul QR-kod yarating. Rang va logotip sozlamalari, 2048 px gacha PNG va SVG eksporti.",
    keywords: [
      "bepul QR kod generatori",
      "onlayn QR kod yaratish",
      "QR kod yuklab olish PNG SVG",
      "Wi-Fi uchun QR kod",
      "vCard vizitka QR kod",
      "tindy.uz",
    ],
    appName: "tindy.uz bepul QR-kod generatori",
    featureList: [
      "URL, matn, Wi-Fi, Telegram, telefon va vCard uchun QR yaratish",
      "Ranglarni sozlash va kontrast nazorati",
      "Brauzerda lokal logotip qo'shish",
      "PNG (512, 1024, 2048 px) va vektor SVG eksporti",
    ],
  },
  header: {
    badge: "Lokal generatsiya · PNG va SVG",
    title: "Bepul QR-generator",
    subtitle:
      "Havola, Wi-Fi, Telegram yoki vCard vizitka uchun QR-kod yarating va ro'yxatdan o'tmasdan PNG yoki SVG formatida yuklab oling.",
  },
  tabs: {
    url: "Havola",
    text: "Matn",
    wifi: "Wi-Fi",
    contact: "Aloqa",
    vcard: "Vizitka",
  },
  forms: {
    urlLabel: "Sayt yoki sahifa manzili",
    urlPlaceholder: "https://tindy.uz",
    textLabel: "Ixtiyoriy matn",
    textPlaceholder: "Promokod, buyurtma raqami, ko'rsatma yoki eslatma",
    wifiSsidLabel: "Tarmoq nomi (SSID)",
    wifiSsidPlaceholder: "Office_Guest",
    wifiEncryptionLabel: "Himoya turi",
    wifiEncryptionWpa: "WPA / WPA2 / WPA3",
    wifiEncryptionWep: "WEP",
    wifiEncryptionOpen: "Parolsiz (Ochiq)",
    wifiPasswordLabel: "Tarmoq paroli",
    wifiPasswordPlaceholder: "Wi-Fi parolini kiriting",
    wifiHiddenLabel: "Yashirin tarmoq (SSID ko'rinmaydi)",
    contactChannelLabel: "Aloqa kanali",
    contactChannelTelegram: "Telegram",
    contactChannelPhone: "Telefon qo'ng'irog'i",
    contactChannelWhatsapp: "WhatsApp",
    contactUsernameLabel: "Telegram foydalanuvchi nomi",
    contactPhoneLabel: "Telefon raqami",
    contactTelegramPlaceholder: "@tindy_uz",
    contactPhonePlaceholder: "+998 91 380-96-26",
    vcardNameLabel: "Ism va familiya",
    vcardNamePlaceholder: "Ism Familiya",
    vcardPhoneLabel: "Telefon",
    vcardPhonePlaceholder: "+998 91 380-96-26",
    vcardOrgLabel: "Kompaniya",
    vcardOrgPlaceholder: "Kompaniya nomi",
    vcardTitleLabel: "Lavozim",
    vcardTitlePlaceholder: "Rahbar / Dasturchi",
    vcardEmailLabel: "Email",
    vcardEmailPlaceholder: "hello@tindy.uz",
    vcardSiteLabel: "Sayt",
    vcardSitePlaceholder: "https://tindy.uz",
  },
  payloadHints: {
    urlEmpty: "Sayt manzilini kiriting, masalan https://tindy.uz.",
    urlValid: "To'g'ridan-to'g'ri veb-havola kodlanmoqda.",
    textEmpty: "Matn, promokod yoki eslatmani kiriting.",
    textLength: (len) => `Matn uzunligi: ${len} belgi.`,
    wifiEmpty: "Wi-Fi tarmog'i nomini (SSID) kiriting.",
    wifiValid:
      "Smartfon kamerasi Wi-Fi tarmog'iga avtomatik ulanishni taklif qiladi.",
    contactEmpty: "Username yoki telefon raqamini kiriting.",
    contactTelegram: (handle) =>
      `Havola Telegram @${handle} profilini ochadi.`,
    contactWhatsappEmpty: "Telefon raqamini xalqaro formatda kiriting.",
    contactWhatsapp: (digits) => `+${digits} uchun WhatsApp chatini ochadi.`,
    contactPhoneEmpty: "To'g'ri telefon raqamini kiriting.",
    contactPhone: (phone) =>
      `Smartfon ${phone} raqamiga qo'ng'iroq qilishni taklif qiladi.`,
    vcardEmpty:
      "Vizitka uchun kamida ism, telefon yoki emailni to'ldiring.",
    vcardValid: "Smartfon kontakt kartochkasini manzillar kitobiga saqlaydi.",
  },
  renderer: {
    limitExceeded:
      "Ma'lumot hajmi tanlangan xatolarni tuzatish darajasi limitidan oshib ketdi. Matnni qisqartiring yoki L/M darajasini tanlang.",
    svgAriaLabel: "Yaratilgan QR-kod",
  },
  style: {
    heading: "Dizayn va eksport parametrlari",
    contrastLabel: (ratio) => `Kontrast ${ratio}:1`,
    contrastLow: "(yomon o'qiladi)",
    contrastGood: "(ishonchli)",
    presets: {
      classic: "Klassik",
      brand: "Tindy ko'ki",
      inverted: "To'q invers",
    },
    fgColorLabel: "Kod rangi",
    fgColorAria: "QR-kod modullari rangini tanlash",
    fgColorHexAria: "QR-kod modullari HEX rangi",
    bgColorLabel: "Fon rangi",
    bgColorAria: "QR-kod fon rangini tanlash",
    bgColorHexAria: "QR-kod fon HEX rangi",
    dotStyleLabel: "Nuqtalar shakli",
    dotSquare: "Kvadrat modullar",
    dotRounded: "Yumaloq nuqtalar",
    ecLevelLabel: "Xatolarni tuzatish",
    exportSizeLabel: "PNG o'lchami",
    marginLabel: "Kod atrofidagi bo'shliq",
    marginAria: "QR-kod atrofidagi chekinish",
    marginUnits: (count) => `${count} modul`,
    logoTitle: "Markazdagi logotip (ixtiyoriy)",
    logoSubtitle:
      "2 MB gacha PNG, JPG yoki SVG. Tuzatish darajasi avtomatik H ga o'rnatiladi.",
    logoChoose: "Fayl tanlash",
    logoReplace: "Almashtirish",
    logoRemoveAria: "Logotipni o'chirish",
    logoFileLabel: (name) => `Fayl: ${name}`,
    logoSizeLabel: (pct) => `O'lchami: ${pct}%`,
    logoSizeAria: "QR-kod markazidagi logotip o'lchami",
    logoTooLarge:
      "Logotip fayli 2 MB dan katta. Yengilroq rasm tanlang.",
    logoReadFailed: "Rasmni o'qib bo'lmadi.",
    logoReadError: "Lokal faylni o'qishda xatolik.",
  },
  preview: {
    title: "Oldindan ko'rish",
    modulesCount: (size) => `${size}x${size} modul`,
    waitingInput: "Ma'lumot kutilmoqda",
    emptyPrompt: "QR-kod yaratish uchun chap tomondagi maydonlarni to'ldiring.",
    downloadPng: (size) => `PNG yuklab olish (${size} px)`,
    downloadSvg: "SVG yuklab olish",
    copyButton: "Nusxalash",
    statusPngDownloaded: (size) =>
      `PNG fayl (${size}x${size} px) yuklab olindi.`,
    statusPngError:
      "PNG yaratib bo'lmadi. Logotip yoki ranglarni tekshiring.",
    statusSvgDownloaded: "Vektor SVG fayli yuklab olindi.",
    statusCopyUnsupported:
      "Brauzeringiz rasmlarni nusxalashni qo'llab-quvvatlamaydi. PNG yuklab olishdan foydalaning.",
    statusCopied: "QR-kod buferga PNG sifatida nusxalandi.",
    statusCopyFailed:
      "Buferga nusxalab bo'lmadi. «PNG yuklab olish» tugmasini bosing.",
    privacyNote:
      "Generatsiya to'liq brauzeringizda lokal bajariladi. Havolalar, Wi-Fi parollari va yuklangan logotiplar hech qayerga yuborilmaydi.",
  },
  guide: {
    title: "Xatosiz skanerlanadigan QR-kodni qanday olish mumkin",
    description:
      "Bepul generator vizitkalar, o'quv materiallari, menyu, mehmonlarni ofis Wi-Fi tarmog'iga ulash va Telegram'ga tezkor o'tish uchun mos keladi. Vektor SVG formati bosmaxona uchun sifatni yo'qotmasdan istalgan o'lchamga kattalashtiriladi, 2048 px gacha PNG esa taqdimotlar va ijtimoiy tarmoqlar uchun tayyor.",
    faqs: [
      {
        q: "Qaysi xatolarni tuzatish darajasini tanlash kerak?",
        a: "Logotipsiz oddiy havolalar uchun M (15%) yetarli. Agar markazga logotip qo'shsangiz yoki tashqi muhit uchun stiker chop etsangiz, kod qisman yopilganda ham o'qilishi uchun H (30%) dan foydalaning.",
      },
      {
        q: "Nima uchun fon va nuqtalar orasidagi kontrast muhim?",
        a: "Smartfon kameralari kodni yorug'lik farqi orqali taniydi. Och fonda 4.5:1 dan yuqori kontrastli to'q kod xira yorug'likda ham tezroq o'qiladi.",
      },
      {
        q: "Yaratilgan QR-kod qancha vaqt ishlaydi?",
        a: "Kod statik bo'lib, ma'lumotlaringizni to'g'ridan-to'g'ri saqlaydi, shuning uchun u muddatsiz ishlaydi va uchinchi tomon xizmatlariga bog'liq emas.",
      },
    ],
  },
}

const qqQr: QrGeneratorCopy = {
  seo: {
    title: "Biypul onlayn QR-generator",
    description:
      "Silteme, Wi-Fi, Telegram, tekst yamasa vCard vizitka ushın dizimnen ótpesten biypul QR-kod jaratıń. Reń hám logotip sazlamaları, 2048 px shekem PNG hám SVG eksportı.",
    keywords: [
      "biypul QR kod generatorı",
      "onlayn QR kod jaratıw",
      "QR kod júklep alıw PNG SVG",
      "Wi-Fi ushın QR kod",
      "vCard vizitka QR kod",
      "tindy.uz",
    ],
    appName: "tindy.uz biypul QR-kod generatorı",
    featureList: [
      "URL, tekst, Wi-Fi, Telegram, telefon hám vCard ushın QR jaratıw",
      "Reńlerdi sazlaw hám kontrast baqlawı",
      "Brauzerde lokal logotip qosıw",
      "PNG (512, 1024, 2048 px) hám vektor SVG eksportı",
    ],
  },
  header: {
    badge: "Lokal generaciya · PNG hám SVG",
    title: "Biypul QR-generator",
    subtitle:
      "Silteme, Wi-Fi, Telegram yamasa vCard vizitka ushın QR-kod jaratıń hám dizimnen ótpesten PNG yamasa SVG formatında júklep alıń.",
  },
  tabs: {
    url: "Silteme",
    text: "Tekst",
    wifi: "Wi-Fi",
    contact: "Baylanıs",
    vcard: "Vizitka",
  },
  forms: {
    urlLabel: "Sayt yamasa bet mánzili",
    urlPlaceholder: "https://tindy.uz",
    textLabel: "Qálegen tekst",
    textPlaceholder: "Promokod, buyırtpa nomeri, kórsetpe yamasa esletpe",
    wifiSsidLabel: "Tarmaq ataması (SSID)",
    wifiSsidPlaceholder: "Office_Guest",
    wifiEncryptionLabel: "Qorǵaw túri",
    wifiEncryptionWpa: "WPA / WPA2 / WPA3",
    wifiEncryptionWep: "WEP",
    wifiEncryptionOpen: "Parolsız (Ashıq)",
    wifiPasswordLabel: "Tarmaq paroli",
    wifiPasswordPlaceholder: "Wi-Fi parolin kirgiziń",
    wifiHiddenLabel: "Jasırın tarmaq (SSID kórsetilmeydi)",
    contactChannelLabel: "Baylanıs kanalı",
    contactChannelTelegram: "Telegram",
    contactChannelPhone: "Telefon qońırawı",
    contactChannelWhatsapp: "WhatsApp",
    contactUsernameLabel: "Telegram paydalanıwshı atı",
    contactPhoneLabel: "Telefon nomeri",
    contactTelegramPlaceholder: "@tindy_uz",
    contactPhonePlaceholder: "+998 91 380-96-26",
    vcardNameLabel: "Atı hám familiyası",
    vcardNamePlaceholder: "Atı Familiyası",
    vcardPhoneLabel: "Telefon",
    vcardPhonePlaceholder: "+998 91 380-96-26",
    vcardOrgLabel: "Kompaniya",
    vcardOrgPlaceholder: "Kompaniya ataması",
    vcardTitleLabel: "Lawazımı",
    vcardTitlePlaceholder: "Basshı / Baǵdarlamashı",
    vcardEmailLabel: "Email",
    vcardEmailPlaceholder: "hello@tindy.uz",
    vcardSiteLabel: "Sayt",
    vcardSitePlaceholder: "https://tindy.uz",
  },
  payloadHints: {
    urlEmpty: "Sayt mánzilin kirgiziń, mısalı https://tindy.uz.",
    urlValid: "Tuwrıdan-tuwrı veb-silteme kodlanbaqta.",
    textEmpty: "Tekst, promokod yamasa esletpeni kirgiziń.",
    textLength: (len) => `Tekst uzınlıǵı: ${len} belgi.`,
    wifiEmpty: "Wi-Fi tarmaǵı atamasın (SSID) kirgiziń.",
    wifiValid:
      "Smartfon kamerası Wi-Fi tarmaǵına avtomat jalǵanıwdı usınıs etedi.",
    contactEmpty: "Username yamasa telefon nomerin kirgiziń.",
    contactTelegram: (handle) =>
      `Silteme Telegram @${handle} profilin ashadı.`,
    contactWhatsappEmpty: "Telefon nomerin xalıqaralıq formatta kirgiziń.",
    contactWhatsapp: (digits) => `+${digits} ushın WhatsApp chatın ashadı.`,
    contactPhoneEmpty: "Durıs telefon nomerin kirgiziń.",
    contactPhone: (phone) =>
      `Smartfon ${phone} nomerine qońıraw etiwdi usınıs etedi.`,
    vcardEmpty:
      "Vizitka ushın keminde atı, telefon yamasa emaildi toltırıń.",
    vcardValid: "Smartfon kontakt kartochkasın mánziller kitabına saqlaydı.",
  },
  renderer: {
    limitExceeded:
      "Maǵlıwmat kólemi tańlanǵan qátelerdi dúzetiw dárejesi shegarasınan asıp ketti. Tekstti qısqartıń yamasa L/M dárejesin tańlań.",
    svgAriaLabel: "Jaratılǵan QR-kod",
  },
  style: {
    heading: "Bezeliwi hám eksport parametrleri",
    contrastLabel: (ratio) => `Kontrast ${ratio}:1`,
    contrastLow: "(hálsiz oqıladı)",
    contrastGood: "(isenimli)",
    presets: {
      classic: "Klassikalıq",
      brand: "Tindy kók",
      inverted: "Toq invers",
    },
    fgColorLabel: "Kod reńi",
    fgColorAria: "QR-kod modulleri reńin tańlaw",
    fgColorHexAria: "QR-kod modulleri HEX reńi",
    bgColorLabel: "Fon reńi",
    bgColorAria: "QR-kod fon reńin tańlaw",
    bgColorHexAria: "QR-kod fon HEX reńi",
    dotStyleLabel: "Noqatlar forması",
    dotSquare: "Kvadrat moduller",
    dotRounded: "Dóńgelek noqatlar",
    ecLevelLabel: "Qátelerdi dúzetiw",
    exportSizeLabel: "PNG ólshemi",
    marginLabel: "Kod átirapındaǵı aralıq",
    marginAria: "QR-kod átirapındaǵı sheginiw",
    marginUnits: (count) => `${count} modul`,
    logoTitle: "Oraydaǵı logotip (qálew boyınsha)",
    logoSubtitle:
      "2 MB shekem PNG, JPG yamasa SVG. Dúzetiw dárejesi avtomat H bolıp ornatıladı.",
    logoChoose: "Fayl tańlaw",
    logoReplace: "Almastırıw",
    logoRemoveAria: "Logotipti óshiriw",
    logoFileLabel: (name) => `Fayl: ${name}`,
    logoSizeLabel: (pct) => `Ólshemi: ${pct}%`,
    logoSizeAria: "QR-kod orayındaǵı logotip ólshemi",
    logoTooLarge:
      "Logotip faylı 2 MB tan úlken. Jeńilirek súwret tańlań.",
    logoReadFailed: "Súwretti oqıw múmkin bolmadı.",
    logoReadError: "Lokal fayldı oqıwda qátelik.",
  },
  preview: {
    title: "Aldın ala kóriw",
    modulesCount: (size) => `${size}x${size} modul`,
    waitingInput: "Maǵlıwmat kútilmekte",
    emptyPrompt: "QR-kod jaratıw ushın shep táreptegi maydanlardı toltırıń.",
    downloadPng: (size) => `PNG júklep alıw (${size} px)`,
    downloadSvg: "SVG júklep alıw",
    copyButton: "Kóshiriw",
    statusPngDownloaded: (size) =>
      `PNG fayl (${size}x${size} px) júklep alındı.`,
    statusPngError:
      "PNG jaratıw múmkin bolmadı. Logotip yamasa reńlerdi tekseriń.",
    statusSvgDownloaded: "Vektor SVG faylı júklep alındı.",
    statusCopyUnsupported:
      "Brauzerińiz súwretlerdi kóshiriwdi qollap-quwatlamaydı. PNG júklep alıwdan paydalanıń.",
    statusCopied: "QR-kod buferge PNG sıpatında kóshirildi.",
    statusCopyFailed:
      "Buferge kóshiriw múmkin bolmadı. «PNG júklep alıw» túymesin basıń.",
    privacyNote:
      "Generaciya tolıq brauzerińizde lokal orınlanadı. Siltemeler, Wi-Fi parolları hám júklengen logotipler hesh jerge jiberilmeydi.",
  },
  guide: {
    title: "Qátesiz skanerlenetuǵın QR-kodtı qalay alıwǵa boladı",
    description:
      "Biypul generator vizitkalar, oqıw materialları, menyu, miymanlardı ofis Wi-Fi tarmaǵına jalǵaw hám Telegramǵa tez ótiw ushın qolaylı. Vektor SVG formatı baspaxana ushın sapasın joǵaltpastan qálegen ólshemge úlkeytiledi, al 2048 px shekem PNG prezentaciyalar hám sociallıq tarmaqlar ushın tayar.",
    faqs: [
      {
        q: "Qaysı qátelerdi dúzetiw dárejesin tańlaw kerek?",
        a: "Logotipsiz ápiwayı siltemeler ushın M (15%) jetkilikli. Eger orayǵa logotip qossańız yamasa sırtqı ortalıq ushın stiker basıp shıǵarsańız, kod bóleklep jabılǵanda da oqılıwı ushın H (30%) dárejesin qollanıń.",
      },
      {
        q: "Ne ushın fon hám noqatlar arasındaǵı kontrast áhmiyetli?",
        a: "Smartfon kameraları kodtı jaqtılıq ayırmashılıǵı arqalı tanıydı. Ashıq fonda 4.5:1 nen joqarı kontrastlı toq kod hálsiz jaqtılıqta da tezirek oqıladı.",
      },
      {
        q: "Jaratılǵan QR-kod qansha waqıt isleydi?",
        a: "Kod statikalıq bolıp, maǵlıwmatlarıńızdı tuwrıdan-tuwrı saqlaydı, sonlıqtan ol múddetsiz isleydi hám basqa xızmetlerge baylanıslı emes.",
      },
    ],
  },
}

const QR_COPY: Record<AppLang, QrGeneratorCopy> = {
  ru: ruQr,
  uz: uzQr,
  qq: qqQr,
}

export function getQrGeneratorCopy(lang: AppLang): QrGeneratorCopy {
  return QR_COPY[lang] ?? ruQr
}

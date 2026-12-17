import type {
  ToolSeoFaqItem,
  ToolSeoSpecItem,
} from "@/features/tools/components/tool-seo-guide"
import type {
  BookletPlanErrorCode,
  LayoutKind,
  PagesPerSide,
} from "@/features/tools/booklet-printer/types/booklet"
import { MAX_BOOKLET_PAGES } from "@/features/tools/booklet-printer/utils/imposition"
import type { AppLang } from "@/lib/i18n"

export interface BookletPrinterCopy {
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
  errors: Record<BookletPlanErrorCode, string>
  workbench: {
    errorHeading: string
    resetExampleBtn: string
    blankPagesNotice: (
      isMultipleSigs: boolean,
      pagesPerSheet: number,
      blankCount: number
    ) => string
    wordLimitWarning: (isBooklet: boolean) => string
  }
  controls: {
    asideAria: string
    formatHeading: string
    formatBadges: {
      sheetA4: string
      miniA6: string
      bookletA5: string
      perSide: (pps: number) => string
    }
    pagesPerSideLabel: string
    pagesPerSideMeta: Record<PagesPerSide, { title: string; subtitle: string }>
    pagesShort: string
    layoutTypeLabel: string
    layoutBooklet: string
    layoutStandard: string
    layoutDescriptions: {
      p1: string
      p2Booklet: string
      p2Standard: string
      p4Booklet: string
      p4Standard: string
    }
    docParamsHeading: string
    totalPagesLabel: string
    totalPagesPlaceholder: string
    quickVolumeLabel: string
    startPageLabel: string
    endPageLabel: string
    customRangeTitle: string
    customRangeSubtitle: string
    assemblyLabel: string
    modeSingle: string
    modeSignatures: string
    signatureSizeHint: (pagesPerSheet: number) => string
    sheetsShort: (count: number) => string
    signatureRecommendText: (rawPageCount: number) => string
    signatureRecommendBtn: string
    reverseBackTitle: string
    reverseBackSubtitle: string
    statSheetsA4: string
    statSignatures: string
    statPagesPerSheet: string
    statBlankPages: string
  }
  passes: {
    copyDefault: string
    copied: string
    passMarked: (passLabel: string) => string
    passMarkAction: (passLabel: string) => string
    hintsHeading: string
    hintPagesLabel: string
    hintOrientationLabel: string
    hintAssemblyLabel: string
    hintsByMode: {
      p1: {
        pagesSetting: string
        orientationSetting: string
        assemblySetting: string
        pass1SummarySuffix: string
      }
      p2Booklet: {
        pagesSetting: string
        orientationSetting: string
        assemblySetting: string
        pass1SummarySuffix: string
      }
      p2Standard: {
        pagesSetting: string
        orientationSetting: string
        assemblySetting: string
        pass1SummarySuffix: string
      }
      p4Booklet: {
        pagesSetting: string
        orientationSetting: string
        assemblySetting: string
        pass1SummarySuffix: string
      }
      p4Standard: {
        pagesSetting: string
        orientationSetting: string
        assemblySetting: string
        pass1SummarySuffix: string
      }
    }
    sigProgressTitle: string
    sigProgressCount: (done: number, total: number) => string
    sigProgressSubtitle: string
    viewSingleBtn: string
    viewTableBtn: string
    resetMarksBtn: string
    sigTabListAria: string
    sigTabLabel: (index: number) => string
    tableHeaders: {
      signature: string
      pages: string
      sheetsA4: string
      pass1: string
      pass2: string
      status: string
    }
    tableCopyBtn: string
    tablePass1Done: string
    tablePass1Todo: string
    tablePass2Done: string
    tablePass2Todo: string
    tableStatusDone: string
    tableStatusPending: string
    advancedSummary: string
    advancedAllFront: string
    advancedAllBack: string
    pass1Label: string
    pass2Label: string
    pass1Title: (sigIndex: number | null) => string
    pass1Subtitle: (
      start: number,
      end: number,
      sheetCount: number,
      suffix: string
    ) => string
    pass1Aria: string
    sheetsRangeBadge: (from: number, to: number) => string
    flipHeading: string
    flipSteps: {
      step1: (sheetCount: number) => string
      step2Reversed: string
      step2Direct: string
      step3Rotate180: string
      step3NoRotate: string
      step4: string
    }
    pass2Title: (sigIndex: number | null) => string
    pass2SubtitleReversed: (sheetCount: number) => string
    pass2SubtitleDirect: (sheetCount: number) => string
    pass2A6CutNote: string
    pass2Aria: string
    nextSignatureBtn: (nextIndex: number) => string
  }
  sheetMap: {
    getHeading: (
      pagesPerSide: PagesPerSide,
      layoutKind: LayoutKind,
      sigIndex: number,
      totalSigs: number
    ) => { heading: string; subtitle: string }
    legendDocPage: string
    legendBlankPage: string
    legendCutLine: string
    sheetTitle: (sheetNumber: number) => string
    globalSheetNote: (globalNumber: number) => string
    pass2FeedOrder: (order: number) => string
    frontSideLabel: string
    backSideLabel: string
    slotBlank: string
    slotPage: string
    slotLeft: string
    slotRight: string
  }
  guide: {
    title: string
    description: string
    specs: ToolSeoSpecItem[]
    faqs: ToolSeoFaqItem[]
  }
}

function formatRuBlankPagesNoun(count: number): string {
  if (count === 1) return "пустую страницу"
  if (count >= 2 && count <= 4) return "пустые страницы"
  return "пустых страниц"
}

const ruBooklet: BookletPrinterCopy = {
  seo: {
    title: "Двусторонняя печать и буклеты на одностороннем принтере",
    description:
      "Бесплатный калькулятор порядка страниц для ручной двусторонней печати на одностороннем принтере: обычные документы A4 (1 стр./лист), буклеты и книги A5 (2 стр./лист) и мини-формат A6 / 4-на-1.",
    keywords: [
      "двусторонняя печать на одностороннем принтере",
      "печать буклета на одностороннем принтере",
      "порядок страниц для брошюры",
      "печать 4 страницы на листе А6",
      "печать книги формата А5 на А4",
      "разбивка книги на тетради",
      "tindy.uz",
    ],
    appName: "Двусторонняя печать и буклеты tindy.uz",
    featureList: [
      "Ручная двусторонняя печать 1, 2 и 4 страниц на одной стороне листа A4",
      "Спуск полос для буклетов A5 и карманных книжек A6 с разбивкой на тетради",
      "Режим обычных документов A4, раздаточных материалов 2-на-1 и слайдов 4-на-1",
      "Подсказки настроек Word/PDF, визуальная схема каждого листа и трекер прогресса",
    ],
  },
  header: {
    badge: "Калькулятор печати · A4 / A5 / A6",
    title: "Двусторонняя печать и буклеты",
    subtitle:
      "Рассчитайте порядок страниц для ручной двусторонней печати на одностороннем принтере: обычные документы A4 (1 стр./лист), буклеты A5 (2 стр./лист) или мини-формат A6 (4 стр./лист).",
  },
  errors: {
    not_integer: "Укажите целые номера страниц.",
    start_lt_1: "Начальная страница должна быть не меньше 1.",
    total_lt_1: "Укажите количество страниц не меньше 1.",
    end_lt_start: "Конечная страница должна быть больше или равна начальной.",
    exceeds_max: `Максимальный диапазон для расчёта: ${MAX_BOOKLET_PAGES} страниц.`,
  },
  workbench: {
    errorHeading: "Проверьте диапазон страниц",
    resetExampleBtn: "Пример на 16 стр.",
    blankPagesNotice: (isMultipleSigs, pagesPerSheet, blankCount) =>
      `Количество страниц в ${isMultipleSigs ? "последней тетради" : "документе"} не кратно ${pagesPerSheet}. Добавьте ${blankCount} ${formatRuBlankPagesNoun(blankCount)} в конец файла Word или PDF, чтобы все номера из списка существовали при печати.`,
    wordLimitWarning: (isBooklet) =>
      isBooklet
        ? "Строка страниц длиннее 250 символов: Microsoft Word ограничивает поле «Страницы» 255 символами. Включите режим «По тетрадям» по 16 или 24 страницы, чтобы печатать короткими сериями без обрезки строки."
        : "Строка страниц длиннее 250 символов: Microsoft Word ограничивает поле «Страницы» 255 символами. Печатайте документ частями через переключатель «Свой диапазон страниц (с / по)», например по 40 страниц.",
  },
  controls: {
    asideAria: "Параметры печати",
    formatHeading: "Формат печати",
    formatBadges: {
      sheetA4: "Лист A4",
      miniA6: "Мини A6",
      bookletA5: "Буклет A5",
      perSide: (pps) => `${pps} на стороне`,
    },
    pagesPerSideLabel: "Страниц на одной стороне A4",
    pagesPerSideMeta: {
      1: { title: "1 стр.", subtitle: "Обычный A4" },
      2: { title: "2 стр.", subtitle: "Буклет A5" },
      4: { title: "4 стр.", subtitle: "A6 / 4-на-1" },
    },
    pagesShort: "стр.",
    layoutTypeLabel: "Тип раскладки",
    layoutBooklet: "Буклет",
    layoutStandard: "Обычный",
    layoutDescriptions: {
      p1: "Обычная двусторонняя печать A4: 1 страница на каждой стороне листа без сгибания.",
      p2Booklet:
        "Сложите листы A4 пополам по центру, чтобы получить книжку или брошюру формата A5.",
      p2Standard:
        "Две страницы на стороне без сгибания: удобно для раздаточных материалов и конспектов.",
      p4Booklet:
        "Разрежьте лист A4 поперёк пополам, вложите половинки и согните в карманную книжку A6.",
      p4Standard:
        "Четыре страницы сеткой 2x2 без сгибания: удобно для слайдов, лекций и шпаргалок.",
    },
    docParamsHeading: "Параметры документа",
    totalPagesLabel: "Всего страниц в документе",
    totalPagesPlaceholder: "Например, 120",
    quickVolumeLabel: "Быстрый выбор объёма",
    startPageLabel: "С какой страницы",
    endPageLabel: "По какую страницу",
    customRangeTitle: "Свой диапазон страниц (с / по)",
    customRangeSubtitle: "Полезно, если печатаете главу или обложку отдельно",
    assemblyLabel: "Способ сборки книги",
    modeSingle: "Одна брошюра",
    modeSignatures: "По тетрадям",
    signatureSizeHint: (pagesPerSheet) =>
      `Размер одной тетради (кратен ${pagesPerSheet} страницам)`,
    sheetsShort: (count) => `${count} л. A4`,
    signatureRecommendText: (rawPageCount) =>
      `Книгу на ${rawPageCount} стр. трудно согнуть целиком пополам: удобнее печатать и сшивать отдельными тетрадями.`,
    signatureRecommendBtn: "Разбить на тетради",
    reverseBackTitle: "Обратный порядок для Стороны 2",
    reverseBackSubtitle:
      "Обычно включён на лазерных принтерах с нижним лотком и выключен на струйных с задним лотком.",
    statSheetsA4: "Листов A4",
    statSignatures: "Тетрадей",
    statPagesPerSheet: "Стр. на листе",
    statBlankPages: "Пустых стр.",
  },
  passes: {
    copyDefault: "Скопировать",
    copied: "Скопировано",
    passMarked: (passLabel) => `${passLabel} напечатан`,
    passMarkAction: (passLabel) => `Отметить ${passLabel.toLowerCase()}`,
    hintsHeading: "Что выставить в окне печати (Word / PDF)",
    hintPagesLabel: "Страниц на листе",
    hintOrientationLabel: "Ориентация",
    hintAssemblyLabel: "Сборка после печати",
    hintsByMode: {
      p1: {
        pagesSetting: "1 страница на листе",
        orientationSetting: "Книжная (A4)",
        assemblySetting: "Сгибать не нужно, готово к чтению",
        pass1SummarySuffix: "книжная ориентация, 1 страница на листе",
      },
      p2Booklet: {
        pagesSetting: "2 страницы на листе",
        orientationSetting: "Word: Книжная, PDF: Альбомная",
        assemblySetting: "Сложить стопку пополам по центру",
        pass1SummarySuffix: "2 страницы на листе, как в Word или PDF",
      },
      p2Standard: {
        pagesSetting: "2 страницы на листе",
        orientationSetting: "Word: Книжная, PDF: Альбомная",
        assemblySetting: "Сгибать не нужно, готово к чтению",
        pass1SummarySuffix: "2 страницы на листе",
      },
      p4Booklet: {
        pagesSetting: "4 страницы на листе",
        orientationSetting: "Книжная (сетка 2x2)",
        assemblySetting: "Разрезать A4 поперёк и сложить в A6",
        pass1SummarySuffix: "книжная ориентация, 4 страницы на листе",
      },
      p4Standard: {
        pagesSetting: "4 страницы на листе",
        orientationSetting: "Книжная (сетка 2x2)",
        assemblySetting: "Сгибать не нужно, готово к чтению",
        pass1SummarySuffix: "книжная ориентация, 4 страницы на листе",
      },
    },
    sigProgressTitle: "Прогресс по тетрадям:",
    sigProgressCount: (done, total) => `${done} из ${total}`,
    sigProgressSubtitle:
      "Печатайте и складывайте книгу по одной тетради, чтобы стопки сгибались ровно.",
    viewSingleBtn: "По одной",
    viewTableBtn: "Таблицей",
    resetMarksBtn: "Сбросить отметки",
    sigTabListAria: "Выбор тетради",
    sigTabLabel: (index) => `Тетрадь ${index}`,
    tableHeaders: {
      signature: "Тетрадь",
      pages: "Страницы",
      sheetsA4: "Листов A4",
      pass1: "Проход 1 (Лицевая)",
      pass2: "Проход 2 (Обратная)",
      status: "Статус",
    },
    tableCopyBtn: "Копировать",
    tablePass1Done: "Проход 1 готов",
    tablePass1Todo: "Готово 1",
    tablePass2Done: "Проход 2 готов",
    tablePass2Todo: "Готово 2",
    tableStatusDone: "Готова",
    tableStatusPending: "В очереди",
    advancedSummary:
      "Общие списки страниц сразу для всех тетрадей (для продвинутых)",
    advancedAllFront: "Все лицевые стороны подряд",
    advancedAllBack: "Все обратные стороны подряд",
    pass1Label: "Проход 1",
    pass2Label: "Проход 2",
    pass1Title: (sigIndex) =>
      sigIndex !== null
        ? `Проход 1: Лицевая сторона (Тетрадь ${sigIndex})`
        : "Проход 1: Лицевая сторона",
    pass1Subtitle: (start, end, sheetCount, suffix) =>
      `Страницы ${start}-${end}, потребуется ${sheetCount} чистых листов A4 (${suffix}).`,
    pass1Aria: "Номера страниц для Прохода 1",
    sheetsRangeBadge: (from, to) => `Листы ${from}-${to}`,
    flipHeading: "Как перевернуть стопку перед Проходом 2",
    flipSteps: {
      step1: (sheetCount) =>
        `Заберите пачку из ${sheetCount} листов A4, не меняя порядок листов.`,
      step2Reversed:
        "Положите стопку в лоток чистой стороной для печати: первым пойдёт последний лист (обычно так на лазерных принтерах с нижним лотком), и это уже учтено в строке ниже.",
      step2Direct:
        "Положите стопку в лоток чистой стороной так, чтобы первым снова пошёл Лист 1 (обычно так на струйных принтерах с задним лотком). Если сверху оказался последний лист, просто включите слева «Обратный порядок для Стороны 2».",
      step3Rotate180:
        "На лазерном принтере с нижним лотком (HP, Canon и др.) перед загрузкой разверните стопку на 180° в плоскости стола, оставив чистую сторону сверху: край, который был ближе к вам, должен зайти в принтер первым, иначе оборот напечатается вверх ногами.",
      step3NoRotate:
        "На лазерном принтере с нижним лотком (HP, Canon и др.) кладите стопку чистой стороной вверх без разворота на 180°, чтобы верх страниц на обороте совпал с лицевой стороной.",
      step4:
        "Вставьте строку Прохода 2 в поле «Страницы» и запустите печать оборота.",
    },
    pass2Title: (sigIndex) =>
      sigIndex !== null
        ? `Проход 2: Обратная сторона (Тетрадь ${sigIndex})`
        : "Проход 2: Обратная сторона",
    pass2SubtitleReversed: (sheetCount) =>
      `Порядок листов развёрнут от ${sheetCount} к 1, набор страниц на каждом листе сохранён.`,
    pass2SubtitleDirect: (sheetCount) =>
      `Прямая подача от Листа 1 к Листу ${sheetCount}.`,
    pass2A6CutNote:
      " После печати разрежьте листы A4 поперёк пополам, вложите половинки по порядку и согните в книжку A6.",
    pass2Aria: "Номера страниц для Прохода 2",
    nextSignatureBtn: (nextIndex) => `Тетрадь ${nextIndex}`,
  },
  sheetMap: {
    getHeading: (pagesPerSide, layoutKind, sigIndex, totalSigs) => {
      if (pagesPerSide === 1) {
        return {
          heading: "Схема листов A4 (лицевая и оборотная стороны)",
          subtitle:
            "На каждом листе A4 печатается по одной странице с каждой стороны без сгибания.",
        }
      }
      if (pagesPerSide === 2 && layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `Схема листов A4 для тетради ${sigIndex}`
              : "Схема листов A4 для печати и сгиба",
          subtitle:
            "Пунктирная линия по центру показывает место сгиба каждого листа A4 пополам.",
        }
      }
      if (pagesPerSide === 2) {
        return {
          heading: "Схема листов A4 (2 страницы на стороне)",
          subtitle:
            "Страницы располагаются слева направо на каждой стороне листа A4 без сгибания.",
        }
      }
      if (layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `Схема листов A4 для тетради ${sigIndex} (разрез и сгиб в A6)`
              : "Схема листов A4 с линией реза и сгиба (A6)",
          subtitle:
            "Горизонтальная пунктирная линия показывает место разреза листа пополам, вертикальная показывает сгиб каждой половинки.",
        }
      }
      return {
        heading: "Схема листов A4 (сетка 2x2, 4 страницы на стороне)",
        subtitle:
          "Четыре страницы размещаются на каждой стороне листа A4 без разрезания и сгиба.",
      }
    },
    legendDocPage: "Страница документа",
    legendBlankPage: "Пустая страница",
    legendCutLine: "Линия реза",
    sheetTitle: (sheetNumber) => `Лист ${sheetNumber}`,
    globalSheetNote: (globalNumber) => `(общий №${globalNumber})`,
    pass2FeedOrder: (order) => `Подача на обороте: №${order}`,
    frontSideLabel: "Лицевая (Проход 1)",
    backSideLabel: "Обратная (Проход 2)",
    slotBlank: "пустая",
    slotPage: "страница",
    slotLeft: "левая",
    slotRight: "правая",
  },
  guide: {
    title: "Настройка диалога печати для Word, PDF и браузера",
    description:
      "Калькулятор рассчитывает точный порядок страниц для ручной двусторонней печати на любом одностороннем принтере: от обычных документов A4 и слайдов 4-на-1 до книг A5 и карманных буклетов A6.",
    specs: [
      {
        label: "Обычный A4 (1 стр./лист)",
        value: "Книжная, кратность 2 стр.",
      },
      {
        label: "Буклет A5 (2 стр./лист)",
        value: "2 стр. на листе, кратность 4 стр.",
      },
      {
        label: "Мини A6 и 4-на-1 (4 стр./лист)",
        value: "Книжная сетка 2x2, кратность 8 стр.",
      },
    ],
    faqs: [
      {
        q: "Как напечатать обычный документ A4 (1 стр. на листе) с двух сторон?",
        a: "Выберите формат «1 стр. / Обычный A4». Калькулятор выдаст нечётные страницы для Прохода 1 и чётные для Прохода 2. Напечатайте первую сторону, переверните пачку согласно подсказке (при необходимости включив «Обратный порядок для Стороны 2») и запустите второй проход.",
      },
      {
        q: "Чем отличается режим «4 стр. на листе» для карманного буклета A6 от обычного 4-на-1?",
        a: "В обычном режиме «4-на-1» страницы идут подряд сеткой 2x2 на каждой стороне, что удобно для презентаций и конспектов без разрезания. В режиме «Буклет A6» две полосы формата A5 размещаются друг над другом: после печати лист A4 разрезается поперёк пополам и складывается в карманную книжку.",
      },
      {
        q: "Почему нужно добавлять пустые страницы в конец файла?",
        a: "На одном физическом листе A4 при двусторонней печати умещается 2 страницы (при 1 стр./лист), 4 страницы (при 2 стр./лист) или 8 страниц (при 4 стр./лист). Если объём документа не кратен этому числу, добавление пустых страниц в конец гарантирует, что принтер не пропустит отсутствующий номер и стороны не сместятся.",
      },
      {
        q: "Зачем делить книгу на тетради по 16-32 страницы?",
        a: "Если согнуть пополам сразу 30 листов офисной бумаги A4, корешок получится слишком толстым, а крайние страницы будут выступать наружу. Тетради по 4-8 листов ровно сгибаются и легко сшиваются или склеиваются по корешку.",
      },
    ],
  },
}

const uzBooklet: BookletPrinterCopy = {
  seo: {
    title: "Bir tomonlama printerda ikki tomonlama chop etish va bukletlar",
    description:
      "Bir tomonlama printerda qo'lda ikki tomonlama chop etish uchun sahifalar tartibini hisoblash kalkulyatori: oddiy A4 hujjatlar (1 sahifa/varaq), A5 buklet va kitoblar (2 sahifa/varaq) va mini A6 / 4-tadan-1.",
    keywords: [
      "ikki tomonlama chop etish",
      "bir tomonlama printerda buklet chop etish",
      "broshyura sahifalar tartibi",
      "A5 kitob chop etish",
      "A6 buklet",
      "tindy.uz",
    ],
    appName: "tindy.uz ikki tomonlama chop etish va bukletlar",
    featureList: [
      "A4 varaqning bir tomonida 1, 2 va 4 sahifali qo'lda ikki tomonlama chop etish",
      "Daftarlarga bo'lingan A5 bukletlar va A6 cho'ntak kitobchalari uchun sahifa tushirish",
      "Oddiy A4 hujjatlar, 2-tadan-1 tarqatma materiallar va 4-tadan-1 slaydlar rejimi",
      "Word/PDF sozlamalari bo'yicha maslahatlar, har bir varaq sxemasi va jarayon trekeri",
    ],
  },
  header: {
    badge: "Chop etish kalkulyatori · A4 / A5 / A6",
    title: "Ikki tomonlama chop etish va bukletlar",
    subtitle:
      "Bir tomonlama printerda qo'lda ikki tomonlama chop etish uchun sahifalar tartibini hisoblang: oddiy A4 hujjatlar (1 sahifa), A5 bukletlar (2 sahifa) yoki mini A6 format (4 sahifa).",
  },
  errors: {
    not_integer: "Butun sahifa raqamlarini kiriting.",
    start_lt_1: "Boshlang'ich sahifa kamida 1 bo'lishi kerak.",
    total_lt_1: "Kamida 1 ta sahifa kiriting.",
    end_lt_start:
      "Oxirgi sahifa boshlang'ich sahifadan katta yoki teng bo'lishi kerak.",
    exceeds_max: `Hisoblash uchun maksimal diapazon: ${MAX_BOOKLET_PAGES} sahifa.`,
  },
  workbench: {
    errorHeading: "Sahifalar diapazonini tekshiring",
    resetExampleBtn: "16 betlik misol",
    blankPagesNotice: (isMultipleSigs, pagesPerSheet, blankCount) =>
      `${isMultipleSigs ? "Oxirgi daftardagi" : "Hujjatdagi"} sahifalar soni ${pagesPerSheet} ga karrali emas. Chop etishda ro'yxatdagi barcha raqamlar mavjud bo'lishi uchun Word yoki PDF fayl oxiriga ${blankCount} ta bo'sh sahifa qo'shing.`,
    wordLimitWarning: (isBooklet) =>
      isBooklet
        ? "Sahifalar qatori 250 belgidan uzun: Microsoft Word «Sahifalar» maydonini 255 belgi bilan cheklaydi. Qator qirqilmasligi uchun «Daftarlar bo'yicha» rejimini (16 yoki 24 sahifa) yoqing."
        : "Sahifalar qatori 250 belgidan uzun: Microsoft Word «Sahifalar» maydonini 255 belgi bilan cheklaydi. Hujjatni «O'z sahifa diapazoni (dan / gacha)» orqali bo'lib, masalan 40 sahifadan chop eting.",
  },
  controls: {
    asideAria: "Chop etish parametrlari",
    formatHeading: "Chop etish formati",
    formatBadges: {
      sheetA4: "A4 varaq",
      miniA6: "Mini A6",
      bookletA5: "A5 buklet",
      perSide: (pps) => `Tomonda ${pps} ta`,
    },
    pagesPerSideLabel: "A4 bir tomonida sahifalar soni",
    pagesPerSideMeta: {
      1: { title: "1 sah.", subtitle: "Oddiy A4" },
      2: { title: "2 sah.", subtitle: "A5 buklet" },
      4: { title: "4 sah.", subtitle: "A6 / 4-tadan-1" },
    },
    pagesShort: "sah.",
    layoutTypeLabel: "Joylashuv turi",
    layoutBooklet: "Buklet",
    layoutStandard: "Oddiy",
    layoutDescriptions: {
      p1: "Oddiy ikki tomonlama A4 chop etish: buklamasdan varaqning har bir tomonida 1 sahifa.",
      p2Booklet:
        "A5 formatidagi kitobcha yoki broshyura olish uchun A4 varaqlarni markazdan ikkiga buklang.",
      p2Standard:
        "Buklamasdan bir tomonda ikkita sahifa: tarqatma materiallar va konspektlar uchun qulay.",
      p4Booklet:
        "A4 varaqni ko'ndalangiga ikkiga kesing, yarimlarni joylashtirib A6 cho'ntak kitobchasiga buklang.",
      p4Standard:
        "Buklamasdan 2x2 to'rda to'rtta sahifa: slaydlar, ma'ruzalar va eslatmalar uchun qulay.",
    },
    docParamsHeading: "Hujjat parametrlari",
    totalPagesLabel: "Hujjatdagi jami sahifalar",
    totalPagesPlaceholder: "Masalan, 120",
    quickVolumeLabel: "Hajmni tez tanlash",
    startPageLabel: "Qaysi sahifadan",
    endPageLabel: "Qaysi sahifagacha",
    customRangeTitle: "O'z sahifa diapazoni (dan / gacha)",
    customRangeSubtitle:
      "Bobni yoki muqovani alohida chop etayotganda foydali",
    assemblyLabel: "Kitobni yig'ish usuli",
    modeSingle: "Bitta broshyura",
    modeSignatures: "Daftarlar bo'yicha",
    signatureSizeHint: (pagesPerSheet) =>
      `Bitta daftar hajmi (${pagesPerSheet} sahifaga karrali)`,
    sheetsShort: (count) => `${count} v. A4`,
    signatureRecommendText: (rawPageCount) =>
      `${rawPageCount} sahifalik kitobni birdaniga buklash qiyin: alohida daftarlar qilib chop etish va tikish qulayroq.`,
    signatureRecommendBtn: "Daftarlarga bo'lish",
    reverseBackTitle: "2-tomon uchun teskari tartib",
    reverseBackSubtitle:
      "Odatda pastki lotokli lazer printerlarda yoqiladi, orqa lotokli siyohli printerlarda o'chiriladi.",
    statSheetsA4: "A4 varaqlar",
    statSignatures: "Daftarlar",
    statPagesPerSheet: "Varaqdagilar",
    statBlankPages: "Bo'sh sah.",
  },
  passes: {
    copyDefault: "Nusxalash",
    copied: "Nusxalandi",
    passMarked: (passLabel) => `${passLabel} chop etildi`,
    passMarkAction: (passLabel) => `${passLabel}ni belgilash`,
    hintsHeading: "Chop etish oynasida nima tanlash kerak (Word / PDF)",
    hintPagesLabel: "Varaqqa sahifalar",
    hintOrientationLabel: "Yo'nalish",
    hintAssemblyLabel: "Chop etilgandan so'ng",
    hintsByMode: {
      p1: {
        pagesSetting: "Varaqda 1 sahifa",
        orientationSetting: "Kitob (A4)",
        assemblySetting: "Buklash shart emas, o'qishga tayyor",
        pass1SummarySuffix: "kitob yo'nalishi, varaqda 1 sahifa",
      },
      p2Booklet: {
        pagesSetting: "Varaqda 2 sahifa",
        orientationSetting: "Word: Kitob, PDF: Albom",
        assemblySetting: "To'plamni markazdan ikkiga buklash",
        pass1SummarySuffix: "varaqda 2 sahifa (Word yoki PDF kabi)",
      },
      p2Standard: {
        pagesSetting: "Varaqda 2 sahifa",
        orientationSetting: "Word: Kitob, PDF: Albom",
        assemblySetting: "Buklash shart emas, o'qishga tayyor",
        pass1SummarySuffix: "varaqda 2 sahifa",
      },
      p4Booklet: {
        pagesSetting: "Varaqda 4 sahifa",
        orientationSetting: "Kitob (2x2 to'r)",
        assemblySetting: "A4 ni ko'ndalang kesib A6 ga buklash",
        pass1SummarySuffix: "kitob yo'nalishi, varaqda 4 sahifa",
      },
      p4Standard: {
        pagesSetting: "Varaqda 4 sahifa",
        orientationSetting: "Kitob (2x2 to'r)",
        assemblySetting: "Buklash shart emas, o'qishga tayyor",
        pass1SummarySuffix: "kitob yo'nalishi, varaqda 4 sahifa",
      },
    },
    sigProgressTitle: "Daftarlar bo'yicha jarayon:",
    sigProgressCount: (done, total) => `${done} / ${total}`,
    sigProgressSubtitle:
      "To'plamlar tekis buklanishi uchun kitobni bitta daftardan chop etib buklang.",
    viewSingleBtn: "Bittadan",
    viewTableBtn: "Jadvalda",
    resetMarksBtn: "Belgilarni tozalash",
    sigTabListAria: "Daftarni tanlash",
    sigTabLabel: (index) => `Daftar ${index}`,
    tableHeaders: {
      signature: "Daftar",
      pages: "Sahifalar",
      sheetsA4: "A4 varaq",
      pass1: "1-bosqich (Old tomon)",
      pass2: "2-bosqich (Orqa tomon)",
      status: "Holat",
    },
    tableCopyBtn: "Nusxalash",
    tablePass1Done: "1-bosqich tayyor",
    tablePass1Todo: "1-tayyor",
    tablePass2Done: "2-bosqich tayyor",
    tablePass2Todo: "2-tayyor",
    tableStatusDone: "Tayyor",
    tableStatusPending: "Navbatda",
    advancedSummary:
      "Barcha daftarlar uchun umumiy sahifalar ro'yxati (tajribalilar uchun)",
    advancedAllFront: "Barcha old tomonlar ketma-ket",
    advancedAllBack: "Barcha orqa tomonlar ketma-ket",
    pass1Label: "1-bosqich",
    pass2Label: "2-bosqich",
    pass1Title: (sigIndex) =>
      sigIndex !== null
        ? `1-bosqich: Old tomon (Daftar ${sigIndex})`
        : "1-bosqich: Old tomon",
    pass1Subtitle: (start, end, sheetCount, suffix) =>
      `${start}-${end} sahifalar, ${sheetCount} ta toza A4 varaq kerak (${suffix}).`,
    pass1Aria: "1-bosqich uchun sahifa raqamlari",
    sheetsRangeBadge: (from, to) => `${from}-${to} varaqlar`,
    flipHeading: "2-bosqichdan oldin to'plamni qanday aylantirish kerak",
    flipSteps: {
      step1: (sheetCount) =>
        `${sheetCount} ta A4 varaqdan iborat to'plamni varaqlar tartibini o'zgartirmasdan oling.`,
      step2Reversed:
        "To'plamni lotokka toza tomoni bilan qo'ying: birinchi bo'lib oxirgi varaq kiradi (odatda pastki lotokli lazer printerlarda shunday), bu pastdagi qatorda allaqachon hisobga olingan.",
      step2Direct:
        "To'plamni lotokka toza tomoni bilan yana 1-varaq birinchi ketadigan qilib qo'ying (odatda orqa lotokli siyohli printerlarda shunday). Agar ustida oxirgi varaq bo'lsa, chap tomonda «2-tomon uchun teskari tartib»ni yoqing.",
      step3Rotate180:
        "Pastki lotokli lazer printerlarda (HP, Canon va b.) yuklashdan oldin to'plamni stol tekisligida 180° ga buring, toza tomoni tepada qolsin: o'zingizga yaqin bo'lgan cheti printerga birinchi kirishi kerak, aks holda orqa tomoni teskari chop etiladi.",
      step3NoRotate:
        "Pastki lotokli lazer printerlarda (HP, Canon va b.) orqa tomondagi sahifalarning tepasi old tomon bilan mos kelishi uchun to'plamni 180° ga burmasdan toza tomonini tepaga qaratib qo'ying.",
      step4:
        "2-bosqich qatorini «Sahifalar» maydoniga joylashtiring va orqa tomonni chop etishni boshlang.",
    },
    pass2Title: (sigIndex) =>
      sigIndex !== null
        ? `2-bosqich: Orqa tomon (Daftar ${sigIndex})`
        : "2-bosqich: Orqa tomon",
    pass2SubtitleReversed: (sheetCount) =>
      `Varaqlar tartibi ${sheetCount} dan 1 gacha teskari aylantirildi, har bir varaqdagi sahifalar to'plami saqlandi.`,
    pass2SubtitleDirect: (sheetCount) =>
      `1-varaqdan ${sheetCount}-varaqgacha to'g'ri uzatish.`,
    pass2A6CutNote:
      " Chop etilgandan so'ng A4 varaqlarni ko'ndalangiga ikkiga kesing, yarimlarni tartib bilan joylashtirib A6 kitobchasiga buklang.",
    pass2Aria: "2-bosqich uchun sahifa raqamlari",
    nextSignatureBtn: (nextIndex) => `Daftar ${nextIndex}`,
  },
  sheetMap: {
    getHeading: (pagesPerSide, layoutKind, sigIndex, totalSigs) => {
      if (pagesPerSide === 1) {
        return {
          heading: "A4 varaqlar sxemasi (old va orqa tomonlar)",
          subtitle:
            "Har bir A4 varaqning har ikki tomonida buklamasdan bittadan sahifa chop etiladi.",
        }
      }
      if (pagesPerSide === 2 && layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `${sigIndex}-daftar uchun A4 varaqlar sxemasi`
              : "Chop etish va buklash uchun A4 varaqlar sxemasi",
          subtitle:
            "Markazdagi punktir chiziq har bir A4 varaqni ikkiga buklash joyini ko'rsatadi.",
        }
      }
      if (pagesPerSide === 2) {
        return {
          heading: "A4 varaqlar sxemasi (tomonda 2 sahifa)",
          subtitle:
            "Sahifalar buklamasdan A4 varaqning har bir tomonida chapdan o'ngga joylashadi.",
        }
      }
      if (layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `${sigIndex}-daftar uchun A4 varaqlar sxemasi (A6 kesish va buklash)`
              : "Kesish va buklash chizig'iga ega A4 varaqlar sxemasi (A6)",
          subtitle:
            "Gorizontal punktir chiziq varaqni ikkiga kesish joyini, vertikal chiziq esa har bir yarimni buklash joyini ko'rsatadi.",
        }
      }
      return {
        heading: "A4 varaqlar sxemasi (2x2 to'r, tomonda 4 sahifa)",
        subtitle:
          "To'rtta sahifa kesmasdan va buklamasdan A4 varaqning har bir tomoniga joylashtiriladi.",
      }
    },
    legendDocPage: "Hujjat sahifasi",
    legendBlankPage: "Bo'sh sahifa",
    legendCutLine: "Kesish chizig'i",
    sheetTitle: (sheetNumber) => `Varaq ${sheetNumber}`,
    globalSheetNote: (globalNumber) => `(umumiy №${globalNumber})`,
    pass2FeedOrder: (order) => `Orqa uzatish: №${order}`,
    frontSideLabel: "Old (1-bosqich)",
    backSideLabel: "Orqa (2-bosqich)",
    slotBlank: "bo'sh",
    slotPage: "sahifa",
    slotLeft: "chap",
    slotRight: "o'ng",
  },
  guide: {
    title: "Word, PDF va brauzer uchun chop etish oynasini sozlash",
    description:
      "Kalkulyator istalgan bir tomonlama printerda qo'lda ikki tomonlama chop etish uchun aniq sahifalar tartibini hisoblaydi: oddiy A4 hujjatlar va 4-tadan-1 slaydlardan tortib A5 kitoblar va A6 cho'ntak bukletlarigacha.",
    specs: [
      {
        label: "Oddiy A4 (1 sah./varaq)",
        value: "Kitob, 2 sah. karrali",
      },
      {
        label: "A5 buklet (2 sah./varaq)",
        value: "Varaqda 2 sah., 4 sah. karrali",
      },
      {
        label: "Mini A6 va 4-tadan-1 (4 sah./varaq)",
        value: "Kitob 2x2 to'r, 8 sah. karrali",
      },
    ],
    faqs: [
      {
        q: "Oddiy A4 hujjatni (varaqda 1 sah.) ikki tomondan qanday chop etish mumkin?",
        a: "«1 sah. / Oddiy A4» formatini tanlang. Kalkulyator 1-bosqich uchun toq sahifalarni, 2-bosqich uchun juft sahifalarni beradi. Birinchi tomonni chop eting, ko'rsatma bo'yicha to'plamni aylantiring (kerak bo'lsa «2-tomon uchun teskari tartib»ni yoqing) va ikkinchi bosqichni ishga tushiring.",
      },
      {
        q: "A6 cho'ntak bukleti uchun «varaqda 4 sahifa» rejimi oddiy 4-tadan-1 dan nimasi bilan farq qiladi?",
        a: "Oddiy «4-tadan-1» rejimida sahifalar har bir tomonda 2x2 to'r bo'yicha ketma-ket joylashadi — bu taqdimot va konspektlar uchun kesmasdan chop etishga qulay. «A6 buklet» rejimida ikkita A5 polosa ustma-ust joylashadi: chop etilgandan so'ng A4 varaq ko'ndalangiga ikkiga kesiladi va cho'ntak kitobchasiga buklanadi.",
      },
      {
        q: "Nima uchun fayl oxiriga bo'sh sahifalar qo'shish kerak?",
        a: "Bitta jismoniy A4 varaqqa ikki tomonlama chop etishda 2 sahifa (1 sah./varaqda), 4 sahifa (2 sah./varaqda) yoki 8 sahifa (4 sah./varaqda) sig'adi. Agar hujjat hajmi bu songa karrali bo'lmasa, oxiriga bo'sh sahifalar qo'shish printer mavjud bo'lmagan raqamni tashlab ketmasligini va tomonlar siljimasligini kafolatlaydi.",
      },
      {
        q: "Nima uchun kitobni 16-32 sahifali daftarlarga bo'lish kerak?",
        a: "Agar 30 ta A4 ofis qog'ozini birdaniga ikkiga buklasangiz, muqova qismi juda qalin bo'lib, chetki sahifalar tashqariga chiqib qoladi. 4-8 varaqli daftarlar tekis buklanadi va oson tikiladi yoki yelimlanadi.",
      },
    ],
  },
}

const qqBooklet: BookletPrinterCopy = {
  seo: {
    title: "Bir tárepleme printerde eki tárepleme basıp shıǵarıw hám bukletler",
    description:
      "Bir tárepleme printerde qolda eki tárepleme basıp shıǵarıw ushın betler tártibin esaplaw kalkulyatorı: ápiwayı A4 hújjetler (1 bet/bet), A5 buklet hám kitaplar (2 bet/bet) hám mini A6 / 4-ten-1.",
    keywords: [
      "eki tárepleme basıp shıǵarıw",
      "bir tárepleme printerde buklet basıp shıǵarıw",
      "broshyura betler tártibi",
      "A5 kitap basıp shıǵarıw",
      "A6 buklet",
      "tindy.uz",
    ],
    appName: "tindy.uz eki tárepleme basıp shıǵarıw hám bukletler",
    featureList: [
      "A4 qaǵazdıń bir tárepinde 1, 2 hám 4 betli qolda eki tárepleme basıp shıǵarıw",
      "Dápterlerge bólingen A5 bukletler hám A6 qalta kitapshaları ushın bet ornalastırıw",
      "Ápiwayı A4 hújjetler, 2-ten-1 tarqatpa materiallar hám 4-ten-1 slaydlar rejimi",
      "Word/PDF sazlamaları boyınsha másláhátler, hár bir qaǵaz sxeması hám barıs trekeri",
    ],
  },
  header: {
    badge: "Basıp shıǵarıw kalkulyatorı · A4 / A5 / A6",
    title: "Eki tárepleme basıp shıǵarıw hám bukletler",
    subtitle:
      "Bir tárepleme printerde qolda eki tárepleme basıp shıǵarıw ushın betler tártibin esaplań: ápiwayı A4 hújjetler (1 bet), A5 bukletler (2 bet) yamasa mini A6 format (4 bet).",
  },
  errors: {
    not_integer: "Pútin bet nomerlerin kirgiziń.",
    start_lt_1: "Baslanǵısh bet keminde 1 bolıwı kerek.",
    total_lt_1: "Keminde 1 bet kirgiziń.",
    end_lt_start:
      "Aqırǵı bet baslanǵısh betten úlken yamasa teń bolıwı kerek.",
    exceeds_max: `Esaplaw ushın maksimal diapazon: ${MAX_BOOKLET_PAGES} bet.`,
  },
  workbench: {
    errorHeading: "Betler diapazonın tekseriń",
    resetExampleBtn: "16 betlik mısal",
    blankPagesNotice: (isMultipleSigs, pagesPerSheet, blankCount) =>
      `${isMultipleSigs ? "Aqırǵı dápterdegi" : "Hújjetdegi"} betler sanı ${pagesPerSheet} ge eseli emes. Basıp shıǵarıwda dizimdegi barlıq nomerler bolıwı ushın Word yamasa PDF fayl aqırına ${blankCount} bos bet qosıń.`,
    wordLimitWarning: (isBooklet) =>
      isBooklet
        ? "Betler qatarı 250 belgiden uzın: Microsoft Word «Betler» maydanın 255 belgi menen shekleydi. Qatar qırqılmawı ushın «Dápterler boyınsha» rejimini (16 yamasa 24 bet) qosıń."
        : "Betler qatarı 250 belgiden uzın: Microsoft Word «Betler» maydanın 255 belgi menen shekleydi. Hújjetti «Óz bet diapazonı (dan / shekem)» arqalı bólip, mısalı 40 betten basıp shıǵarıń.",
  },
  controls: {
    asideAria: "Basıp shıǵarıw parametrleri",
    formatHeading: "Basıp shıǵarıw formatı",
    formatBadges: {
      sheetA4: "A4 qaǵaz",
      miniA6: "Mini A6",
      bookletA5: "A5 buklet",
      perSide: (pps) => `Tárepte ${pps} bet`,
    },
    pagesPerSideLabel: "A4 bir tárepindegi betler sanı",
    pagesPerSideMeta: {
      1: { title: "1 bet", subtitle: "Ápiwayı A4" },
      2: { title: "2 bet", subtitle: "A5 buklet" },
      4: { title: "4 bet", subtitle: "A6 / 4-ten-1" },
    },
    pagesShort: "bet",
    layoutTypeLabel: "Ornalastırıw túri",
    layoutBooklet: "Buklet",
    layoutStandard: "Ápiwayı",
    layoutDescriptions: {
      p1: "Ápiwayı eki tárepleme A4 basıp shıǵarıw: búklemesten qaǵazdıń hár bir tárepinde 1 bet.",
      p2Booklet:
        "A5 formatındaǵı kitapsha yamasa broshyura alıw ushın A4 qaǵazlardı oraydan ekige búkleń.",
      p2Standard:
        "Búklemesten bir tárepte eki bet: tarqatpa materiallar hám konspektler ushın qolaylı.",
      p4Booklet:
        "A4 qaǵazdı kóndeleńinen ekige kesiń, yarımlardı jaylastırıp A6 qalta kitapshasına búkleń.",
      p4Standard:
        "Búklemesten 2x2 torında tórt bet: slaydlar, lekciyalar hám esletpeler ushın qolaylı.",
    },
    docParamsHeading: "Hújjet parametrleri",
    totalPagesLabel: "Hújjetdegi jámi betler",
    totalPagesPlaceholder: "Mısalı, 120",
    quickVolumeLabel: "Kólemdi tez tańlaw",
    startPageLabel: "Qaysı betten",
    endPageLabel: "Qaysı betke shekem",
    customRangeTitle: "Óz bet diapazonı (dan / shekem)",
    customRangeSubtitle:
      "Baptı yamasa muqabanı bólek basıp shıǵarǵanda paydalı",
    assemblyLabel: "Kitaptı jıynaw usılı",
    modeSingle: "Bir broshyura",
    modeSignatures: "Dápterler boyınsha",
    signatureSizeHint: (pagesPerSheet) =>
      `Bir dápter ólshemi (${pagesPerSheet} betke eseli)`,
    sheetsShort: (count) => `${count} q. A4`,
    signatureRecommendText: (rawPageCount) =>
      `${rawPageCount} betlik kitaptı birden búklew qıyın: bólek dápterler etip basıp shıǵarıw hám tigiw qolaylıraq.`,
    signatureRecommendBtn: "Dápterlerge bóliw",
    reverseBackTitle: "2-tárep ushın keri tártip",
    reverseBackSubtitle:
      "Ádette tómengi lotoklı lazer printerlerde qosıladı, arqa lotoklı siyohlı printerlerde óshiriledi.",
    statSheetsA4: "A4 qaǵazlar",
    statSignatures: "Dápterler",
    statPagesPerSheet: "Qaǵazdaǵılar",
    statBlankPages: "Bos bet",
  },
  passes: {
    copyDefault: "Kóshiriw",
    copied: "Kóshirildi",
    passMarked: (passLabel) => `${passLabel} basıldı`,
    passMarkAction: (passLabel) => `${passLabel}tı belgilew`,
    hintsHeading: "Basıp shıǵarıw aynasında ne tańlaw kerek (Word / PDF)",
    hintPagesLabel: "Qaǵazda betler",
    hintOrientationLabel: "Baǵdar",
    hintAssemblyLabel: "Basılǵannan soń",
    hintsByMode: {
      p1: {
        pagesSetting: "Qaǵazda 1 bet",
        orientationSetting: "Kitap (A4)",
        assemblySetting: "Búklew kerek emes, oqıwǵa tayar",
        pass1SummarySuffix: "kitap baǵdarı, qaǵazda 1 bet",
      },
      p2Booklet: {
        pagesSetting: "Qaǵazda 2 bet",
        orientationSetting: "Word: Kitap, PDF: Albom",
        assemblySetting: "Toplamdı oraydan ekige búklew",
        pass1SummarySuffix: "qaǵazda 2 bet (Word yamasa PDF sıyaqlı)",
      },
      p2Standard: {
        pagesSetting: "Qaǵazda 2 bet",
        orientationSetting: "Word: Kitap, PDF: Albom",
        assemblySetting: "Búklew kerek emes, oqıwǵa tayar",
        pass1SummarySuffix: "qaǵazda 2 bet",
      },
      p4Booklet: {
        pagesSetting: "Qaǵazda 4 bet",
        orientationSetting: "Kitap (2x2 tor)",
        assemblySetting: "A4 tı kóndeleń kesip A6 ǵa búklew",
        pass1SummarySuffix: "kitap baǵdarı, qaǵazda 4 bet",
      },
      p4Standard: {
        pagesSetting: "Qaǵazda 4 bet",
        orientationSetting: "Kitap (2x2 tor)",
        assemblySetting: "Búklew kerek emes, oqıwǵa tayar",
        pass1SummarySuffix: "kitap baǵdarı, qaǵazda 4 bet",
      },
    },
    sigProgressTitle: "Dápterler boyınsha barıs:",
    sigProgressCount: (done, total) => `${done} / ${total}`,
    sigProgressSubtitle:
      "Toplamlar tegis búkleniwi ushın kitaptı bir dápterden basıp shıǵarıp búkleń.",
    viewSingleBtn: "Birden",
    viewTableBtn: "Kestede",
    resetMarksBtn: "Belgilerdi tazalaw",
    sigTabListAria: "Dápterdi tańlaw",
    sigTabLabel: (index) => `Dápter ${index}`,
    tableHeaders: {
      signature: "Dápter",
      pages: "Betler",
      sheetsA4: "A4 qaǵaz",
      pass1: "1-basqısh (Aldıńǵı)",
      pass2: "2-basqısh (Arqa)",
      status: "Jaǵdayı",
    },
    tableCopyBtn: "Kóshiriw",
    tablePass1Done: "1-basqısh tayar",
    tablePass1Todo: "1-tayar",
    tablePass2Done: "2-basqısh tayar",
    tablePass2Todo: "2-tayar",
    tableStatusDone: "Tayar",
    tableStatusPending: "Gezekte",
    advancedSummary:
      "Barlıq dápterler ushın ulıwma betler dizimi (tájiriybeliler ushın)",
    advancedAllFront: "Barlıq aldıńǵı tárepler izbe-iz",
    advancedAllBack: "Barlıq arqa tárepler izbe-iz",
    pass1Label: "1-basqısh",
    pass2Label: "2-basqısh",
    pass1Title: (sigIndex) =>
      sigIndex !== null
        ? `1-basqısh: Aldıńǵı tárep (Dápter ${sigIndex})`
        : "1-basqısh: Aldıńǵı tárep",
    pass1Subtitle: (start, end, sheetCount, suffix) =>
      `${start}-${end} betler, ${sheetCount} taza A4 qaǵaz kerek (${suffix}).`,
    pass1Aria: "1-basqısh ushın bet nomerleri",
    sheetsRangeBadge: (from, to) => `${from}-${to} qaǵazlar`,
    flipHeading: "2-basqıshtan aldın toplamdı qalay aylandırıw kerek",
    flipSteps: {
      step1: (sheetCount) =>
        `${sheetCount} A4 qaǵazdan turatuǵın toplamdı qaǵazlar tártibin ózgertpesten alıń.`,
      step2Reversed:
        "Toplamdı lotokqa taza tárepi menen qoyıń: birinshi bolıp aqırǵı qaǵaz kiredi (ádette tómengi lotoklı lazer printerlerde usınday), bul tómendegi qatarda álleqashan esapqa alınǵan.",
      step2Direct:
        "Toplamdı lotokqa taza tárepi menen jáne 1-qaǵaz birinshi ketetuǵın etip qoyıń (ádette arqa lotoklı siyohlı printerlerde usınday). Eger ústinde aqırǵı qaǵaz bolsa, shep tárepte «2-tárep ushın keri tártip»ti qosıń.",
      step3Rotate180:
        "Tómengi lotoklı lazer printerlerde (HP, Canon h.t.b.) salmastan aldın toplamdı stol ústinde 180° qa burıń, taza tárepi joqarıda qalsın: ózińizge jaqın bolǵan sheti printerge birinshi kiriwi kerek, bolmasa arqa tárepi teris basıladı.",
      step3NoRotate:
        "Tómengi lotoklı lazer printerlerde (HP, Canon h.t.b.) arqa táreptegi betlerdiń joqarısı aldıńǵı tárep penen sáykes keliwi ushın toplamdı 180° qa burmastan taza tárepin joqarıǵa qaratıp qoyıń.",
      step4:
        "2-basqısh qatarın «Betler» maydanına qoyıń hám arqa tárepti basıp shıǵarıwdı baslań.",
    },
    pass2Title: (sigIndex) =>
      sigIndex !== null
        ? `2-basqısh: Arqa tárep (Dápter ${sigIndex})`
        : "2-basqısh: Arqa tárep",
    pass2SubtitleReversed: (sheetCount) =>
      `Qaǵazlar tártibi ${sheetCount} ten 1 ge shekem keri aylandırıldı, hár bir qaǵazdaǵı betler toplamı saqlandı.`,
    pass2SubtitleDirect: (sheetCount) =>
      `1-qaǵazdan ${sheetCount}-qaǵazǵa shekem tuwrı jiberiw.`,
    pass2A6CutNote:
      " Basılǵannan soń A4 qaǵazlardı kóndeleńinen ekige kesiń, yarımlardı tártip penen jaylastırıp A6 kitapshasına búkleń.",
    pass2Aria: "2-basqısh ushın bet nomerleri",
    nextSignatureBtn: (nextIndex) => `Dápter ${nextIndex}`,
  },
  sheetMap: {
    getHeading: (pagesPerSide, layoutKind, sigIndex, totalSigs) => {
      if (pagesPerSide === 1) {
        return {
          heading: "A4 qaǵazlar sxeması (aldıńǵı hám arqa tárepler)",
          subtitle:
            "Hár bir A4 qaǵazdıń eki tárepinde búklemesten bir-birden bet basıladı.",
        }
      }
      if (pagesPerSide === 2 && layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `${sigIndex}-dápter ushın A4 qaǵazlar sxeması`
              : "Basıp shıǵarıw hám búklew ushın A4 qaǵazlar sxeması",
          subtitle:
            "Oraydaǵı punktir sızıq hár bir A4 qaǵazdı ekige búklew ornın kórsetedi.",
        }
      }
      if (pagesPerSide === 2) {
        return {
          heading: "A4 qaǵazlar sxeması (tárepte 2 bet)",
          subtitle:
            "Betler búklemesten A4 qaǵazdıń hár bir tárepinde shepten ońǵa jaylasadı.",
        }
      }
      if (layoutKind === "booklet") {
        return {
          heading:
            totalSigs > 1
              ? `${sigIndex}-dápter ushın A4 qaǵazlar sxeması (A6 kesiw hám búklew)`
              : "Kesiw hám búklew sızıǵı bar A4 qaǵazlar sxeması (A6)",
          subtitle:
            "Gorizontal punktir sızıq qaǵazdı ekige kesiw ornın, vertikal sızıq bolsa hár bir yarımdı búklew ornın kórsetedi.",
        }
      }
      return {
        heading: "A4 qaǵazlar sxeması (2x2 tor, tárepte 4 bet)",
        subtitle:
          "Tórt bet kespesten hám búklemesten A4 qaǵazdıń hár bir tárepine jaylastırıladı.",
      }
    },
    legendDocPage: "Hújjet beti",
    legendBlankPage: "Bos bet",
    legendCutLine: "Kesiw sızıǵı",
    sheetTitle: (sheetNumber) => `Qaǵaz ${sheetNumber}`,
    globalSheetNote: (globalNumber) => `(ulıwma №${globalNumber})`,
    pass2FeedOrder: (order) => `Arqa beriw: №${order}`,
    frontSideLabel: "Aldıńǵı (1-basqısh)",
    backSideLabel: "Arqa (2-basqısh)",
    slotBlank: "bos",
    slotPage: "bet",
    slotLeft: "shep",
    slotRight: "oń",
  },
  guide: {
    title: "Word, PDF hám brauzer ushın basıp shıǵarıw aynasın sazlaw",
    description:
      "Kalkulyator qálegen bir tárepleme printerde qolda eki tárepleme basıp shıǵarıw ushın anıq betler tártibin esaplaydı: ápiwayı A4 hújjetler hám 4-ten-1 slaydlardan baslap A5 kitaplar hám A6 qalta bukletlerine shekem.",
    specs: [
      {
        label: "Ápiwayı A4 (1 bet/qaǵaz)",
        value: "Kitap, 2 betke eseli",
      },
      {
        label: "A5 buklet (2 bet/qaǵaz)",
        value: "Qaǵazda 2 bet, 4 betke eseli",
      },
      {
        label: "Mini A6 hám 4-ten-1 (4 bet/qaǵaz)",
        value: "Kitap 2x2 tor, 8 betke eseli",
      },
    ],
    faqs: [
      {
        q: "Ápiwayı A4 hújjetti (qaǵazda 1 bet) eki tárepten qalay basıp shıǵarıwǵa boladı?",
        a: "«1 bet / Ápiwayı A4» formatın tańlań. Kalkulyator 1-basqısh ushın taq betlerdi, 2-basqısh ushın jup betlerdi beredi. Birinshi tárepti basıp shıǵarıń, kórsetpe boyınsha toplamdı aylandırıń (kerek bolsa «2-tárep ushın keri tártip»ti qosıń) hám ekinshi basqıshtı iske qosıń.",
      },
      {
        q: "A6 qalta bukleti ushın «qaǵazda 4 bet» rejimi ápiwayı 4-ten-1 den nemesi menen parıqlanadı?",
        a: "Ápiwayı «4-ten-1» rejiminde betler hár bir tárepte 2x2 tor boyınsha izbe-iz jaylasadı — bul prezentaciya hám konspektler ushın kespesten basıp shıǵarıwǵa qolaylı. «A6 buklet» rejiminde eki A5 polosa ústpe-úst jaylasadı: basılǵannan soń A4 qaǵaz kóndeleńinen ekige kesiledi hám qalta kitapshasına búklenedi.",
      },
      {
        q: "Ne ushın fayl aqırına bos betler qosıw kerek?",
        a: "Bir fizikalıq A4 qaǵazǵa eki tárepleme basıp shıǵarıwda 2 bet (1 bet/qaǵazda), 4 bet (2 bet/qaǵazda) yamasa 8 bet (4 bet/qaǵazda) sıyadı. Eger hújjet kólemi bul sanǵa eseli bolmasa, aqırına bos betler qosıw printer joq nomerdi taslap ketpewin hám tárepler jıljıp ketpewin kepilleydi.",
      },
      {
        q: "Ne ushın kitaptı 16-32 betlik dápterlerge bóliw kerek?",
        a: "Eger 30 A4 ofis qaǵazın birden ekige búkleseńiz, túbi júdá qalıń bolıp, shetki betler sırtqa shıǵıp qaladı. 4-8 qaǵazlı dápterler tegis búklenedi hám ańsat tigiledi yamasa jelimlenedi.",
      },
    ],
  },
}

const BOOKLET_COPY: Record<AppLang, BookletPrinterCopy> = {
  ru: ruBooklet,
  uz: uzBooklet,
  qq: qqBooklet,
}

export function getBookletPrinterCopy(lang: AppLang): BookletPrinterCopy {
  return BOOKLET_COPY[lang] ?? ruBooklet
}

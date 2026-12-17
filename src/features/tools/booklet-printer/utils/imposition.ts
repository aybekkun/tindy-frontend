import type {
  BookletCalculationResult,
  BookletConfig,
  BookletSheet,
  BookletSignaturePlan,
  LayoutKind,
  PagesPerSide,
  SheetSlot,
  SignatureSize,
} from "@/features/tools/booklet-printer/types/booklet"

export const PAGES_PER_SIDE_OPTIONS: readonly PagesPerSide[] = [1, 2, 4]

export const SIGNATURE_SIZE_OPTIONS_2UP: readonly SignatureSize[] = [
  16, 20, 24, 32,
]

export const SIGNATURE_SIZE_OPTIONS_4UP: readonly SignatureSize[] = [
  16, 24, 32, 48,
]

export const ALL_SIGNATURE_SIZES: readonly SignatureSize[] = [
  16, 20, 24, 32, 48,
]

export const PAGE_COUNT_PRESETS = [16, 32, 64, 120] as const

export const MAX_BOOKLET_PAGES = 2000

export const WORD_RANGE_CHAR_LIMIT = 250

export function getSignatureSizeOptions(
  pagesPerSide: PagesPerSide
): readonly SignatureSize[] {
  return pagesPerSide === 4
    ? SIGNATURE_SIZE_OPTIONS_4UP
    : SIGNATURE_SIZE_OPTIONS_2UP
}

export function getEffectiveLayoutKind(
  pagesPerSide: PagesPerSide,
  layoutKind: LayoutKind
): LayoutKind {
  return pagesPerSide === 1 ? "standard" : layoutKind
}

export function normalizeSignatureSize(
  pagesPerSide: PagesPerSide,
  size: SignatureSize
): SignatureSize {
  if (pagesPerSide === 4) {
    if (size === 20) return 24
    return SIGNATURE_SIZE_OPTIONS_4UP.includes(size) ? size : 32
  }
  if (size === 48) return 32
  return SIGNATURE_SIZE_OPTIONS_2UP.includes(size) ? size : 32
}

/**
 * Computes front/back A4 sheet page lists for a single chunk/signature across
 * 1-up, 2-up, and 4-up layouts (both standard and folded booklet).
 * When reverseBackPass is true, only physical sheet order is reversed while
 * preserving the page tuple within each sheet's back side.
 */
export function buildSignaturePlan(
  signatureIndex: number,
  realStart: number,
  realEnd: number,
  firstGlobalSheetNumber: number,
  pagesPerSide: PagesPerSide,
  effectiveLayoutKind: LayoutKind,
  reverseBackPass: boolean
): BookletSignaturePlan {
  const rawPageCount = realEnd - realStart + 1
  const pagesPerSheet = pagesPerSide * 2
  const paddedPageCount =
    Math.ceil(rawPageCount / pagesPerSheet) * pagesPerSheet
  const blankPageCount = paddedPageCount - rawPageCount
  const sheetCount = paddedPageCount / pagesPerSheet

  const makeSlot = (pageNumber: number): SheetSlot => ({
    pageNumber,
    isBlank: pageNumber > realEnd,
  })

  const sheets: BookletSheet[] = []

  for (let k = 0; k < sheetCount; k++) {
    let frontSlots: SheetSlot[]
    let backSlots: SheetSlot[]

    if (effectiveLayoutKind === "standard") {
      const base = realStart + k * pagesPerSheet
      frontSlots = Array.from({ length: pagesPerSide }, (_, idx) =>
        makeSlot(base + idx)
      )
      backSlots = Array.from({ length: pagesPerSide }, (_, idx) =>
        makeSlot(base + pagesPerSide + idx)
      )
    } else if (pagesPerSide === 2) {
      frontSlots = [
        makeSlot(realStart + (paddedPageCount - 1 - 2 * k)),
        makeSlot(realStart + 2 * k),
      ]
      backSlots = [
        makeSlot(realStart + (2 * k + 1)),
        makeSlot(realStart + (paddedPageCount - 2 - 2 * k)),
      ]
    } else {
      // 4-up A6 pocket booklet: two stacked A5 strips (s1 top, s2 bottom) per A4 sheet
      const s1 = 2 * k
      const s2 = 2 * k + 1
      frontSlots = [
        makeSlot(realStart + (paddedPageCount - 1 - 2 * s1)),
        makeSlot(realStart + 2 * s1),
        makeSlot(realStart + (paddedPageCount - 1 - 2 * s2)),
        makeSlot(realStart + 2 * s2),
      ]
      backSlots = [
        makeSlot(realStart + (2 * s1 + 1)),
        makeSlot(realStart + (paddedPageCount - 2 - 2 * s1)),
        makeSlot(realStart + (2 * s2 + 1)),
        makeSlot(realStart + (paddedPageCount - 2 - 2 * s2)),
      ]
    }

    sheets.push({
      sheetNumber: k + 1,
      globalSheetNumber: firstGlobalSheetNumber + k,
      pass2FeedOrder: reverseBackPass ? sheetCount - k : k + 1,
      frontSlots,
      backSlots,
    })
  }

  const frontPages = sheets.flatMap((sheet) =>
    sheet.frontSlots.map((slot) => slot.pageNumber)
  )

  const backSheetOrder = reverseBackPass ? [...sheets].reverse() : sheets
  const backPages = backSheetOrder.flatMap((sheet) =>
    sheet.backSlots.map((slot) => slot.pageNumber)
  )

  return {
    signatureIndex,
    startPage: realStart,
    endPage: realEnd,
    rawPageCount,
    paddedPageCount,
    blankPageCount,
    sheetCount,
    sheets,
    frontPages,
    backPages,
    frontString: frontPages.join(","),
    backString: backPages.join(","),
  }
}

/**
 * Validates input bounds and calculates manual duplex print sequences for
 * 1-up A4, 2-up A5/2-in-1, or 4-up A6/4-in-1 layouts.
 */
export function calculateBookletPlan(
  config: BookletConfig
): BookletCalculationResult {
  const startPage = config.useCustomRange ? config.startPage : 1
  const endPage = config.useCustomRange ? config.endPage : config.totalPages

  if (!Number.isInteger(startPage) || !Number.isInteger(endPage)) {
    return {
      ok: false,
      errorCode: "not_integer",
    }
  }

  if (startPage < 1) {
    return {
      ok: false,
      errorCode: "start_lt_1",
    }
  }

  if (!config.useCustomRange && endPage < 1) {
    return {
      ok: false,
      errorCode: "total_lt_1",
    }
  }

  if (endPage < startPage) {
    return {
      ok: false,
      errorCode: "end_lt_start",
    }
  }

  const rawPageCount = endPage - startPage + 1

  if (rawPageCount > MAX_BOOKLET_PAGES) {
    return {
      ok: false,
      errorCode: "exceeds_max",
    }
  }

  const effectiveLayout = getEffectiveLayoutKind(
    config.pagesPerSide,
    config.layoutKind
  )
  const effectiveSigSize = normalizeSignatureSize(
    config.pagesPerSide,
    config.signatureSize
  )
  const useSignatures =
    effectiveLayout === "booklet" && config.mode === "signatures"

  const chunks: Array<{ start: number; end: number }> = []

  if (!useSignatures) {
    chunks.push({ start: startPage, end: endPage })
  } else {
    for (
      let cursor = startPage;
      cursor <= endPage;
      cursor += effectiveSigSize
    ) {
      chunks.push({
        start: cursor,
        end: Math.min(cursor + effectiveSigSize - 1, endPage),
      })
    }
  }

  const signatures: BookletSignaturePlan[] = []
  let globalSheetCursor = 1

  chunks.forEach((chunk, index) => {
    const sig = buildSignaturePlan(
      index + 1,
      chunk.start,
      chunk.end,
      globalSheetCursor,
      config.pagesPerSide,
      effectiveLayout,
      config.reverseBackPass
    )
    signatures.push(sig)
    globalSheetCursor += sig.sheetCount
  })

  const totalPaddedPages = signatures.reduce(
    (sum, sig) => sum + sig.paddedPageCount,
    0
  )
  const totalBlankPages = signatures.reduce(
    (sum, sig) => sum + sig.blankPageCount,
    0
  )
  const totalSheets = signatures.reduce((sum, sig) => sum + sig.sheetCount, 0)

  const allFrontPages = signatures.flatMap((sig) => sig.frontPages)
  const allSheets = signatures.flatMap((sig) => sig.sheets)
  const allBackSheets = config.reverseBackPass
    ? [...allSheets].reverse()
    : allSheets
  const allBackPages = allBackSheets.flatMap((sheet) =>
    sheet.backSlots.map((slot) => slot.pageNumber)
  )

  const allFrontString = allFrontPages.join(",")
  const allBackString = allBackPages.join(",")

  const anyExceedsWordLimit = signatures.some(
    (sig) =>
      sig.frontString.length > WORD_RANGE_CHAR_LIMIT ||
      sig.backString.length > WORD_RANGE_CHAR_LIMIT
  )

  return {
    ok: true,
    pagesPerSide: config.pagesPerSide,
    layoutKind: effectiveLayout,
    pagesPerSheet: config.pagesPerSide * 2,
    startPage,
    endPage,
    rawPageCount,
    totalPaddedPages,
    totalBlankPages,
    totalSheets,
    signatures,
    allFrontString,
    allBackString,
    anyExceedsWordLimit,
  }
}

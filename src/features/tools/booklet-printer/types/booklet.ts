export type PagesPerSide = 1 | 2 | 4

export type LayoutKind = "booklet" | "standard"

export type BookletMode = "single" | "signatures"

export type SignatureSize = 16 | 20 | 24 | 32 | 48

export type BookletPlanErrorCode =
  | "not_integer"
  | "start_lt_1"
  | "total_lt_1"
  | "end_lt_start"
  | "exceeds_max"

export interface BookletConfig {
  pagesPerSide: PagesPerSide
  layoutKind: LayoutKind
  useCustomRange: boolean
  totalPages: number
  startPage: number
  endPage: number
  mode: BookletMode
  signatureSize: SignatureSize
  reverseBackPass: boolean
}

export interface SheetSlot {
  pageNumber: number
  isBlank: boolean
}

export interface BookletSheet {
  sheetNumber: number
  globalSheetNumber: number
  pass2FeedOrder: number
  frontSlots: SheetSlot[]
  backSlots: SheetSlot[]
}

export interface BookletSignaturePlan {
  signatureIndex: number
  startPage: number
  endPage: number
  rawPageCount: number
  paddedPageCount: number
  blankPageCount: number
  sheetCount: number
  sheets: BookletSheet[]
  frontPages: number[]
  backPages: number[]
  frontString: string
  backString: string
}

export type BookletCalculationResult =
  | {
      ok: true
      pagesPerSide: PagesPerSide
      layoutKind: LayoutKind
      pagesPerSheet: number
      startPage: number
      endPage: number
      rawPageCount: number
      totalPaddedPages: number
      totalBlankPages: number
      totalSheets: number
      signatures: BookletSignaturePlan[]
      allFrontString: string
      allBackString: string
      anyExceedsWordLimit: boolean
    }
  | {
      ok: false
      errorCode: BookletPlanErrorCode
    }

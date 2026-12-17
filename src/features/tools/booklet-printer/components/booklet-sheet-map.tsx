import type { SignaturePassProgress } from "@/features/tools/booklet-printer/components/booklet-print-passes"
import type { BookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"
import type {
  BookletSignaturePlan,
  LayoutKind,
  PagesPerSide,
  SheetSlot,
} from "@/features/tools/booklet-printer/types/booklet"
import { cn } from "@/lib/utils"

interface BookletSheetMapProps {
  signature: BookletSignaturePlan
  totalSignatures: number
  pagesPerSide: PagesPerSide
  layoutKind: LayoutKind
  progress?: SignaturePassProgress
  copy: BookletPrinterCopy["sheetMap"]
}

function SheetSideGrid({
  slots,
  pagesPerSide,
  layoutKind,
  isHighlighted,
  copy,
}: {
  slots: SheetSlot[]
  pagesPerSide: PagesPerSide
  layoutKind: LayoutKind
  isHighlighted: boolean
  copy: BookletPrinterCopy["sheetMap"]
}) {
  if (pagesPerSide === 1) {
    const slot = slots[0]
    return (
      <div
        className={cn(
          "flex min-h-20 flex-col items-center justify-center rounded-xl bg-secondary/70 p-2 text-center",
          isHighlighted
            ? "ring-2 ring-brand ring-inset"
            : "ring-1 ring-border ring-inset",
          slot?.isBlank && "opacity-65"
        )}
      >
        <span
          className={cn(
            "font-mono text-lg font-bold",
            slot?.isBlank ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {slot?.pageNumber}
        </span>
        <span className="text-xs text-muted-foreground">
          {slot?.isBlank ? copy.slotBlank : copy.slotPage}
        </span>
      </div>
    )
  }

  if (pagesPerSide === 2) {
    return (
      <div
        className={cn(
          "grid grid-cols-2 rounded-xl bg-secondary/70 p-1",
          isHighlighted
            ? "ring-2 ring-brand ring-inset"
            : "ring-1 ring-border ring-inset"
        )}
      >
        {slots.map((slot, idx) => (
          <div
            key={`${idx}-${slot.pageNumber}`}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center px-2 py-2 text-center",
              idx === 0 &&
                (layoutKind === "booklet"
                  ? "border-r border-dashed border-muted-foreground/50"
                  : "border-r border-border"),
              slot.isBlank && "opacity-65"
            )}
          >
            <span
              className={cn(
                "font-mono text-base font-bold",
                slot.isBlank ? "text-muted-foreground" : "text-foreground"
              )}
            >
              {slot.pageNumber}
            </span>
            <span className="text-xs text-muted-foreground">
              {slot.isBlank
                ? copy.slotBlank
                : idx === 0
                  ? copy.slotLeft
                  : copy.slotRight}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 rounded-xl bg-secondary/70 p-1",
        isHighlighted
          ? "ring-2 ring-brand ring-inset"
          : "ring-1 ring-border ring-inset"
      )}
    >
      {slots.map((slot, idx) => {
        const isLeftCol = idx % 2 === 0
        const isTopRow = idx < 2
        return (
          <div
            key={`${idx}-${slot.pageNumber}`}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center px-1.5 py-1.5 text-center",
              isLeftCol &&
                (layoutKind === "booklet"
                  ? "border-r border-dashed border-muted-foreground/50"
                  : "border-r border-border"),
              isTopRow &&
                (layoutKind === "booklet"
                  ? "border-b-2 border-dashed border-brand"
                  : "border-b border-border"),
              slot.isBlank && "opacity-65"
            )}
          >
            <span
              className={cn(
                "font-mono text-sm font-bold",
                slot.isBlank ? "text-muted-foreground" : "text-foreground"
              )}
            >
              {slot.pageNumber}
            </span>
            {slot.isBlank ? (
              <span className="text-xs text-muted-foreground">
                {copy.slotBlank}
              </span>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export function BookletSheetMap({
  signature,
  totalSignatures,
  pagesPerSide,
  layoutKind,
  progress,
  copy,
}: BookletSheetMapProps) {
  const isFrontDone = Boolean(progress?.front)
  const isBackDone = Boolean(progress?.back)
  const headingCopy = copy.getHeading(
    pagesPerSide,
    layoutKind,
    signature.signatureIndex,
    totalSignatures
  )

  return (
    <section
      aria-labelledby="booklet-sheet-map-heading"
      className="space-y-5 border-t border-border pt-8"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2
            id="booklet-sheet-map-heading"
            className="font-display text-2xl font-semibold tracking-tight text-foreground"
          >
            {headingCopy.heading}
          </h2>
          <p className="text-sm text-muted-foreground">
            {headingCopy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-sm bg-foreground"
            />
            <span>{copy.legendDocPage}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-sm border border-dashed border-muted-foreground"
            />
            <span>{copy.legendBlankPage}</span>
          </span>
          {pagesPerSide === 4 && layoutKind === "booklet" ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-4 border-t-2 border-dashed border-brand"
              />
              <span>{copy.legendCutLine}</span>
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {signature.sheets.map((sheet) => (
          <article
            key={sheet.globalSheetNumber}
            className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="font-semibold text-foreground">
                {copy.sheetTitle(sheet.sheetNumber)}
                {totalSignatures > 1 ? (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {copy.globalSheetNote(sheet.globalSheetNumber)}
                  </span>
                ) : null}
              </div>
              <span className="text-xs text-muted-foreground">
                {copy.pass2FeedOrder(sheet.pass2FeedOrder)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1.5">
                <span
                  className={cn(
                    "block text-xs font-semibold",
                    isFrontDone ? "text-success" : "text-muted-foreground"
                  )}
                >
                  {copy.frontSideLabel}
                </span>
                <SheetSideGrid
                  slots={sheet.frontSlots}
                  pagesPerSide={pagesPerSide}
                  layoutKind={layoutKind}
                  isHighlighted={false}
                  copy={copy}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <span
                  className={cn(
                    "block text-xs font-semibold",
                    isBackDone
                      ? "text-success"
                      : isFrontDone
                        ? "text-brand"
                        : "text-muted-foreground"
                  )}
                >
                  {copy.backSideLabel}
                </span>
                <SheetSideGrid
                  slots={sheet.backSlots}
                  pagesPerSide={pagesPerSide}
                  layoutKind={layoutKind}
                  isHighlighted={isFrontDone && !isBackDone}
                  copy={copy}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

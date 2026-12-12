import { cn } from "cn"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  Maximize2Icon,
  Minimize2Icon,
  RotateCwIcon,
  Rows3Icon,
  SearchIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useTranslation } from "@/hooks/use-translation"
import type { UseFiltersReturn } from "@/hooks/use-filters"

export type TableDensity = "large" | "middle" | "small"

export type DataTableColumn<T = Record<string, unknown>> = {
  key?: string
  dataIndex?: keyof T & string
  title: React.ReactNode
  width?: number | string
  align?: "left" | "center" | "right"
  /** Заблокированная колонка (не скрывается через пикер столбцов) */
  locked?: boolean
  render?: (value: T[keyof T], record: T, index: number) => React.ReactNode
}

export type DataTableProps<
  T extends object = Record<string, unknown>,
  TFilters extends Record<string, unknown> = Record<string, unknown>,
> = {
  columns: DataTableColumn<T>[]
  rows?: T[]
  total: number
  loading?: boolean
  rowKey?: keyof T | ((row: T) => string | number)
  filterState?: UseFiltersReturn<TFilters>
  page?: number
  pageSize?: number
  onPageChange?: (page: number, pageSize: number) => void
  search?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  onRefresh?: () => void
  filters?: React.ReactNode
  title?: React.ReactNode
  extra?: React.ReactNode
  emptyMessage?: React.ReactNode
}

const DENSITY_CELL_CLASS: Record<TableDensity, string> = {
  large: "py-3.5 px-3",
  middle: "py-2.5 px-3",
  small: "py-1.5 px-2.5 text-xs",
}

const ALIGN_CLASS = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const

function getColumnKey<T>(col: DataTableColumn<T>, idx: number): string {
  return String(col.key ?? col.dataIndex ?? `col_${idx}`)
}

export function DataTable<
  T extends object = Record<string, unknown>,
  TFilters extends Record<string, unknown> = Record<string, unknown>,
>({
  columns,
  rows = [],
  total,
  loading = false,
  rowKey = "id" as keyof T,
  filterState,
  page: propPage,
  pageSize: propPageSize,
  onPageChange: propOnPageChange,
  search: propSearch,
  onSearchChange: propOnSearchChange,
  searchPlaceholder,
  onRefresh,
  filters,
  title,
  extra,
  emptyMessage,
}: DataTableProps<T, TFilters>) {
  const { t } = useTranslation()
  const resolvedSearchPlaceholder = searchPlaceholder ?? t("common.search")
  const resolvedEmptyMessage = emptyMessage ?? t("common.nothingFound")
  const shellRef = React.useRef<HTMLDivElement>(null)

  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set())
  const [density, setDensity] = React.useState<TableDensity>("middle")
  const [fullscreen, setFullscreen] = React.useState(false)

  const page = filterState
    ? Number(filterState.filters.page) || 1
    : (propPage ?? 1)

  const pageSize = filterState
    ? Number(filterState.filters.limit) || 10
    : (propPageSize ?? 10)

  const externalSearch = filterState
    ? ((filterState.filters.search as string | undefined) ?? "")
    : (propSearch ?? "")

  const [prevExternalSearch, setPrevExternalSearch] =
    React.useState(externalSearch)
  const [searchInput, setSearchInput] = React.useState(externalSearch)
  const searchTimerRef = React.useRef<number | undefined>(undefined)

  if (externalSearch !== prevExternalSearch) {
    setPrevExternalSearch(externalSearch)
    setSearchInput(externalSearch)
  }

  React.useEffect(() => {
    return () => {
      window.clearTimeout(searchTimerRef.current)
    }
  }, [])

  function handlePageChange(nextPage: number, nextSize: number) {
    if (filterState) {
      filterState.setFilters({
        page: nextPage,
        limit: nextSize,
      } as unknown as Partial<TFilters>)
    } else {
      propOnPageChange?.(nextPage, nextSize)
    }
  }

  function handleSearchChange(nextValue: string) {
    setSearchInput(nextValue)
    window.clearTimeout(searchTimerRef.current)

    const delay = nextValue.trim() === "" ? 0 : 300
    searchTimerRef.current = window.setTimeout(() => {
      const normalized = nextValue.trim()
      if (filterState) {
        filterState.setFilters({
          search: normalized || undefined,
          page: 1,
        } as unknown as Partial<TFilters>)
      } else {
        propOnSearchChange?.(normalized)
      }
    }, delay)
  }

  const visibleColumns = React.useMemo(
    () =>
      columns.filter(
        (col, idx) => col.locked || !hidden.has(getColumnKey(col, idx))
      ),
    [columns, hidden]
  )

  const resolveRowKey = React.useCallback(
    (record: T, index: number): string | number => {
      if (typeof rowKey === "function") return rowKey(record)
      const val = record[rowKey]
      if (typeof val === "string" || typeof val === "number") return val
      return index
    },
    [rowKey]
  )

  function toggleColumn(key: string) {
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleFullscreen() {
    const el = shellRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen().then(() => setFullscreen(false))
    } else {
      void el.requestFullscreen().then(() => setFullscreen(true))
    }
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const canPrevious = page > 1
  const canNext = page < pageCount
  const sizeOptions = PAGE_SIZE_OPTIONS.includes(
    pageSize as (typeof PAGE_SIZE_OPTIONS)[number]
  )
    ? PAGE_SIZE_OPTIONS
    : [...PAGE_SIZE_OPTIONS, pageSize].sort((a, b) => a - b)

  const hideableColumns = columns
    .map((col, idx) => ({ col, colKey: getColumnKey(col, idx) }))
    .filter(({ col }) => !col.locked)

  return (
    <div
      ref={shellRef}
      className={cn(fullscreen && "h-dvh overflow-auto bg-background p-4")}
    >
      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            {title ? (
              typeof title === "string" ? (
                <h2 className="text-base font-semibold">{title}</h2>
              ) : (
                title
              )
            ) : null}

            <InputGroup className="w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                aria-label={resolvedSearchPlaceholder}
                placeholder={resolvedSearchPlaceholder}
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
              />
              {searchInput ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label={t("common.clearSearch")}
                    onClick={() => handleSearchChange("")}
                  >
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>

            {filters}
          </div>

          <div className="flex items-center gap-1">
            {extra}

            {onRefresh ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("common.refresh")}
                title={t("common.refresh")}
                onClick={onRefresh}
                disabled={loading}
              >
                <RotateCwIcon className={loading ? "animate-spin" : ""} />
              </Button>
            ) : null}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("table.densityAria")}
                  title={t("table.densityAria")}
                >
                  <Rows3Icon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuLabel>{t("table.densityLabel")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={density}
                  onValueChange={(value) => setDensity(value as TableDensity)}
                >
                  <DropdownMenuRadioItem value="large">
                    {t("table.densityLarge")}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="middle">
                    {t("table.densityMiddle")}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="small">
                    {t("table.densitySmall")}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {hideableColumns.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("table.columns")}
                    title={t("table.columns")}
                  >
                    <Settings2Icon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>{t("table.columns")}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {hideableColumns.map(({ col, colKey }) => (
                    <DropdownMenuCheckboxItem
                      key={colKey}
                      checked={!hidden.has(colKey)}
                      onSelect={(event) => event.preventDefault()}
                      onCheckedChange={() => toggleColumn(colKey)}
                    >
                      {typeof col.title === "string" ? col.title : colKey}
                    </DropdownMenuCheckboxItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setHidden(new Set())}>
                    {t("table.resetColumns")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={
                fullscreen
                  ? t("table.exitFullscreen")
                  : t("table.enterFullscreen")
              }
              title={
                fullscreen
                  ? t("table.exitFullscreen")
                  : t("table.enterFullscreen")
              }
              onClick={toggleFullscreen}
            >
              {fullscreen ? <Minimize2Icon /> : <Maximize2Icon />}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {visibleColumns.map((col, idx) => (
                  <TableHead
                    key={getColumnKey(col, idx)}
                    className={cn(
                      "px-3",
                      col.align ? ALIGN_CLASS[col.align] : "text-left"
                    )}
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {col.title}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody
              className={cn(loading && rows.length > 0 && "opacity-60")}
            >
              {loading && rows.length === 0 ? (
                Array.from({ length: Math.min(pageSize, 5) }).map((_, rIdx) => (
                  <TableRow key={`skeleton-${rIdx}`}>
                    {visibleColumns.map((col, cIdx) => (
                      <TableCell
                        key={`skeleton-cell-${rIdx}-${getColumnKey(col, cIdx)}`}
                        className={DENSITY_CELL_CLASS[density]}
                      >
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : rows.length > 0 ? (
                rows.map((record, rIdx) => (
                  <TableRow key={resolveRowKey(record, rIdx)}>
                    {visibleColumns.map((col, cIdx) => {
                      const rawValue = col.dataIndex
                        ? record[col.dataIndex]
                        : (undefined as unknown as T[keyof T])
                      const content = col.render
                        ? col.render(rawValue, record, rIdx)
                        : rawValue === null || rawValue === undefined
                          ? "—"
                          : String(rawValue)

                      return (
                        <TableCell
                          key={getColumnKey(col, cIdx)}
                          className={cn(
                            "align-middle whitespace-normal",
                            DENSITY_CELL_CLASS[density],
                            col.align ? ALIGN_CLASS[col.align] : "text-left"
                          )}
                        >
                          {content}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={Math.max(1, visibleColumns.length)}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {resolvedEmptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground tabular-nums">
              {t("table.total")}{" "}
              <span className="font-medium text-foreground">{total}</span>
            </span>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">{t("table.rows")}</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => handlePageChange(1, Number(value))}
                >
                  <SelectTrigger size="sm" className="w-18">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent side="top">
                    <SelectGroup>
                      {sizeOptions.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <span className="font-medium tabular-nums">
                {page} / {pageCount}
              </span>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("table.firstPage")}
                  disabled={!canPrevious}
                  onClick={() => handlePageChange(1, pageSize)}
                >
                  <ChevronsLeftIcon />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("table.prevPage")}
                  disabled={!canPrevious}
                  onClick={() => handlePageChange(page - 1, pageSize)}
                >
                  <ChevronLeftIcon />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("table.nextPage")}
                  disabled={!canNext}
                  onClick={() => handlePageChange(page + 1, pageSize)}
                >
                  <ChevronRightIcon />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("table.lastPage")}
                  disabled={!canNext}
                  onClick={() => handlePageChange(pageCount, pageSize)}
                >
                  <ChevronsRightIcon />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

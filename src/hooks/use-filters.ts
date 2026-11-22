import { useNavigate, useSearch } from "@tanstack/react-router"
import * as React from "react"

import { cleanQueryParams, type BaseSearchParams } from "@/lib/search-params"

export type UseFiltersReturn<
  T extends Record<string, unknown> = BaseSearchParams,
> = {
  filters: Partial<T>
  setFilters: (partial: Partial<T>) => void
  resetFilters: () => void
}

export function useFilters<
  T extends Record<string, unknown> = BaseSearchParams,
>(): UseFiltersReturn<T> {
  const navigate = useNavigate()
  const rawSearch = useSearch({ strict: false })
  const filters = rawSearch as Partial<T>

  const setFilters = React.useCallback(
    (partial: Partial<T>) => {
      const hasExplicitPage = Object.prototype.hasOwnProperty.call(
        partial,
        "page"
      )

      void navigate({
        to: ".",
        replace: true,
        search: ((prev: Record<string, unknown>) =>
          cleanQueryParams({
            ...prev,
            ...(hasExplicitPage ? {} : { page: undefined }),
            ...partial,
          })) as never,
      })
    },
    [navigate]
  )

  const resetFilters = React.useCallback(() => {
    void navigate({
      to: ".",
      replace: true,
      search: (() => ({})) as never,
    })
  }, [navigate])

  return { filters, setFilters, resetFilters }
}

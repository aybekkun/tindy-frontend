import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { listTodosOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { listTodos } from "@/lib/api/generated/sdk.gen"
import type { ListTodosResponse } from "@/lib/api/generated/types.gen"
import type { QueryConfig } from "@/lib/react-query"
import { cleanQueryParams } from "@/lib/search-params"
import type { GetTodosParams } from "@/types/api"

export function getTodos(
  params: GetTodosParams = {}
): Promise<ListTodosResponse> {
  return listTodos({
    query: cleanQueryParams(params) as GetTodosParams,
    throwOnError: true,
  }).then((res) => res.data)
}

export function getTodosQueryOptions(params: GetTodosParams = {}) {
  return listTodosOptions({
    query: cleanQueryParams(params) as GetTodosParams,
  })
}

type UseTodosOptions = {
  params?: GetTodosParams
  queryConfig?: QueryConfig<typeof getTodosQueryOptions>
}

export function useTodos({ params, queryConfig }: UseTodosOptions = {}) {
  return useQuery({
    placeholderData: keepPreviousData,
    ...getTodosQueryOptions(params),
    ...queryConfig,
  })
}

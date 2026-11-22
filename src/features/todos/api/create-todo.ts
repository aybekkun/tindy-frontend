import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiPost } from "@/lib/api-client"
import { listTodosQueryKey } from "@/lib/api/generated/@tanstack/react-query.gen"
import { createTodo as createTodoSdk } from "@/lib/api/generated/sdk.gen"
import type { MutationConfig } from "@/lib/react-query"
import type { CreateTodoInput, Todo } from "@/types/api"

export async function createTodo(
  payload: CreateTodoInput | FormData
): Promise<Todo> {
  if (payload instanceof FormData) {
    return apiPost<Todo>("/api/v1/todos", payload)
  }

  const { data } = await createTodoSdk({
    body: payload,
    throwOnError: true,
  })
  return data.data
}

type UseCreateTodoOptions = {
  mutationConfig?: MutationConfig<typeof createTodo>
}

export function useCreateTodo({ mutationConfig }: UseCreateTodoOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, onError, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    mutationFn: createTodo,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: listTodosQueryKey() })
      toast.success("Задача создана")
      return onSuccess?.(...args)
    },
    onError: (error, ...rest) => {
      toast.error(error.message)
      return onError?.(error, ...rest)
    },
    ...restConfig,
  })
}

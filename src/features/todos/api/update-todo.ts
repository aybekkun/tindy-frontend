import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { api } from "@/lib/api-client"
import {
  getTodoByIdQueryKey,
  listTodosQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { updateTodo as updateTodoSdk } from "@/lib/api/generated/sdk.gen"
import type { UpdateTodoResponse } from "@/lib/api/generated/types.gen"
import type { MutationConfig } from "@/lib/react-query"
import type { Todo, UpdateTodoInput } from "@/types/api"

export type UpdateTodoVariables = {
  id: string
  data: UpdateTodoInput | FormData
}

export async function updateTodo({
  id,
  data,
}: UpdateTodoVariables): Promise<Todo> {
  if (data instanceof FormData) {
    const response = await api.patch<UpdateTodoResponse>(
      `/api/v1/todos/${id}`,
      data
    )
    return response.data.data
  }

  const { data: result } = await updateTodoSdk({
    path: { id },
    body: data,
    throwOnError: true,
  })
  return result.data
}

type UseUpdateTodoOptions = {
  mutationConfig?: MutationConfig<typeof updateTodo>
}

export function useUpdateTodo({ mutationConfig }: UseUpdateTodoOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, onError, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    mutationFn: updateTodo,
    onSuccess: (todo, ...rest) => {
      void queryClient.invalidateQueries({ queryKey: listTodosQueryKey() })
      void queryClient.invalidateQueries({
        queryKey: getTodoByIdQueryKey({ path: { id: todo.id } }),
      })
      toast.success("Задача обновлена")
      return onSuccess?.(todo, ...rest)
    },
    onError: (error, ...rest) => {
      toast.error(error.message)
      return onError?.(error, ...rest)
    },
    ...restConfig,
  })
}

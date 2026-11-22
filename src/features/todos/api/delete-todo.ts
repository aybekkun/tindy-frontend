import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  getTodoByIdQueryKey,
  listTodosQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { deleteTodo as deleteTodoSdk } from "@/lib/api/generated/sdk.gen"
import type { MutationConfig } from "@/lib/react-query"
import type { DeleteTodoResult } from "@/types/api"

export async function deleteTodo(id: string): Promise<DeleteTodoResult> {
  const { data } = await deleteTodoSdk({
    path: { id },
    throwOnError: true,
  })
  return data.data
}

type UseDeleteTodoOptions = {
  mutationConfig?: MutationConfig<typeof deleteTodo>
}

export function useDeleteTodo({ mutationConfig }: UseDeleteTodoOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, onError, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (data, id, ...rest) => {
      queryClient.removeQueries({
        queryKey: getTodoByIdQueryKey({ path: { id } }),
      })
      void queryClient.invalidateQueries({ queryKey: listTodosQueryKey() })
      toast.success("Задача удалена")
      return onSuccess?.(data, id, ...rest)
    },
    onError: (error, ...rest) => {
      toast.error(error.message)
      return onError?.(error, ...rest)
    },
    ...restConfig,
  })
}

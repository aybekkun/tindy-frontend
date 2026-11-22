import {
  FormDrawer,
  FormFileUpload,
  FormInput,
  FormTextarea,
  useUpload,
} from "@/components"
import { useFormKey } from "@/stores/form-store"
import type { Todo } from "@/types/api"

import { todoFormSchema, useUpdateTodo, type TodoFormValues } from "../api"

export function UpdateTodo() {
  const { params: editingTodo, closeForm } = useFormKey<Todo>("todo-form")
  const { prepareFormData } = useUpload()

  const updateMutation = useUpdateTodo({
    mutationConfig: {
      onSuccess: () => {
        closeForm()
      },
    },
  })

  const handleFinish = async (values: TodoFormValues) => {
    if (!editingTodo?.id) return

    const files = values.files ?? []
    const hasNewFiles = files.some((item) => Boolean(item.originFileObj))
    const filesChanged =
      hasNewFiles || files.length !== editingTodo.files.length

    const data = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
    }

    if (hasNewFiles) {
      await updateMutation.mutateAsync({
        id: editingTodo.id,
        data: prepareFormData(data, files),
      })
      return
    }

    await updateMutation.mutateAsync({
      id: editingTodo.id,
      data: {
        ...data,
        ...(filesChanged
          ? {
              existingFiles: files
                .filter((item) => Boolean(item.url))
                .map((item) => ({
                  id: item.id ?? item.uid,
                  name: item.name,
                  url: item.url!,
                  size: item.size,
                  mimeType: item.mimeType,
                })),
            }
          : {}),
      },
    })
  }

  return (
    <FormDrawer<TodoFormValues>
      formKey="todo-form"
      title="Редактировать задачу"
      schema={todoFormSchema}
      confirmLoading={updateMutation.isPending}
      onFinish={handleFinish}
      okText="Сохранить"
      destroyOnHidden
    >
      <FormInput
        name="title"
        label="Название задачи"
        placeholder="Например: Проверить отчёт"
      />

      <FormTextarea
        name="description"
        label="Описание"
        rows={3}
        placeholder="Дополнительные детали задачи..."
      />

      <FormFileUpload name="files" label="Прикреплённые файлы" maxCount={5} />
    </FormDrawer>
  )
}

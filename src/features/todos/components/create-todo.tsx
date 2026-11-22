import { PlusIcon } from "lucide-react"
import { useState } from "react"

import {
  FormDrawer,
  FormFileUpload,
  FormInput,
  FormTextarea,
  useUpload,
} from "@/components"
import { Button } from "@/components/ui/button"

import { todoFormSchema, useCreateTodo, type TodoFormValues } from "../api"

export function CreateTodo() {
  const [open, setOpen] = useState(false)
  const { prepareFormData } = useUpload()

  const createMutation = useCreateTodo({
    mutationConfig: {
      onSuccess: () => {
        setOpen(false)
      },
    },
  })

  const handleFinish = async (values: TodoFormValues) => {
    const files = values.files ?? []
    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
    }

    if (files.length > 0) {
      await createMutation.mutateAsync(prepareFormData(payload, files))
      return
    }

    await createMutation.mutateAsync({
      title: payload.title,
      ...(payload.description ? { description: payload.description } : {}),
    })
  }

  return (
    <FormDrawer<TodoFormValues>
      title="Новая задача"
      open={open}
      onOpenChange={setOpen}
      schema={todoFormSchema}
      trigger={
        <Button>
          <PlusIcon />
          Создать задачу
        </Button>
      }
      confirmLoading={createMutation.isPending}
      onFinish={handleFinish}
      okText="Создать"
      destroyOnHidden
    >
      <FormInput
        name="title"
        label="Название задачи"
        placeholder="Например: Проверить отчёт"
        autoFocus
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

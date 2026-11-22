import { z } from "zod"

import { baseSearchParamsSchema } from "@/lib/search-params"
import type { UploadFileItem } from "@/components"
import type {
  CreateTodoInput as OpenApiCreateTodoInput,
  UpdateTodoInput as OpenApiUpdateTodoInput,
} from "@/types/api"

export const fileAttachmentSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Имя файла обязательно"),
  url: z.string().min(1, "Ссылка на файл обязательна"),
  size: z.number().nonnegative().optional(),
  mimeType: z.string().optional(),
})

export const createTodoInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Название задачи обязательно")
    .max(200, "Название не должно превышать 200 символов"),
  description: z
    .string()
    .trim()
    .max(2000, "Описание не должно превышать 2000 символов")
    .nullable()
    .optional(),
}) satisfies z.ZodType<OpenApiCreateTodoInput>

export const updateTodoInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Название не может быть пустым")
    .max(200, "Название не должно превышать 200 символов")
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Описание не должно превышать 2000 символов")
    .nullable()
    .optional(),
  isCompleted: z.boolean().optional(),
  existingFiles: z.array(fileAttachmentSchema).optional(),
}) satisfies z.ZodType<OpenApiUpdateTodoInput>

export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введите название задачи")
    .max(200, "Название не должно превышать 200 символов"),
  description: z
    .string()
    .trim()
    .max(2000, "Описание не должно превышать 2000 символов")
    .nullable()
    .optional(),
  files: z.array(z.custom<UploadFileItem>()).optional(),
})

export type TodoFormValues = z.infer<typeof todoFormSchema>

export const getTodosParamsSchema = baseSearchParamsSchema.extend({
  status: z.enum(["pending", "completed"]).optional().catch(undefined),
})

export type GetTodosSchemaParams = z.infer<typeof getTodosParamsSchema>

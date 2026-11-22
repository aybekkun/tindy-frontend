import { z } from "zod"

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+998\d{9}$/, "Введите номер телефона в формате +998XXXXXXXXX")

export const loginInputSchema = z.object({
  phone: phoneSchema,
  password: z
    .string()
    .min(1, "Введите пароль")
    .max(128, "Пароль не должен превышать 128 символов"),
})

export type LoginInput = z.infer<typeof loginInputSchema>

export const registerInputSchema = z
  .object({
    phone: phoneSchema,
    password: z
      .string()
      .min(8, "Пароль должен содержать минимум 8 символов")
      .max(128, "Пароль не должен превышать 128 символов"),
    confirmPassword: z.string().min(1, "Подтвердите пароль"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  })

export type RegisterInput = z.infer<typeof registerInputSchema>

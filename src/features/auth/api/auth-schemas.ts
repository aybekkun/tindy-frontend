import { z } from "zod"

import { translate } from "@/lib/i18n"

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+998\d{9}$/, { error: () => translate("validation.phoneFormat") })

export const loginInputSchema = z.object({
  phone: phoneSchema,
  password: z
    .string()
    .min(1, { error: () => translate("validation.passwordRequired") })
    .max(128, { error: () => translate("validation.passwordMax") }),
})

export type LoginInput = z.infer<typeof loginInputSchema>

export const registerInputSchema = z
  .object({
    phone: phoneSchema,
    password: z
      .string()
      .min(8, { error: () => translate("validation.passwordMin8") })
      .max(128, { error: () => translate("validation.passwordMax") }),
    confirmPassword: z
      .string()
      .min(1, { error: () => translate("validation.confirmPassword") }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: () => translate("validation.passwordsMismatch"),
    path: ["confirmPassword"],
  })

export type RegisterInput = z.infer<typeof registerInputSchema>

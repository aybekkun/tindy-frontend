import { z } from "zod"

export const zSearchBoolean = z
  .union([
    z.boolean(),
    z.enum(["true", "false"]).transform((value) => value === "true"),
  ])
  .optional()
  .catch(undefined)

export const baseSearchParamsSchema = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  limit: z.coerce.number().int().min(1).max(100).optional().catch(undefined),
  cursor: z.string().min(1).optional().catch(undefined),
  search: z.string().trim().min(1).max(200).optional().catch(undefined),
  createdFrom: z.string().optional().catch(undefined),
  createdTo: z.string().optional().catch(undefined),
  updatedFrom: z.string().optional().catch(undefined),
  updatedTo: z.string().optional().catch(undefined),
})

export type BaseSearchParams = z.infer<typeof baseSearchParamsSchema>

export function cleanQueryParams<T extends Record<string, unknown>>(
  params: T = {} as T
): Partial<T> {
  const cleaned: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(params)) {
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      (typeof value === "number" && Number.isNaN(value))
    ) {
      continue
    }
    cleaned[key] = value
  }

  return cleaned as Partial<T>
}

import { z } from "zod"

const envSchema = z.object({
  API_URL: z
    .string()
    .trim()
    .optional()
    .default("")
    .transform((val) => val.replace(/\/+$/, ""))
    .refine(
      (val) => val === "" || /^https?:\/\/.+/.test(val),
      "VITE_API_URL должен быть пустым или корректным HTTP(S) URL"
    ),
  SITE_URL: z
    .string()
    .trim()
    .optional()
    .default("")
    .transform((val) => val.replace(/\/+$/, ""))
    .refine(
      (val) => val === "" || /^https?:\/\/.+/.test(val),
      "VITE_SITE_URL должен быть пустым или корректным HTTP(S) URL"
    ),
  IS_DEV: z.boolean(),
  IS_PROD: z.boolean(),
})

const createEnv = () => {
  const parsed = envSchema.safeParse({
    API_URL: import.meta.env.VITE_API_URL,
    SITE_URL: import.meta.env.VITE_SITE_URL,
    IS_DEV: import.meta.env.DEV,
    IS_PROD: import.meta.env.PROD,
  })

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ")
    throw new Error(`Некорректные переменные окружения: ${details}`)
  }

  return parsed.data
}

export const env = createEnv()

/**
 * Преобразует относительный путь ресурса (например `/uploads/...`) в полный URL при заданном `VITE_API_URL`.
 */
export function resolveAssetUrl(url: string): string {
  if (!url) return url
  if (/^https?:\/\//i.test(url)) return url
  if (!env.API_URL) return url
  return `${env.API_URL}${url.startsWith("/") ? url : `/${url}`}`
}

/**
 * Преобразует относительный путь страницы или ресурса в полный URL для canonical/OG/JSON-LD.
 */
export function resolveSiteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path
  const normalized = path.startsWith("/") ? path : `/${path}`
  const base =
    env.SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "")
  return base ? `${base}${normalized}` : normalized
}

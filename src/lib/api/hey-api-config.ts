import { env } from "@/config/env"
import { api } from "@/lib/api-client"

import type { CreateClientConfig } from "./generated/client.gen"

export const createClientConfig: CreateClientConfig = (config) => ({
  ...config,
  axios: api,
  baseURL: env.API_URL,
  throwOnError: true,
})

export {
  loginInputSchema,
  phoneSchema,
  registerInputSchema,
  type LoginInput,
  type RegisterInput,
} from "./auth-schemas"
export {
  useLogin,
  useLogout,
  useLogoutAll,
  useRegister,
  useRequestTelegramOtp,
  useVerifyTelegramOtp,
} from "./use-auth-mutations"

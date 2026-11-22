import { create } from "zustand"
import { devtools } from "zustand/middleware"

export const FormKeys = {
  MAIN: "main",
  PRIMARY: "primary",
  SECONDARY: "secondary",
  TERTIARY: "tertiary",
} as const

export type FormKeyPreset = (typeof FormKeys)[keyof typeof FormKeys]
export type FormKey = FormKeyPreset | (string & {})

export type FormParams = Record<string, unknown>

export interface FormKeyState<T extends FormParams = FormParams> {
  open: boolean
  params: T | null
}

export interface FormDevtoolsStore {
  forms: Record<string, FormKeyState | undefined>
  openForm: <T extends FormParams = FormParams>(
    key: FormKey,
    params?: T
  ) => void
  closeForm: (key: FormKey) => void
  isFormOpen: (key: FormKey) => boolean
  getFormParams: <T extends FormParams = FormParams>(key: FormKey) => T | null
  getFormState: <T extends FormParams = FormParams>(
    key: FormKey
  ) => FormKeyState<T>
  reset: () => void
}

const useFormDevtoolsStore = create<FormDevtoolsStore>()(
  devtools(
    (set, get) => ({
      forms: {},

      openForm: (key, params) => {
        const targetKey = key || FormKeys.MAIN
        const resolvedParams = params ?? null
        set(
          (state) => ({
            forms: {
              ...state.forms,
              [targetKey]: { open: true, params: resolvedParams },
            },
          }),
          false,
          `openForm/${targetKey}`
        )
      },

      closeForm: (key) => {
        const targetKey = key || FormKeys.MAIN
        set(
          (state) => ({
            forms: {
              ...state.forms,
              [targetKey]: { open: false, params: null },
            },
          }),
          false,
          `closeForm/${targetKey}`
        )
      },

      isFormOpen: (key) => {
        const targetKey = key || FormKeys.MAIN
        return get().forms[targetKey]?.open ?? false
      },

      getFormParams: <T extends FormParams = FormParams>(key: FormKey) => {
        const targetKey = key || FormKeys.MAIN
        return (get().forms[targetKey]?.params as T | null) ?? null
      },

      getFormState: <T extends FormParams = FormParams>(key: FormKey) => {
        const targetKey = key || FormKeys.MAIN
        const formState = get().forms[targetKey]
        return {
          open: formState?.open ?? false,
          params: (formState?.params as T | null) ?? null,
        }
      },

      reset: () => {
        set({ forms: {} }, false, "reset")
      },
    }),
    {
      name: "form",
      anonymousActionType: "form",
    }
  )
)

/**
 * Реактивный хук для управления состоянием формы по ключу (`openForm`, `closeForm`).
 */
export function useFormKey<T extends FormParams = FormParams>(key: FormKey) {
  const formState = useFormDevtoolsStore((state) => state.forms[key])
  const openForm = useFormDevtoolsStore((state) => state.openForm)
  const closeForm = useFormDevtoolsStore((state) => state.closeForm)

  return {
    open: formState?.open ?? false,
    params: (formState?.params as T | null) ?? null,
    openForm: (params?: T) => openForm<T>(key, params),
    closeForm: () => closeForm(key),
  }
}

export { useFormDevtoolsStore }

import { zodResolver } from "@hookform/resolvers/zod"
import * as React from "react"
import {
  type DefaultValues,
  type FieldValues,
  useForm,
  type UseFormReturn,
} from "react-hook-form"
import type { z } from "zod"

import { type FormKey, useFormDevtoolsStore } from "@/stores/form-store"

export type BaseFormDialogProps<
  TFieldValues extends FieldValues = FieldValues,
> = {
  formKey?: FormKey
  trigger?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onFinish?: (values: TFieldValues) => Promise<boolean | void> | boolean | void
  schema?: z.ZodType<TFieldValues, TFieldValues>
  initialValues?: Partial<TFieldValues>
  form?: UseFormReturn<TFieldValues>
  children?:
    React.ReactNode | ((form: UseFormReturn<TFieldValues>) => React.ReactNode)
  okText?: React.ReactNode
  cancelText?: React.ReactNode
  confirmLoading?: boolean
  destroyOnHidden?: boolean
}

export function useFormDialogState<
  TFieldValues extends FieldValues = FieldValues,
>({
  formKey,
  trigger,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  initialValues,
  confirmLoading,
}: Pick<
  BaseFormDialogProps<TFieldValues>,
  | "formKey"
  | "trigger"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "initialValues"
  | "confirmLoading"
>) {
  const storeFormState = useFormDevtoolsStore((state) =>
    formKey ? state.forms[formKey] : undefined
  )
  const isStoreDriven = formKey !== undefined && controlledOpen === undefined
  const storeOpen = storeFormState?.open ?? false
  const storeParams = (storeFormState?.params ??
    null) as Partial<TFieldValues> | null

  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled
    ? controlledOpen
    : isStoreDriven
      ? storeOpen
      : internalOpen

  const [internalLoading, setInternalLoading] = React.useState(false)
  const loading = confirmLoading ?? internalLoading

  const mergedInitialValues = React.useMemo(
    () =>
      ({
        ...initialValues,
        ...(formKey ? storeParams : null),
      }) as DefaultValues<TFieldValues>,
    [formKey, initialValues, storeParams]
  )

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (formKey) {
        const store = useFormDevtoolsStore.getState()
        if (nextOpen) store.openForm(formKey)
        else store.closeForm(formKey)
      }
      if (!isControlled && !isStoreDriven) {
        setInternalOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [formKey, isControlled, isStoreDriven, onOpenChange]
  )

  let triggerElement: React.ReactNode = null
  if (React.isValidElement(trigger)) {
    const originalTrigger = trigger as React.ReactElement<{
      onClick?: React.MouseEventHandler
    }>
    triggerElement = React.cloneElement(originalTrigger, {
      onClick: (event: React.MouseEvent) => {
        originalTrigger.props.onClick?.(event)
        if (!event.defaultPrevented) {
          setOpen(true)
        }
      },
    })
  }

  return {
    open,
    setOpen,
    loading,
    setInternalLoading,
    mergedInitialValues,
    params: storeParams,
    triggerElement,
  }
}

export function useDialogForm<TFieldValues extends FieldValues>({
  schema,
  defaultValues,
  externalForm,
}: {
  schema?: z.ZodType<TFieldValues, TFieldValues>
  defaultValues: DefaultValues<TFieldValues>
  externalForm?: UseFormReturn<TFieldValues>
}) {
  const internalForm = useForm<TFieldValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: schema ? zodResolver(schema as any) : undefined,
    defaultValues,
  })

  return externalForm ?? internalForm
}

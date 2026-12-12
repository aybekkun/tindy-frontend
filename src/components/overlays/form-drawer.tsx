import { cn } from "cn"
import { Loader2Icon } from "lucide-react"
import * as React from "react"
import {
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type UseFormReturn,
} from "react-hook-form"

import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useTranslation } from "@/hooks/use-translation"

import {
  type BaseFormDialogProps,
  useDialogForm,
  useFormDialogState,
} from "./use-form-dialog"

const SIZE_CLASSES = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
} as const

export type FormDrawerProps<TFieldValues extends FieldValues = FieldValues> =
  BaseFormDialogProps<TFieldValues> & {
    title: React.ReactNode
    description?: React.ReactNode
    side?: "left" | "right"
    size?: keyof typeof SIZE_CLASSES
  }

export function FormDrawer<TFieldValues extends FieldValues = FieldValues>({
  formKey,
  trigger,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  onFinish,
  schema,
  initialValues,
  form: externalForm,
  confirmLoading,
  title,
  description,
  okText,
  cancelText,
  side = "right",
  size = "lg",
  children,
}: FormDrawerProps<TFieldValues>) {
  const { t } = useTranslation()
  const resolvedOkText = okText ?? t("common.save")
  const resolvedCancelText = cancelText ?? t("common.cancel")
  const {
    open,
    setOpen,
    loading,
    setInternalLoading,
    mergedInitialValues,
    triggerElement,
  } = useFormDialogState<TFieldValues>({
    formKey,
    trigger,
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
    initialValues,
    confirmLoading,
  })

  const contentKey = React.useMemo(
    () => (open ? JSON.stringify(mergedInitialValues ?? {}) : "closed"),
    [open, mergedInitialValues]
  )

  return (
    <>
      {triggerElement}
      <Sheet
        open={open}
        onOpenChange={(nextOpen) => {
          if (!loading) setOpen(nextOpen)
        }}
      >
        <SheetContent
          side={side}
          className={cn("flex flex-col p-0", SIZE_CLASSES[size])}
        >
          {open ? (
            <FormDrawerBody<TFieldValues>
              key={contentKey}
              title={title}
              description={description}
              okText={resolvedOkText}
              cancelText={resolvedCancelText}
              loading={loading}
              schema={schema}
              defaultValues={mergedInitialValues}
              externalForm={externalForm}
              onClose={() => setOpen(false)}
              onFinish={async (values) => {
                if (!onFinish) {
                  setOpen(false)
                  return
                }
                setInternalLoading(true)
                try {
                  const result = await onFinish(values)
                  if (result !== false) {
                    setOpen(false)
                  }
                } finally {
                  setInternalLoading(false)
                }
              }}
            >
              {children}
            </FormDrawerBody>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  )
}

function FormDrawerBody<TFieldValues extends FieldValues>({
  title,
  description,
  okText,
  cancelText,
  loading,
  schema,
  defaultValues,
  externalForm,
  onClose,
  onFinish,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  okText: React.ReactNode
  cancelText: React.ReactNode
  loading: boolean
  schema?: BaseFormDialogProps<TFieldValues>["schema"]
  defaultValues: DefaultValues<TFieldValues>
  externalForm?: UseFormReturn<TFieldValues>
  onClose: () => void
  onFinish: (values: TFieldValues) => Promise<void>
  children: BaseFormDialogProps<TFieldValues>["children"]
}) {
  const formInstance = useDialogForm<TFieldValues>({
    schema,
    defaultValues,
    externalForm,
  })

  return (
    <FormProvider {...formInstance}>
      <form
        onSubmit={formInstance.handleSubmit(onFinish)}
        className="flex min-h-0 flex-1 flex-col"
        noValidate
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle>{title}</SheetTitle>
          {description ? (
            <SheetDescription>{description}</SheetDescription>
          ) : null}
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <FieldGroup>
            {typeof children === "function" ? children(formInstance) : children}
          </FieldGroup>
        </div>

        <SheetFooter className="border-t sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={onClose}
          >
            {cancelText}
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2Icon className="animate-spin" /> : null}
            {okText}
          </Button>
        </SheetFooter>
      </form>
    </FormProvider>
  )
}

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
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
  xl: "sm:max-w-2xl",
} as const

export type FormModalProps<TFieldValues extends FieldValues = FieldValues> =
  BaseFormDialogProps<TFieldValues> & {
    title: React.ReactNode
    description?: React.ReactNode
    size?: keyof typeof SIZE_CLASSES
  }

export function FormModal<TFieldValues extends FieldValues = FieldValues>({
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
  size = "lg",
  children,
}: FormModalProps<TFieldValues>) {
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
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!loading) setOpen(nextOpen)
        }}
      >
        <DialogContent className={cn(SIZE_CLASSES[size])}>
          {open ? (
            <FormModalBody<TFieldValues>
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
            </FormModalBody>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

function FormModalBody<TFieldValues extends FieldValues>({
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
        className="flex flex-col gap-5"
        noValidate
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto pr-1">
          <FieldGroup>
            {typeof children === "function" ? children(formInstance) : children}
          </FieldGroup>
        </div>

        <DialogFooter>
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
        </DialogFooter>
      </form>
    </FormProvider>
  )
}

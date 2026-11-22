import * as React from "react"
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
  useFormContext,
} from "react-hook-form"

import {
  InputPhone,
  type InputPhoneProps,
} from "@/components/inputs/input-phone"
import {
  InputPrice,
  type InputPriceProps,
} from "@/components/inputs/input-price"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FileUpload, type FileUploadProps } from "@/components/upload"

type BaseFormFieldProps<TFieldValues extends FieldValues> = {
  control?: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  label: string
  description?: string
  id?: string
}

function useResolvedControl<TFieldValues extends FieldValues>(
  control?: Control<TFieldValues>
): Control<TFieldValues> {
  const ctx = useFormContext<TFieldValues>()
  return control ?? ctx.control
}

export type FormInputProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> &
    Omit<
      React.ComponentProps<typeof Input>,
      "name" | "value" | "onChange" | "onBlur" | "ref"
    >

export function FormInput<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  ...inputProps
}: FormInputProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
          <Input
            {...field}
            {...inputProps}
            value={field.value ?? ""}
            id={fieldId}
            aria-invalid={fieldState.invalid}
          />
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

export type FormTextareaProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> &
    Omit<
      React.ComponentProps<typeof Textarea>,
      "name" | "value" | "onChange" | "onBlur" | "ref"
    >

export function FormTextarea<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  ...textareaProps
}: FormTextareaProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
          <Textarea
            {...field}
            {...textareaProps}
            value={field.value ?? ""}
            id={fieldId}
            aria-invalid={fieldState.invalid}
          />
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

export type FormCheckboxProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> & {
    disabled?: boolean
  }

export function FormCheckbox<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  disabled,
}: FormCheckboxProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <div className="flex items-start gap-2.5 rounded-md border px-3 py-2.5">
            <Checkbox
              id={fieldId}
              checked={Boolean(field.value)}
              onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              disabled={disabled}
            />
            <div className="space-y-0.5">
              <Label
                htmlFor={fieldId}
                className="cursor-pointer text-sm font-medium"
              >
                {label}
              </Label>
              {description ? (
                <p className="text-xs text-muted-foreground">{description}</p>
              ) : null}
            </div>
          </div>
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

export type FormPhoneFieldProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> &
    Omit<InputPhoneProps, "name" | "value" | "onChange" | "onBlur">

export function FormPhoneField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  ...phoneProps
}: FormPhoneFieldProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
          <InputPhone
            {...phoneProps}
            id={fieldId}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
          />
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

export type FormPriceFieldProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> &
    Omit<InputPriceProps, "name" | "value" | "onChange" | "onBlur">

export function FormPriceField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  ...priceProps
}: FormPriceFieldProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
          <InputPrice
            {...priceProps}
            id={fieldId}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
          />
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

export type FormFileUploadProps<TFieldValues extends FieldValues> =
  BaseFormFieldProps<TFieldValues> & Omit<FileUploadProps, "value" | "onChange">

export function FormFileUpload<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  id,
  ...uploadProps
}: FormFileUploadProps<TFieldValues>) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const resolvedControl = useResolvedControl(control)

  return (
    <Controller
      name={name}
      control={resolvedControl}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
          <FileUpload
            {...uploadProps}
            value={field.value ?? []}
            onChange={field.onChange}
          />
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  )
}

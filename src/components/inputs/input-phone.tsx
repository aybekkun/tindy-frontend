import * as React from "react"

import { Input } from "@/components/ui/input"

export type InputPhoneProps = Omit<
  React.ComponentProps<typeof Input>,
  "type" | "value" | "onChange"
> & {
  value?: string | null
  onChange?: (value: string) => void
  valueType?: "e164" | "digits"
}

function extractNationalDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return ""
  if (digits.startsWith("998")) {
    return digits.slice(3, 12)
  }
  return digits.slice(0, 9)
}

function formatUzDisplay(nationalDigits: string): string {
  if (!nationalDigits) return ""

  const p1 = nationalDigits.slice(0, 2)
  const p2 = nationalDigits.slice(2, 5)
  const p3 = nationalDigits.slice(5, 7)
  const p4 = nationalDigits.slice(7, 9)

  let formatted = `+998 ${p1}`
  if (p2) formatted += ` ${p2}`
  if (p3) formatted += `-${p3}`
  if (p4) formatted += `-${p4}`
  return formatted
}

function toEmittedValue(
  nationalDigits: string,
  valueType: "e164" | "digits"
): string {
  if (!nationalDigits) return ""
  return valueType === "e164" ? `+998${nationalDigits}` : nationalDigits
}

/**
 * Поле ввода телефонного номера Узбекистана с маской `+998 XX XXX-XX-XX`.
 */
export function InputPhone({
  value,
  onChange,
  onKeyDown,
  valueType = "e164",
  placeholder = "+998 90 123-45-67",
  ...props
}: InputPhoneProps) {
  const nationalDigits = extractNationalDigits(value ?? "")
  const displayValue = nationalDigits
    ? formatUzDisplay(nationalDigits)
    : value === "+998"
      ? "+998 "
      : ""

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextDigits = extractNationalDigits(event.target.value)
    onChange?.(toEmittedValue(nextDigits, valueType))
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== "Backspace") return

    const input = event.currentTarget
    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? 0

    if (start === end && start > 5) {
      const prevChar = input.value[start - 1]
      if (prevChar === "-" || prevChar === " ") {
        event.preventDefault()
        const shortened = nationalDigits.slice(0, -1)
        onChange?.(toEmittedValue(shortened, valueType))
      }
    }
  }

  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder={placeholder}
      value={displayValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      {...props}
    />
  )
}

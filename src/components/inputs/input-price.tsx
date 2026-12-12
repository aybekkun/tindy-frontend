import * as React from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { useTranslation } from "@/hooks/use-translation"

export type InputPriceProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "type" | "value" | "onChange"
> & {
  value?: number | string | null
  onChange?: (value: number | undefined) => void
  currency?: string
  allowDecimal?: boolean
}

function formatGroupedNumber(raw: string, allowDecimal: boolean): string {
  if (!raw) return ""

  const cleaned = allowDecimal
    ? raw.replace(/[^\d.,]/g, "").replace(",", ".")
    : raw.replace(/\D/g, "")

  if (!cleaned) return ""

  const [intPart = "", ...decParts] = cleaned.split(".")
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ")

  if (!allowDecimal || decParts.length === 0) {
    return formattedInt
  }

  const decPart = decParts.join("").slice(0, 2)
  return `${formattedInt}.${decPart}`
}

/**
 * Поле ввода денежной суммы с разрядностью и суффиксом валюты.
 */
export function InputPrice({
  value,
  onChange,
  currency,
  allowDecimal = false,
  placeholder = "0",
  className,
  ...props
}: InputPriceProps) {
  const { currentLang } = useTranslation()
  const resolvedCurrency =
    currency ??
    (currentLang === "uz" ? "so'm" : currentLang === "qq" ? "som" : "сум")
  const stringValue =
    value === null || value === undefined || value === ""
      ? ""
      : formatGroupedNumber(String(value), allowDecimal)

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const normalized = allowDecimal
      ? raw.replace(/[^\d.,]/g, "").replace(",", ".")
      : raw.replace(/\D/g, "")

    if (!normalized) {
      onChange?.(undefined)
      return
    }

    const parsed = Number(normalized)
    onChange?.(Number.isFinite(parsed) ? parsed : undefined)
  }

  return (
    <InputGroup className={className}>
      <InputGroupInput
        type="text"
        inputMode={allowDecimal ? "decimal" : "numeric"}
        placeholder={placeholder}
        value={stringValue}
        onChange={handleChange}
        {...props}
      />
      {resolvedCurrency ? (
        <InputGroupAddon align="inline-end">
          <InputGroupText>{resolvedCurrency}</InputGroupText>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

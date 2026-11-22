import { cn } from "cn"
import * as React from "react"

export type SegmentedOption<TValue extends string = string> = {
  label: React.ReactNode
  value: TValue
  disabled?: boolean
}

export type SegmentedProps<TValue extends string = string> = {
  options: SegmentedOption<TValue>[]
  value: TValue
  onChange: (value: TValue) => void
  className?: string
  disabled?: boolean
}

/**
 * Компактный переключатель сегментов (для фильтров статусов и режимов).
 */
export function Segmented<TValue extends string = string>({
  options,
  value,
  onChange,
  className,
  disabled = false,
}: SegmentedProps<TValue>) {
  return (
    <div
      role="radiogroup"
      data-slot="segmented"
      className={cn(
        "inline-flex h-9 items-center gap-0.5 rounded-md border bg-muted p-0.5 text-muted-foreground",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value
        const isDisabled = disabled || Boolean(option.disabled)

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={isDisabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-7.5 cursor-pointer items-center justify-center rounded-sm px-3 text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
              isActive
                ? "bg-background text-foreground shadow-xs"
                : "hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

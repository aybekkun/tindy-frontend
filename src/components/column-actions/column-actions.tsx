import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import { Popconfirm } from "@/components/overlays/popconfirm"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTranslation } from "@/hooks/use-translation"

export type ColumnActionConfirm = {
  title: React.ReactNode
  description?: React.ReactNode
  okText?: string
  cancelText?: string
}

export type ColumnActionItem = {
  key: string
  label: React.ReactNode
  icon?: React.ReactNode
  danger?: boolean
  disabled?: boolean
  hidden?: boolean
  confirm?: ColumnActionConfirm
  onClick?: () => void | Promise<unknown>
}

export type ColumnActionsProps = {
  items?: ColumnActionItem[]
  onEdit?: () => void
  editLabel?: React.ReactNode
  editDisabled?: boolean
  onDelete?: () => void | Promise<unknown>
  deleteLabel?: React.ReactNode
  deleteDisabled?: boolean
  deleteConfirmTitle?: React.ReactNode
  deleteConfirmDescription?: React.ReactNode
  onView?: () => void
  viewLabel?: React.ReactNode
  viewDisabled?: boolean
}

export function ColumnActions({
  items = [],
  onEdit,
  editLabel,
  editDisabled,
  onDelete,
  deleteLabel,
  deleteDisabled,
  deleteConfirmTitle,
  deleteConfirmDescription,
  onView,
  viewLabel,
  viewDisabled,
}: ColumnActionsProps) {
  const { t } = useTranslation()
  const [dropdownOpen, setDropdownOpen] = React.useState(false)

  const resolvedEditLabel = editLabel ?? t("common.edit")
  const resolvedDeleteLabel = deleteLabel ?? t("common.delete")
  const resolvedDeleteConfirmTitle =
    deleteConfirmTitle ?? t("confirm.deleteTitle")
  const resolvedDeleteConfirmDesc =
    deleteConfirmDescription ?? t("confirm.deleteDesc")
  const resolvedViewLabel = viewLabel ?? t("common.view")

  const actionItems = React.useMemo(() => {
    const list: ColumnActionItem[] = []

    if (onView) {
      list.push({
        key: "__view",
        label: resolvedViewLabel,
        icon: <EyeIcon />,
        disabled: viewDisabled,
        onClick: onView,
      })
    }

    if (onEdit) {
      list.push({
        key: "__edit",
        label: resolvedEditLabel,
        icon: <PencilIcon />,
        disabled: editDisabled,
        onClick: onEdit,
      })
    }

    for (const item of items) {
      if (!item.hidden) list.push(item)
    }

    if (onDelete) {
      list.push({
        key: "__delete",
        label: resolvedDeleteLabel,
        icon: <Trash2Icon />,
        danger: true,
        disabled: deleteDisabled,
        confirm: {
          title: resolvedDeleteConfirmTitle,
          description: resolvedDeleteConfirmDesc,
        },
        onClick: onDelete,
      })
    }

    return list
  }, [
    items,
    onView,
    resolvedViewLabel,
    viewDisabled,
    onEdit,
    resolvedEditLabel,
    editDisabled,
    onDelete,
    resolvedDeleteLabel,
    deleteDisabled,
    resolvedDeleteConfirmTitle,
    resolvedDeleteConfirmDesc,
  ])

  if (actionItems.length === 0) return null

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("common.actions")}
        >
          <EllipsisVerticalIcon className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actionItems.map((item, idx) => {
          const isDeleteItem = item.key === "__delete"
          const showSeparator = isDeleteItem && idx > 0

          if (item.confirm) {
            return (
              <React.Fragment key={item.key}>
                {showSeparator ? <DropdownMenuSeparator /> : null}
                <Popconfirm
                  title={String(item.confirm.title)}
                  description={
                    item.confirm.description
                      ? String(item.confirm.description)
                      : undefined
                  }
                  confirmLabel={item.confirm.okText ?? t("common.delete")}
                  cancelLabel={item.confirm.cancelText ?? t("common.cancel")}
                  variant={item.danger ? "destructive" : "default"}
                  onConfirm={async () => {
                    await item.onClick?.()
                    setDropdownOpen(false)
                  }}
                >
                  <DropdownMenuItem
                    variant={item.danger ? "destructive" : "default"}
                    disabled={item.disabled}
                    onSelect={(event) => event.preventDefault()}
                  >
                    {item.icon}
                    {item.label}
                  </DropdownMenuItem>
                </Popconfirm>
              </React.Fragment>
            )
          }

          return (
            <React.Fragment key={item.key}>
              {showSeparator ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem
                variant={item.danger ? "destructive" : "default"}
                disabled={item.disabled}
                onClick={() => {
                  setDropdownOpen(false)
                  void item.onClick?.()
                }}
              >
                {item.icon}
                {item.label}
              </DropdownMenuItem>
            </React.Fragment>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

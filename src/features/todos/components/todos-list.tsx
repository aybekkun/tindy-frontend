import { CheckCircle2Icon, ClockIcon, PaperclipIcon } from "lucide-react"

import {
  ColumnActions,
  DataTable,
  Segmented,
  type DataTableColumn,
} from "@/components"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { resolveAssetUrl } from "@/config/env"
import { useFilters } from "@/hooks/use-filters"
import { useFormKey } from "@/stores/form-store"
import type { Todo } from "@/types/api"
import { isOffsetPaginationMeta } from "@/types/api"
import { formatDate } from "@/utils/format"

import {
  useDeleteTodo,
  useTodos,
  useUpdateTodo,
  type GetTodosSchemaParams,
} from "../api"

export function TodosList() {
  const filterState = useFilters<GetTodosSchemaParams>()
  const { openForm: openEditForm } = useFormKey<Todo>("todo-form")

  const statusParam = filterState.filters.status
  const isCompleted =
    statusParam === "completed"
      ? true
      : statusParam === "pending"
        ? false
        : undefined

  const { data, isLoading, refetch } = useTodos({
    params: {
      page: Number(filterState.filters.page) || 1,
      limit: Number(filterState.filters.limit) || 10,
      search: filterState.filters.search || undefined,
      isCompleted,
    },
  })

  const updateMutation = useUpdateTodo()
  const deleteMutation = useDeleteTodo()

  const handleToggleComplete = async (todo: Todo) => {
    await updateMutation.mutateAsync({
      id: todo.id,
      data: { isCompleted: !todo.isCompleted },
    })
  }

  const columns: DataTableColumn<Todo>[] = [
    {
      title: "Вып.",
      dataIndex: "isCompleted",
      key: "done",
      width: 64,
      align: "center",
      render: (_, record) => (
        <Checkbox
          checked={record.isCompleted}
          disabled={updateMutation.isPending}
          aria-label={`Отметить задачу «${record.title}»`}
          onCheckedChange={() => void handleToggleComplete(record)}
        />
      ),
    },
    {
      title: "Задача",
      dataIndex: "title",
      key: "title",
      render: (_, record) => (
        <div className="space-y-0.5">
          <div
            className={
              record.isCompleted
                ? "font-medium text-muted-foreground line-through"
                : "font-medium"
            }
          >
            {record.title}
          </div>
          {record.description ? (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {record.description}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      title: "Статус",
      dataIndex: "isCompleted",
      key: "status",
      width: 140,
      render: (_, record) =>
        record.isCompleted ? (
          <Badge variant="default">
            <CheckCircle2Icon />
            Выполнена
          </Badge>
        ) : (
          <Badge variant="secondary">
            <ClockIcon />В работе
          </Badge>
        ),
    },
    {
      title: "Файлы",
      dataIndex: "files",
      key: "files",
      width: 180,
      render: (_, record) => {
        if (!record.files || record.files.length === 0) {
          return <span className="text-muted-foreground">—</span>
        }
        return (
          <div className="flex flex-col gap-1">
            {record.files.map((file, idx) => (
              <a
                key={file.id ?? idx}
                href={resolveAssetUrl(file.url)}
                target="_blank"
                rel="noreferrer"
                title={file.name}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <PaperclipIcon className="size-3 shrink-0" />
                <span className="max-w-36 truncate">{file.name}</span>
              </a>
            ))}
          </div>
        )
      },
    },
    {
      title: "Создана",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (_, record) => (
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatDate(record.createdAt)}
        </span>
      ),
    },
    {
      title: "",
      key: "actions",
      width: 56,
      align: "right",
      locked: true,
      render: (_, record) => (
        <ColumnActions
          onEdit={() => openEditForm(record)}
          onDelete={async () => {
            await deleteMutation.mutateAsync(record.id)
          }}
          deleteConfirmTitle="Удалить задачу?"
          deleteConfirmDescription="Это действие нельзя отменить"
        />
      ),
    },
  ]

  const total =
    data?.pagination && isOffsetPaginationMeta(data.pagination)
      ? data.pagination.total
      : 0

  return (
    <DataTable<Todo, GetTodosSchemaParams>
      columns={columns}
      rows={data?.data ?? []}
      total={total}
      loading={isLoading}
      filterState={filterState}
      onRefresh={() => void refetch()}
      searchPlaceholder="Поиск задач..."
      filters={
        <Segmented
          options={[
            { label: "Все", value: "all" },
            { label: "В работе", value: "pending" },
            { label: "Выполнена", value: "completed" },
          ]}
          value={(statusParam as string) || "all"}
          onChange={(val) =>
            filterState.setFilters({
              status:
                val === "all" ? undefined : (val as "pending" | "completed"),
              page: 1,
            })
          }
        />
      }
    />
  )
}

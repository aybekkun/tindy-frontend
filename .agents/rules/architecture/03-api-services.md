# Rule 03: OpenAPI & React Query API Layer

## 1. Инкапсуляция API внутри `src/features/<feature>/api/`
Вся работа с сервером, `queryClient.invalidateQueries`, toast-уведомлениями (`toast.success` / `toast.error`) и подготовкой `FormData` должна находиться в `src/features/<feature>/api/`, чтобы UI-компоненты оставались компактными и декларативными.

Структура `api/`:
```text
src/features/<feature>/api/
├── get-<resources>.ts       # Fetcher + queryOptions + use<Resources>
├── create-<resource>.ts     # Fetcher + useCreate<Resource>
├── update-<resource>.ts     # Fetcher + useUpdate<Resource>
├── delete-<resource>.ts     # Fetcher + useDelete<Resource>
├── <feature>-schemas.ts     # Zod-схемы форм и search-параметров маршрута
└── index.ts
```

## 2. Использование сгенерированного OpenAPI-клиента (`@hey-api/openapi-ts`)
- **Никаких ручных строковых URL для обычных JSON-запросов и дублированных DTO-интерфейсов.**
- Типы сущностей и payload-ов берите из `@/types/api` (реэкспорты из `@/lib/api/generated/types.gen`).
- В `get-*.ts` используйте сгенерированные `*Options` (`listTodosOptions`, `getTodoByIdOptions`) и `cleanQueryParams` из `@/lib/search-params`.
- В `create-*.ts`, `update-*.ts`, `delete-*.ts` используйте сгенерированные SDK-функции (`createTodo`, `updateTodo`, `deleteTodo`) и ключи инвалидации (`listTodosQueryKey`, `getTodoByIdQueryKey`).
- Исключение — `multipart/form-data` запросы с файлами: используйте `apiPost` / `api.patch` с `FormData` из `useUpload().prepareFormData(...)` внутри `create-*.ts` / `update-*.ts`.

## 3. Пример эталонного API-модуля
```ts
// get-todos.ts
export function getTodosQueryOptions(params: GetTodosParams = {}) {
  return listTodosOptions({
    query: cleanQueryParams(params) as GetTodosParams,
  })
}

export function useTodos({ params, queryConfig }: UseTodosOptions = {}) {
  return useQuery({
    placeholderData: keepPreviousData,
    ...getTodosQueryOptions(params),
    ...queryConfig,
  })
}
```

## 4. Обновление OpenAPI-клиента
При изменении контрактов бэкенда запускайте `npm run api:generate` (или `npm run api:generate:local`). Не редактируйте `src/lib/api/generated/*` вручную.

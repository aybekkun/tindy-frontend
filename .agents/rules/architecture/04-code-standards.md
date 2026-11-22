# Rule 04: Code Standards, Naming & Import Hygiene

## 1. Импорты и алиасы
- Все межмодульные импорты оформляются через `@/`:
  - `import { DataTable, PageHeader } from "@/components"`
  - `import { useFilters } from "@/hooks/use-filters"`
  - `import { useFormKey } from "@/stores/form-store"`
- Относительные импорты (`./`, `../`) допустимы только внутри одной фичи (`../api`, `./create-todo`).
- Для типов всегда используйте `import type { ... }` (`verbatimModuleSyntax`).

## 2. Именование
- **Файлы компонентов и хуков**: `kebab-case.tsx` / `use-kebab-case.ts` (`todos-list.tsx`, `create-todo.tsx`, `use-filters.ts`).
- **Компоненты и типы**: `PascalCase` (`TodosList`, `CreateTodo`, `TodoFormValues`).
- **Хуки и функции**: `camelCase` (`useTodos`, `useCreateTodo`, `cleanQueryParams`).
- **Константы**: `UPPER_SNAKE_CASE`.

## 3. Типизация и URL-состояние
- Никаких `any` в прикладном коде (`src/features/**`, `src/components/**`, `src/app/routes/**`).
- Пагинация, поиск и фильтры списков всегда хранятся в URL через `useFilters()` + `validateSearch` на маршруте TanStack Router.

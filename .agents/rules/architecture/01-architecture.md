# Rule 01: Project Architecture & Directory Layout (Bulletproof React)

## 1. Architectural Philosophy
- **Feature-Driven Architecture**: Вся бизнес-логика группируется по изолированным доменным фичам в `src/features/<feature>/`.
- **No `services/` Layer**: Нет отдельного слоя `src/services/`. Все API-функции, query-опции и хуки мутаций принадлежат конкретной фиче в `src/features/<feature>/api/` и опираются на сгенерированный клиент `@/lib/api/generated`.
- **Unidirectional Dependency Flow**:
  - `src/app/routes/` → импортирует из `features/`, `components/`, `stores/`, `lib/`.
  - `src/features/<name>/` → импортирует из своих подмодулей (`../api`, `./components`) и общих `components/`, `hooks/`, `stores/`, `lib/`, `types/`, `utils/`.
  - `features/<featureA>` **НИКОГДА** не импортирует из `features/<featureB>` (блокируется ESLint).
  - `components/`, `hooks/`, `stores/`, `lib/`, `utils/` не зависят от фич.

## 2. Directory Layout
```text
src/
├── app/                   # Провайдеры, роутер и маршруты TanStack Router
│   ├── routes/
│   ├── index.tsx
│   ├── main.tsx
│   ├── providers.tsx
│   └── router.tsx
├── components/            # Shared UI-компоненты для всех фич (@/components)
│   ├── column-actions/    # ColumnActions (действия строки + Popconfirm)
│   ├── data-table/        # DataTable (таблица с фильтрами, поиском и пагинацией)
│   ├── form/              # FormInput, FormTextarea, FormCheckbox, FormPhoneField, FormPriceField, FormFileUpload
│   ├── inputs/            # InputPhone (+998 E.164), InputPrice
│   ├── layouts/           # DashboardLayout, AppSidebar, AuthLayout (не ломать каркас!)
│   ├── overlays/          # FormDrawer, FormModal, Popconfirm
│   ├── ui/                # Базовые shadcn/ui примитивы + Segmented
│   ├── upload/            # FileUpload + useUpload (атомарный multipart FormData)
│   ├── page-header.tsx    # PageHeader
│   └── index.ts
├── features/              # Изолированные бизнес-фичи
│   └── <feature>/
│       ├── api/           # get-*.ts, create-*.ts, update-*.ts, delete-*.ts, *-schemas.ts
│       ├── components/    # create-*.tsx, update-*.tsx, *-list.tsx
│       └── index.ts
├── hooks/                 # useFilters, useDebouncedValue, useMobile
├── lib/                   # api-client.ts, react-query.ts, search-params.ts, api/generated/
├── stores/                # auth-store.ts, form-store.ts (useFormKey)
├── types/                 # api.ts (реэкспорты DTO из OpenAPI)
└── utils/                 # format.ts (formatDate, formatPhone, formatPrice, formatFileSize)
```

# Agent Guidelines & Project Architecture

> **CRITICAL INSTRUCTION FOR ALL AI AGENTS:**
> Before proposing or implementing any changes in this repository, you **MUST** inspect the project architecture and follow all rules established in [`.agents/rules/`](.agents/rules/).
> Every component, API hook, route, and utility must conform strictly to these conventions.
> ALWAYS use `useFilters()` for table pagination/filtering and `@/components` primitives instead of raw UI boilerplate.

---

## 1. Tech Stack

- **Framework & Runtime:** React 19 + Vite + TypeScript (strict mode, `verbatimModuleSyntax`)
- **Routing:** TanStack Router (file-based routes in `src/app/routes`)
- **UI Kit:** shadcn/ui + Radix UI + Tailwind CSS v4 + Lucide Icons
- **Server State & OpenAPI:** TanStack Query v5 + `@hey-api/openapi-ts` (`src/lib/api/generated`)
- **Forms & Validation:** React Hook Form + Zod v4 (`zodResolver`)
- **Client State:** Zustand (`useAuthStore`, `useFormKey` / `useFormDevtoolsStore`)

---

## 2. Rules Directory Reference

| Rule File | Topic | Key Focus |
| :--- | :--- | :--- |
| [**01-architecture.md**](.agents/rules/architecture/01-architecture.md) | **Directory Layout & Layer Boundaries** | Unidirectional flow (`app/routes` → `features` → `components`/`hooks`/`lib`), zero cross-feature imports |
| [**02-components-ui.md**](.agents/rules/architecture/02-components-ui.md) | **Components & Shared UI Rules** | Strict use of `PageHeader`, `DataTable`, `ColumnActions`, `FormDrawer`, `FormModal`, `FileUpload`, `Segmented`, `InputPhone`, `InputPrice`; clean JSX |
| [**03-api-services.md**](.agents/rules/architecture/03-api-services.md) | **OpenAPI & React Query Layer** | Feature API files (`get-*.ts`, `create-*.ts`, `update-*.ts`, `delete-*.ts`) wrapping generated `@hey-api/openapi-ts` SDK/options/keys |
| [**04-code-standards.md**](.agents/rules/architecture/04-code-standards.md) | **Code Standards & Import Hygiene** | `@/` aliases, `kebab-case` files, `import type`, zero `any` |
| [**05-workflow-verification.md**](.agents/rules/architecture/05-workflow-verification.md) | **Quality Gates & DoD** | `npm run typecheck`, `npm run lint`, `npm run build` |

---

## 3. Feature Architecture & Single Responsibility

- **Screen Assembler in Routes**: Routes (e.g. `src/app/routes/_authenticated.todos.tsx`) only compose `PageHeader`, `<CreateXxx />`, `<XxxList />`, `<UpdateXxx />`.
- **Single Responsibility in Feature Components**:
  ```text
  src/features/todos/
  ├── api/
  │   ├── get-todos.ts      # listTodosOptions + useTodos
  │   ├── create-todo.ts    # createTodo SDK / FormData + useCreateTodo (toast + invalidate)
  │   ├── update-todo.ts    # updateTodo SDK / FormData + useUpdateTodo (toast + invalidate)
  │   ├── delete-todo.ts    # deleteTodo SDK + useDeleteTodo (toast + invalidate)
  │   ├── todo-schemas.ts   # Zod validation + search param schemas
  │   └── index.ts
  ├── components/
  │   ├── create-todo.tsx   # Only creation (Button trigger + FormDrawer)
  │   ├── update-todo.tsx   # Only editing (FormDrawer + useFormKey)
  │   ├── todos-list.tsx    # Only DataTable + Segmented filter + ColumnActions
  │   └── index.ts
  └── index.ts
  ```
- **No Omnibus Form Files**: Do not mix create and update inside one giant component unless explicitly requested.
- **Modal & Drawer State (`useFormKey`)**: Use `useFormKey<T>(formKey)` from `@/stores/form-store` to open edit drawers/modals (`openForm(record)`) and automatically populate initial form fields.

---

## 4. Verification Protocol

Проверки выбираются соразмерно масштабу задачи:

- **Мелкие косметические правки** (замена иконки, текста, цвета, отступов в 1–2 файлах без смены типов и API): **не создавать тесты и не запускать полную сборку (`build`) или полный `lint`**. При изменении импорта допустим только точечный `npx eslint <путь-к-файлу>`.
- **Локальные правки компонентов/хуков**: `npm run typecheck` и точечный `npx eslint <изменённые-файлы>`.
- **Новые фичи, архитектурные правки, изменения роутера и контрактов API**: полный прогон с 0 ошибок:

```bash
npm run typecheck
npm run lint
npm run build
```

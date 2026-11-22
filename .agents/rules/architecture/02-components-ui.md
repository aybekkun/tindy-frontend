# Rule 02: Shared Components & Clean UI Guidelines

## 1. Всегда используйте готовые shared-компоненты (`@/components`)
**ЗАПРЕЩЕНО** собирать с нуля `<Dialog>`, `<Sheet>`, `<Table>`, `<input type="file">`, дублировать `<Controller>` + `<Field>` или писать громоздкие Tailwind-обёртки вокруг стандартных элементов.

Обязательные примитивы из `@/components`:
- **`PageHeader`**: для заголовка страницы, описания, верхних кнопок (`extra`) и контента.
- **`DataTable`**: для всех таблиц (`columns: DataTableColumn<T>[]`, `rows`, `total`, `loading`, `filterState={useFilters()}`, `onRefresh`, `searchPlaceholder`, `filters`).
- **`ColumnActions`**: для действий строки таблицы (`onEdit`, `onDelete` с `Popconfirm`, `onView`, `items`).
- **`FormDrawer`**: для боковых панелей создания и редактирования (`formKey`, `trigger`, `schema`, `onFinish`, `okText`).
- **`FormModal`**: для модальных окон с формами (`formKey`, `trigger`, `schema`, `onFinish`, `okText`).
- **`Popconfirm`**: для подтверждения удаления и опасных действий.
- **`FormInput`, `FormTextarea`, `FormCheckbox`, `FormPhoneField`, `FormPriceField`, `FormFileUpload`**: поля форм, автоматически подключающиеся к `FormDrawer` / `FormModal` через React Hook Form context.
- **`InputPhone`**: для всех телефонных полей (маска Узбекистана `+998 XX XXX-XX-XX`, `valueType="e164"`).
- **`InputPrice`**: для денежных сумм и цен.
- **`FileUpload` + `useUpload`**: для прикрепления файлов и сборки `FormData` (`prepareFormData`).
- **`Segmented`**: для компактных переключателей фильтров (`Все` / `В работе` / `Выполнена`).

## 2. Чистый JSX и запрет избыточного Tailwind
- Не оборачивайте каждый инпут или кнопку в лишние `<div>` с длинными цепочками Tailwind-классов.
- В формах внутри `FormDrawer` / `FormModal` размещайте только поля (`<FormInput />`, `<FormTextarea />`, `<FormFileUpload />`) — отступы (`FieldGroup`), скролл, валидация, спиннер загрузки и кнопки футера уже встроены в `FormDrawer` / `FormModal`.
- В маршрутах (`src/app/routes/**`) и фичах (`src/features/**`) прямой импорт `@/components/ui/dialog`, `@/components/ui/sheet` и `@/components/ui/table` запрещён правилами ESLint.

## 3. Неприкосновенность системного Layout и темы
- Каркас `DashboardLayout` / `AppSidebar` не меняется при добавлении новых фич.
- Никогда не добавляйте жёсткий класс `dark` на всплывающие окна (`components.json` использует `"menuColor": "default"`).

# Rule 05: Quality Gates & Definition of Done

Задача считается завершённой только после прохождения всех проверок без ошибок:

1. **TypeCheck**: `npm run typecheck` (`tsc -p tsconfig.app.json --noEmit`) — 0 ошибок.
2. **Lint**: `npm run lint` (`eslint .`) — 0 ошибок (включая архитектурные правила границ фич и запрет сырых диалогов/таблиц).
3. **Production Build**: `npm run build` (`tsc -b && vite build`) — успешная сборка.
4. **Чистота кода**: нет забытых `console.log`, неиспользуемых файлов, зависимостей и закомментированного кода.

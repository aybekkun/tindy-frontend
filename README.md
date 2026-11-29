# Tindy — Student Frontend

Клиентское веб-приложение образовательной платформы **Tindy**: лендинг, каталог курсов, детальные страницы программ, плеер уроков, интерактивные тесты и проверка именных QR-сертификатов.

## Стек

- **React 19** + **TypeScript** + **Vite**
- **TanStack Router** (file-based routing, code splitting, route loaders)
- **TanStack Query** + **Axios** (типизированный клиент из `openapi.public.json`)
- **Tailwind CSS v4** + **shadcn/ui** (Radix UI)
- **Better Auth** + **Zustand**

## Локальный запуск

```bash
npm install
npm run dev
```

Доступные команды:

- `npm run dev` — запуск dev-сервера (Vite + proxy к API из `.env`)
- `npm run typecheck` — проверка типов TypeScript
- `npm run lint` — проверка ESLint
- `npm run build` — production-сборка в `dist/`
- `npm run api:generate:local` — перегенерация клиентских типов и хуков из OpenAPI-схемы публичных/студенческих эндпоинтов (`../backend/openapi.public.json`)

---

## Лицензия и авторство / License & Attribution

Исходный код этого приложения распространяется на условиях лицензии **GNU Affero General Public License v3.0 (AGPL-3.0)** — полный текст приведён в файле [LICENSE](./LICENSE).

Дизайн-система, структура клиентского интерфейса и отдельные UI-паттерны основаны на оригинальном открытом проекте команды **TeaCoder**:

- **Оригинальный репозиторий:** https://github.com/teacoder-team/web (лицензия GNU AGPL-3.0)
- **Сайт разработчика:** https://teacoder.ru/

### Сторонние ресурсы

- **Шрифты:** `Geist`, `Onest`, `EB Garamond`, `Inter` (`@fontsource-variable/inter`) распространяются их авторами по лицензии **SIL Open Font License 1.1 (OFL-1.1)** (см. файлы `OFL.txt` в `src/assets/fonts/`).

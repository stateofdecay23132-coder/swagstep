# ACCEPTANCE_REPORT.md — Функциональная приёмка (Step 8 & Step 10)

Отчёт о проверке проекта **SWAGSTEP** (`swagstep-store`) на соответствие чеклисту из лекции *Vibe Coding Session 1* (`Steps 1–12`) и единому документу требований [PRD.md](../PRD.md).

---

## 1. Найденные и устранённые дефекты (сортировка по серьёзности)

| # | Серьёзность | Проблема | Решение | Коммит |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Blocking** | Заказы с `/checkout` не записывались в живую БД Supabase `public.orders` (отсутствовал `src/lib/supabase.ts` и интеграция в `api/order.js` / `src/lib/orders.ts`) | Подключён `@supabase/supabase-js`, создан `src/lib/supabase.ts` с маппингом в `public.orders`, добавлена серверная запись в `api/order.js` + клиентский фолбэк в `orders.ts` | `6a3e6d0` |
| 2 | **Functional** | В проекте отсутствовали `PRD.md`, план разработки `DEVELOPMENT_PLAN.md`, `.env.example`, а `README.md` содержал устаревшую информацию о футере | Созданы `PRD.md` (все 9 разделов Step 5), `DEVELOPMENT_PLAN.md` (Step 6), `.env.example` (без секретов); обновлены `README.md` и `REQUIREMENTS.md` | `4c48b98` |
| 3 | **Functional** | Форма на `/contact` работала только локально в `useState`, без серверного эндпоинта | Добавлен `api/contact.js` (`POST /api/contact`) с валидацией и опциональной отправкой писем через Resend; подключён в `Contact.tsx` | `6a3e6d0` |
| 4 | **Functional** | Отсутствовали реальные автотесты (`npm test`, `npm run test:e2e`) | Написаны юнит-тесты (`scripts/test-unit.mjs`) и браузерные E2E-тесты (`scripts/test-e2e.mjs` на Playwright) | Текущий этап |
| 5 | **UX** | Таймер обратного отсчёта дропа в `Home.tsx` был захардкожен на `2026-12-01T20:00:00Z` и истекал до `00:00:00:00` | Заменён на скользящий целевой срок (`Date.now() + 14d 6h`) | `386d6b1` |
| 6 | **UX** | Бегущая строка в `Home.tsx` и лейблы статистики в `About.tsx` (`Est.`, `Styles`, `Repairs`) оставались на английском при выборе `RU` | Добавлена полная локализация EN/RU (`MARQUEE_ITEMS[lang]`, локализованные подписи в `About.tsx`) | `386d6b1` |

---

## 2. Результаты проверок

- **TypeScript + Vite (`npm run build`):**
  - `tsc --noEmit` — **0 ошибок**
  - `vite build` — **127 модулей**, `dist/models/sneaker_shoe.glb` (7.83 MB) в наличии, `three` вынесен в отдельный чанк (`583.24 kB`, gzip `141.16 kB`), основной бандл `731.78 kB` (`207.27 kB` gzip).
- **Юнит- и API-тесты (`npm test`):** **5/5 пройдено** (проверка заголовка `glTF` модели, наличие всех 24+ картинок каталога, 100% совпадение ключей `en`/`ru` в `messages.ts`, статусы `405`/`400`/`200` для `api/order.js` и `api/contact.js`).
- **Сквозные браузерные тесты (`npm run test:e2e`):** **7/7 сценариев пройдено, 0 ошибок консоли/страниц**:
  1. Главная страница, активный таймер, все 6 целевых ссылок футера (`/contact`, `/shipping`, `/returns`, `/size-guide`, `/faq`, `/terms`).
  2. Переключение EN ↔ RU, сохранение языка после перезагрузки, перевод бегущей строки и статистики на `/about`.
  3. Фильтрация в `/shop` с сохранением в URL (`?category=run`) после `reload`.
  4. 3D-вьюер в `/product/flight-high`: рендер WebGL `<canvas>`, работа пресетов камеры, добавление размера US 9 в корзину.
  5. Сохранение корзины после перезагрузки и применение промокода `SWAG10`.
  6. Блокировка пустой отправки на `/checkout`, успешная отправка валидного заказа и переход на `/order/SW-...`.
  7. Загрузка всех страниц футера, отправка формы `/contact` и проверка мобильной адаптивности `390×844` без горизонтального скролла.

---

## 3. Важное замечание по безопасности Supabase (RLS)

Для таблицы `public.orders` на стороне Supabase в настоящий момент отключён **Row Level Security (RLS)**. Чтобы разрешить добавление новых заказов с витрины, но запретить неавторизованное чтение/изменение чужих заказов по публичному `anon` ключу, рекомендуется выполнить в SQL Editor Supabase:

```sql
ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous order inserts"
ON "public"."orders"
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
```

# SWAGSTEP — интернет-магазин кроссовок с 3D-лабораторией

Полноценный двуязычный (EN/RU) магазин кроссовок: витрина с **интерактивной 3D-моделью (360° WebGL)**, каталог с URL-фильтрами, карточка товара с переключением 2D/3D, корзина, оформление заказа с записью в **Supabase**, избранное и полный набор информационных страниц поддержки.

---

## Стек

- **Frontend:** React 19 + TypeScript (strict) + Vite 7
- **Стили:** Tailwind CSS 4 (`src/styles/index.css`), локальные вариативные шрифты (`@fontsource-variable/archivo`, `@fontsource-variable/inter`)
- **3D WebGL:** Three.js (`GLTFLoader`, `OrbitControls`) для модели `public/models/sneaker_shoe.glb` (отдельный чанк `three`)
- **Маршрутизация:** `react-router-dom` v7 + `vercel.json` (SPA fallback)
- **Бэкенд и БД:** Supabase (`public.orders`) + Vercel Serverless Functions (`api/order.js`, `api/contact.js`) + опциональная отправка писем через Resend
- **Тестирование:** Node `node:test` (`scripts/test-unit.mjs`) + Playwright (`scripts/test-e2e.mjs`)

---

## Быстрый старт и команды

```bash
npm install
npm run dev        # Локальный сервер разработки (http://localhost:5173)
npm run build      # Проверка TypeScript + продакшн-сборка в dist/
npm run preview    # Локальный просмотр собранной версии
npm run typecheck  # Только проверка типов TypeScript
npm test           # Юнит-тесты ассетов, словарей i18n и API-хендлеров
npm run test:e2e   # Автоматические E2E-тесты в браузере (Playwright)
```

---

## Структура проекта

```
PRD.md                   единый документ требований (Step 5)
.env.example             шаблон переменных окружения без секретов
api/
  order.js               POST /api/order — валидация, запись в Supabase, письма (Resend)
  contact.js             POST /api/contact — форма обратной связи с /contact
docs/
  REQUIREMENTS.md        техническое задание и критерии приёмки
  DEVELOPMENT_PLAN.md    поэтапный план разработки (Step 6)
  ACCEPTANCE_REPORT.md   отчёт функциональной приёмки (Step 8)
public/
  img/                   изображения каталога
  models/sneaker_shoe.glb 3D-модель кроссовка (glTF binary)
scripts/
  test-unit.mjs          юнит-тесты и проверка API/ассетов
  test-e2e.mjs           браузерные E2E-тесты на Playwright
  shots.mjs              снятие скриншотов всех маршрутов (desktop + mobile)
src/
  i18n/                  словари EN/RU и провайдер языка (useLang -> m, p, fmt)
  data/products.ts       каталог: 12 моделей, цены, размеры, цвета, характеристики
  store/                 корзина (cart.tsx), избранное (wishlist.tsx), UI (ui.tsx)
  lib/                   supabase.ts, orders.ts, format.ts, storage.ts, seo.ts
  components/            Header, Footer, Sneaker3DViewer, ProductCard, CartDrawer, SearchModal, MobileMenu, ui
  pages/                 Home, Shop, Product, Cart, Checkout, Success, Wishlist, About,
                         Contact, Shipping, Returns, SizeGuide, FAQ, Terms, NotFound
```

---

## Что работает

- **Интерактивное 3D (360°):** на главной странице (блок «3D Лаборатория») и в каждой карточке товара (`/product/:slug`) с переключением `2D Фото` / `3D Модель`, пресетами камеры (`Front`, `Profile`, `Sole`, `Top`), автоповоротом и режимом сетки `Wireframe`.
- **Каталог и URL-фильтры:** поиск, фильтры по категории/размеру/цвету/цене, сортировка с сохранением в URL.
- **Корзина и промокод:** шторка + страница корзины, промокод `SWAG10` (−10%), бесплатная доставка от `$150`, сохранение в `localStorage`.
- **Оформление и облачная БД:** валидация полей и демо-карты, сохранение заказа в таблицу `public.orders` в Supabase и страница подтверждения `#SW-...`.
- **Все разделы футера активны:** отдельные страницы `/contact` (с `POST /api/contact`), `/shipping`, `/returns`, `/size-guide`, `/faq`, `/terms` и `/about`.
- **Двуязычность EN / RU:** переключение языка переводит весь интерфейс, включая бегущую строку, карточки товаров, размерную сетку, FAQ и цены (`Intl.NumberFormat`).

---

## Переменные окружения

Скопируйте `.env.example` в `.env.local` для локальной разработки и добавьте переменные в настройках проекта на Vercel:

| Переменная | Назначение |
| --- | --- |
| `VITE_SUPABASE_URL` | URL проекта Supabase |
| `VITE_SUPABASE_ANON_KEY` | Public anon key для записи заказов в `public.orders` |
| `RESEND_API_KEY` | *(опционально)* ключ Resend для писем о заказах и обращениях |
| `MAIL_FROM` | *(опционально)* адрес отправителя, например `SWAGSTEP <orders@swagstep.shop>` |
| `SHOP_INBOX` | *(опционально)* почта магазина для уведомлений |

---

## Деплой на Vercel

```bash
npm run build
npx vercel --prod
```

В `vercel.json` уже настроены SPA-rewrites для всех маршрутов (кроме `/api/*`) и кэширование статики. При деплое через GitHub Vercel автоматически подхватит команды из `vercel.json`.

# PRD.md — SWAGSTEP Independent Sneaker Storefront (v1)

Single source of truth for SWAGSTEP product design, engineering, acceptance testing, and deployment (per Vibe Coding Lecture Step 5).

---

## 1. Product Goals & Use Scenarios

- **Product Goal:** Deliver a fast, mobile-first, bilingual (EN/RU) independent sneaker house storefront (**SWAGSTEP**) with an interactive **3D Sneaker Lab**, URL-shareable catalog filtering, persistent cart & wishlist, end-to-end checkout connected to **Supabase (`public.orders`)**, and complete customer-support pages.
- **Target Users:** Ages 18–30 interested in independent footwear and streetwear, browsing and purchasing from mobile phones (360px–390px) and desktop monitors (1024px–1440px+).
- **Core Use Scenarios:**
  1. **Discovery & 3D Inspection:** Visitor lands on Home, inspects the Drop 04 countdown and the interactive 360° WebGL sneaker viewer, and browses featured silhouettes.
  2. **Filtering & Sharing:** Shopper filters the 12-model catalog by category, size, color, price, or search query and shares the URL with query params preserved.
  3. **Configuration & Purchase:** Shopper chooses colorway and size (sold-out sizes blocked), switches between 2D photos and 3D 360° view, adds pairs to Cart, applies promo code `SWAG10` (−10%), sees free standard shipping over `$150`, fills checkout details with field-level validation, and persists the order in Supabase `public.orders`.
  4. **Customer Support & Language Switch:** Shopper switches cleanly between EN and RU (persisted in `localStorage`) and visits dedicated `/contact`, `/shipping`, `/returns`, `/size-guide`, `/faq`, and `/terms` pages from the footer or service banners.

---

## 2. Overall Page Framework & Navigation Structure

- **Application Shell:** Single-Page Application (React 19 + React Router 7) wrapped in `LanguageProvider`, `CartProvider`, `WishlistProvider`, and `UIProvider`.
- **Global Persistent Chrome:**
  - **Header (`Header.tsx`):** Brand mark (`/`), primary nav (`Shop`, `Drops`, `About`), EN/RU language switcher, Search trigger (`SearchModal`, `Ctrl/Cmd + K`), Wishlist link with counter (`/wishlist`), Cart drawer trigger with item count, and responsive `MobileMenu`.
  - **Main Content (`<main id="main">`):** Route outlet covering 14 routes + 404 fallback (`NotFound`).
  - **Footer (`Footer.tsx`):** 3 link columns + legal bar:
    - *Shop:* All sneakers (`/shop`), New arrivals (`/shop?sort=newest`), Limited runs (`/shop?category=ltd`), Wishlist (`/wishlist`)
    - *Company:* Our story (`/about`), The studio (`/about`), Contact (`/contact`)
    - *Support:* Shipping (`/shipping`), Returns (`/returns`), Size guide (`/size-guide`), FAQ (`/faq`)
    - *Bottom legal row:* Privacy (`/terms`), Terms (`/terms`)
- **Overlays & Drawers:** `CartDrawer`, `SearchModal`, `MobileMenu`, `SizeGuide` overlay on `/product/:slug`, and global `Toasts`.

---

## 3. Home Page Content Structure (`src/pages/Home.tsx`)

1. **Hero Section:** Seasonal eyebrow, display headline, concise editorial copy, dual CTAs (`/shop` and `/about`), 3 key metrics (`12 Styles`, `48h Dispatch`, `30 Days Return`), dual layered hero photography, and Drop 04 price badge.
2. **Bilingual Marquee:** Continuous ticker switching cleanly between EN and RU (`MARQUEE_ITEMS[lang]`).
3. **Featured Drop Grid:** 4 featured sneaker cards (`ProductCard`) with quick wishlist toggle and hover detail image swap.
4. **Category Explorer:** 4 family tiles (`Running`, `Court`, `Lifestyle`, `Limited`) linking directly to `/shop?category=...`.
5. **3D Interactive Sneaker Lab:** Embedded `Sneaker3DViewer` (`/models/sneaker_shoe.glb`) with live 360° orbit, zoom, angle presets (`Front`, `Profile`, `Sole`, `Top`), auto-rotate toggle, and wireframe inspection mode.
6. **Editorial Studio Section:** Dark contrast block telling the workshop story with CTA to `/about`.
7. **Active Drop Countdown:** Drop 04 (`Flight High`) spotlight with rolling countdown timer (days/hours/mins/secs) and direct product CTA.
8. **Clickable Service Highlights:** 3 service items linking to `/shipping`, `/returns`, and `/contact`.
9. **Newsletter Signup:** Email subscription input with validation and toast feedback.

---

## 4. Purpose of Each Module

| Module / Route | File(s) | Purpose |
| :--- | :--- | :--- |
| **Catalog & Filters** | `src/pages/Shop.tsx`, `src/data/products.ts` | Search, multi-axis filtering, and sorting synced to URL search params. |
| **Product Detail & 3D Lab** | `src/pages/Product.tsx`, `src/components/Sneaker3DViewer.tsx` | High-res gallery + 2D/3D 360° switcher, colorway/size selection, sold-out guards, accordions, related models. |
| **Cart State & UI** | `src/store/cart.tsx`, `src/components/CartDrawer.tsx`, `src/pages/Cart.tsx` | Add/remove/quantity controls, promo code `SWAG10`, free-shipping threshold (`$150`), `localStorage` persistence. |
| **Checkout & Order Cloud Sync** | `src/pages/Checkout.tsx`, `src/lib/orders.ts`, `src/lib/supabase.ts`, `api/order.js` | Form & card validation, order submission to `/api/order` and Supabase `public.orders`, optional Resend email, confirmation page (`/order/:id`). |
| **Wishlist** | `src/store/wishlist.tsx`, `src/pages/Wishlist.tsx` | Save favorite sneakers across reloads in `localStorage`. |
| **About & Storytelling** | `src/pages/About.tsx` | Brand ethos, studio stats (localized EN/RU), values, timeline. |
| **Support & Legal Pages** | `Contact.tsx`, `Shipping.tsx`, `Returns.tsx`, `SizeGuide.tsx`, `FAQ.tsx`, `Terms.tsx`, `api/contact.js` | Real footer destinations for support inquiries (`/api/contact`), shipping rates, returns flow, US/EU/UK/CM chart, FAQ accordion, and privacy/warranty terms. |
| **i18n Engine** | `src/i18n/index.tsx`, `src/i18n/messages.ts`, `src/lib/format.ts` | Instant EN/RU dictionary switching + `Intl.NumberFormat` currency formatting. |

---

## 5. Essential Data & Operations per Module in v1

- **Products (`Product[]`):** Static typed array of 12 silhouettes in `src/data/products.ts` (`id`, `slug`, `name`, `line`, `category`, `price`, `compareAt`, `colors`, `sizes`, `soldOut`, `images`, `badge`, `rating`, `reviews`, bilingual `desc`/`story`/`specs`).
- **Cart (`StoredCart`):** `{ lines: CartLine[], promo: string | null }` stored under `swagstep:cart` in `localStorage`. Max 9 units per SKU line. Shipping: `$12` flat standard (`$0` when `subtotal >= 150`), `$18` express.
- **Wishlist (`string[]`):** Product IDs stored under `swagstep:wishlist` in `localStorage`.
- **Cloud Orders (`public.orders` in Supabase):** Inserts `{ customer_email, customer_name, items, total_price, status, customer_address, customer_phone }` via `/api/order` (REST) or direct `@supabase/supabase-js` client fallback when `/api/order` is unavailable locally.
- **Contact Inquiries (`/api/contact`):** Validates `{ name, email, subject, message }`, returns ticket ID `MSG-...`, and sends optional email via Resend.

---

## 6. Relationships Among Home and All Modules

- Home **Featured Cards** and **Drop Spotlight** navigate directly to `/product/:slug`.
- Home **Categories** navigate to `/shop?category=<key>` pre-filtering the catalog.
- Home **3D Lab** previews the exact `Sneaker3DViewer` component shared with `/product/:slug`.
- Adding any item on `/product/:slug` or quick-adding triggers `CartDrawer` and updates the Header badge, `/cart`, and `/checkout` totals simultaneously.
- Completing `/checkout` writes to `localStorage` (`lastOrder`), posts to `/api/order` + Supabase `public.orders`, clears the cart, and redirects to `/order/:id` (`Success.tsx`).
- Home **Services** and **Footer** links route seamlessly to `/shipping`, `/returns`, `/contact`, `/size-guide`, `/faq`, `/terms`, and `/about`.

---

## 7. Features That Must Be Completed in v1

- Strict TypeScript compilation (`tsc --noEmit`) and clean Vite production bundle (`npm run build`).
- 14 active SPA routes with Vercel `vercel.json` fallback rewrite (`/((?!api/).*) -> /index.html`).
- Interactive Three.js WebGL 3D sneaker viewer (`/models/sneaker_shoe.glb`) on Home and Product pages.
- Bilingual EN/RU switching across all pages, marquee, stats, footer, and currency formatting.
- Working URL-synced catalog filters (`q`, `category`, `size`, `color`, `max`, `sort`).
- Persistent Cart (with `SWAG10` promo and `$150` free-shipping threshold) and Wishlist (`localStorage`).
- Checkout validation and Supabase `public.orders` persistence + `/api/contact` validation.
- Automated Unit tests (`npm test`) and Playwright E2E acceptance suite (`npm run test:e2e`).

---

## 8. Features Deliberately Left Out of v1

- User accounts / authentication (OAuth / login sessions) and personal order history dashboard.
- Real payment gateway charge processing (Stripe / YooKassa) — v1 validates demo card fields cleanly.
- Admin CMS / live warehouse stock decrement (catalog remains typed in `src/data/products.ts` for zero-latency storefront rendering).

---

## 9. Checkable Acceptance Criteria

1. `npm run build` exits with code `0`, 0 TypeScript errors, and includes `dist/models/sneaker_shoe.glb`.
2. `npm test` (unit tests) exits with code `0`: validates 3D `.glb` header (`glTF`), verifies all product image assets exist, verifies EN/RU dictionary key parity, and validates `/api/order` & `/api/contact` status/error handling.
3. `npm run test:e2e` (Playwright browser suite) passes all assertions with **0 console/page errors**:
   - Every footer link resolves to its dedicated page (`/contact`, `/shipping`, `/returns`, `/size-guide`, `/faq`, `/terms`), not `/about` stubs.
   - No horizontal overflow (`scrollWidth <= innerWidth + 1`) at `390x844` mobile viewport across key pages.
   - EN/RU switch translates Home marquee, headings, and persists across page reload.
   - `/shop` filters sync to URL query string and survive reload.
   - `/product/flight-high` 3D tab renders a visible WebGL `<canvas>` (`width > 100`, `height > 100`) and responds to camera preset buttons.
   - Adding size `9` to Cart persists after reload, `SWAG10` applies 10% discount, empty Checkout submit is blocked with field error states, valid submit navigates to `/order/SW-...` and invokes order submission.
   - `/contact` form validates required fields and shows confirmation state upon submit.
4. Production deployment on `https://swagstep.vercel.app/` serves HTTP 200 across `/` and subroutes, plus valid binary `/models/sneaker_shoe.glb`.

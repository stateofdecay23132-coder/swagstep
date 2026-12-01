# DEVELOPMENT_PLAN.md — SWAGSTEP Implementation Plan

Stage-by-stage technical execution plan aligned with [PRD.md](../PRD.md) (Vibe Coding Lecture Step 6).

---

## Tech Choices & Rationale

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript (strict) + Vite 7 | Fast HMR, zero runtime bloat, strict compile-time safety. |
| **Styling** | Tailwind CSS 4 (`@tailwindcss/vite`) + custom tokens in `src/styles/index.css` | Self-hosted fonts (`@fontsource-variable/archivo`, `@fontsource-variable/inter`), zero CDN FOUC. |
| **Routing** | `react-router-dom` v7 + `vercel.json` SPA rewrites | Clean client-side routing with URL-synced catalog filters. |
| **3D Rendering** | `three` (`GLTFLoader` + `OrbitControls`), code-split into `three` chunk | Real-time WebGL sneaker inspection without blocking initial JS load. |
| **Cloud Persistence & API** | Supabase (`@supabase/supabase-js` + REST) & Vercel Serverless Functions (`api/order.js`, `api/contact.js`) | Dual-path persistence (serverless + client fallback) into existing `public.orders` table, plus optional Resend email alerts. |
| **Testing** | Node `node:test` (unit/API) + Playwright (`playwright-core` E2E against `vite preview`) | Covers both business logic/assets and real browser DOM/WebGL/responsive behavior. |

---

## Stage Breakdown & Dependencies

### Stage 1 — Foundation, Design System & Bilingual Core
- **Dependencies:** None.
- **Files:** `package.json`, `vite.config.ts`, `src/styles/index.css`, `src/types.ts`, `src/i18n/index.tsx`, `src/i18n/messages.ts`, `src/lib/format.ts`, `src/lib/storage.ts`, `src/lib/seo.ts`.
- **Deliverables:** Responsive typography, color tokens (`paper`, `ink`, `lime`), EN/RU provider with `localStorage` persistence, currency formatting (`Intl.NumberFormat`).
- **Completion Criteria:** `npm run typecheck` passes cleanly; `en` and `ru` keys match 100%.

### Stage 2 — Catalog, Stores & Shopping Flows
- **Dependencies:** Stage 1.
- **Files:** `src/data/products.ts`, `src/store/cart.tsx`, `src/store/wishlist.tsx`, `src/store/ui.tsx`, `src/components/*`, `src/pages/Shop.tsx`, `src/pages/Cart.tsx`, `src/pages/Wishlist.tsx`.
- **Deliverables:** 12-product catalog with local photography (`public/img/`), URL-synced filters (`Shop.tsx`), persistent cart drawer + promo (`SWAG10`), wishlist page.
- **Completion Criteria:** Cart and wishlist survive page reload; promo math and free-shipping threshold (`$150`) verified.

### Stage 3 — 3D Interactive Sneaker Viewer
- **Dependencies:** Stage 1, Stage 2.
- **Files:** `public/models/sneaker_shoe.glb`, `src/components/Sneaker3DViewer.tsx`, `src/pages/Product.tsx`, `src/pages/Home.tsx`, `vite.config.ts` (`manualChunks: { three: ["three"] }`).
- **Deliverables:** Three.js PBR studio scene with orbit controls, camera presets (`Front`, `Profile`, `Sole`, `Top`), auto-rotate, wireframe toggle, and 2D/3D tabs on `/product/:slug`.
- **Completion Criteria:** `.glb` binary loads in browser without console errors; WebGL `<canvas>` renders at interactive dimensions; `three` splits cleanly into its own bundle chunk.

### Stage 4 — Footer & Customer Support Pages
- **Dependencies:** Stage 1.
- **Files:** `src/components/Footer.tsx`, `src/pages/About.tsx`, `src/pages/Contact.tsx`, `src/pages/Shipping.tsx`, `src/pages/Returns.tsx`, `src/pages/SizeGuide.tsx`, `src/pages/FAQ.tsx`, `src/pages/Terms.tsx`, `src/pages/NotFound.tsx`, `src/App.tsx`.
- **Deliverables:** All 14 routes wired cleanly; no dead or stubbed `/about` redirects in footer; localized EN/RU content across every route.
- **Completion Criteria:** All footer links resolve to distinct active routes; mobile 390px layout shows zero horizontal overflow.

### Stage 5 — Supabase Cloud Orders & Serverless Endpoints
- **Dependencies:** Stage 2, Stage 4.
- **Files:** `.env.example`, `src/lib/supabase.ts`, `src/lib/orders.ts`, `src/pages/Checkout.tsx`, `src/pages/Success.tsx`, `api/order.js`, `api/contact.js`.
- **Deliverables:** Client & serverless integration with Supabase `public.orders`; validated `/api/order` and `/api/contact` handlers with optional Resend emails.
- **Completion Criteria:** Orders save to `public.orders` on checkout; API handlers return proper `400`/`405`/`200` responses in unit tests.

### Stage 6 — Automated Verification, Docs Sync & Release
- **Dependencies:** Stages 1–5.
- **Files:** `PRD.md`, `docs/REQUIREMENTS.md`, `docs/ACCEPTANCE_REPORT.md`, `README.md`, `scripts/test-unit.mjs`, `scripts/test-e2e.mjs`, `build.js`.
- **Deliverables:** Complete test suites (`npm test`, `npm run test:e2e`), synchronized documentation, Git commit history, and production deployment on Vercel.
- **Completion Criteria:** `npm run build`, `npm test`, and `npm run test:e2e` all exit `0`; zero console/page errors.

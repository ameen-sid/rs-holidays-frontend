# RS Holidays — Frontend Project Documentation (`rs-holidays-frontend`)

## 1. Project Overview

`rs-holidays-frontend` is the customer-facing Next.js web application for **RS Holidays**. It includes public destination/package discovery pages, category landing pages, a travel blog, full authentication workflows, an embedded **Agent Dashboard**, and a **User/Traveler Dashboard**.

### Overall Ecosystem Completion Snapshot

| Project | Overall Completion | Summary |
|---|---|---|
| **Frontend (`rs-holidays-frontend`)** | **~62%** | 27 Next.js App Router pages built. Auth lifecycle, Catalog/Blog reads, and Agent Packages/Bookings CRUD are live. User Dashboard (5 pages), Checkout/Booking flow, Blog Detail page, and Home/States/Trips are static/mock or missing. |
| **Backend (`rs-holidays-backend`)** | **~58%** | 5 SQL Server tables (Prisma). Auth, Admin User/Agent management, Packages, Scheduled Departures, Blogs, Email, and local Uploads are built. Missing customer bookings, payments, coupons, and CRM APIs. |
| **Admin Panel (`rs-holidays-admin-panel`)** | **~52%** | Dedicated Vite/React admin portal. Auth, Packages, Departures, Blogs + Uploads, and Agent Approval are live; Coupons, Customer CRM, Agent CRM, and Operations are UI-complete with mock data. |

---

## 2. Tech Stack, Scripts & Structure

| Layer | Technology |
|---|---|
| **Framework** | Next.js `16.3.2` (App Router) + TypeScript `^5` |
| **UI Library** | React `19.2.8`, React DOM `19.2.8` |
| **Styling** | Bootstrap `^5.3.8`, Tailwind CSS `^4` (`@tailwindcss/postcss`), 20 custom CSS files (`src/styles/`), CSS design tokens (`app/globals.css`) |
| **Icons** | `lucide-react ^1.34.0`, inline SVGs, Bootstrap Icons |
| **Maps / Data Viz** | `d3 ^7.9.0`, `topojson-client ^3.1.0`, `world-atlas ^2.0.2` (`trips-map.jsx`, currently commented out on Home) |
| **State Management** | React Context API (`AuthContext`, `CurrencyContext`) + local component state |
| **Linting** | ESLint `^9` + `eslint-config-next 16.3.2` |

### NPM Scripts
- `npm run dev` — Starts Next.js dev server (`next dev`)
- `npm run build` — Production build (`next build`)
- `npm run start` — Production server (`next start`)
- `npm run lint` — Runs ESLint

### Environment Variables Referenced
| Variable | Default | Used In |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | `src/services/api.ts` |
| `NEXT_PUBLIC_BACKEND_URL` | `http://localhost:5000` | `next.config.ts` (rewrite `/api/backend/:path*`) |
| `NEXT_PUBLIC_SITE_URL` | `https://rsholidays.com` | `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts` |

### App Router Architecture
- **Root (`app/layout.tsx`)**: Geist fonts, SEO metadata, JSON-LD `TravelAgency` schema, wraps `AuthProvider` and `CurrencyProvider`.
- **`app/(main)/`** (18 pages): Public website wrapped in `Navbar` + `<main>` + `Footer`.
- **`app/(dashboard)/agent-dashboard/`** (4 pages): Embedded Agent/Admin portal wrapped in `AgentDashboardShell` (includes client-side `ADMIN`/`AGENT` role gate).
- **`app/(dashboard)/user-dashboard/`** (5 pages): Traveler portal wrapped in `UserDashboardSidebar` *(currently has no auth guard)*.
- **SEO Routes**: `app/robots.ts` (`/robots.txt`) and `app/sitemap.ts` (`/sitemap.xml`).
- **Middleware (`middleware.ts`)**: Matches `/agent-dashboard/:path*` and sets `x-admin-route: true` header *(does not enforce server-side redirect yet)*.

---

## 3. Frontend Functionalities (All 27 Pages + 2 SEO Routes)

### 3.1 Public Website & Auth (`app/(main)/`)
| Route | Functionality | Data Source |
|---|---|---|
| `/` | Home page: Domestic (27 trips) & International (7 trips) 3D carousels, Banner, WhyChooseUs, promo video, OurJourneys | 100% Static |
| `/packages` | Full package catalog with category tabs (All, Last Minute, Domestic, International, Luxury, Divine, Weekend, Romantic, Heritage), state filter, search | Live API + static fallback |
| `/packages/[slug]` | Package details: hero media, duration/ratings, day-wise itinerary accordion, inclusions/exclusions. *"Book This Package" only toggles local state* | Live API (if numeric ID suffix) + static fallback |
| `/luxury-packages` | Luxury collection landing page + cards + search UI stub | Live API (`isLuxury=true`) + static fallback |
| `/last-minute-trips` | Last-minute deals with hero slider, filters, local-only wishlist, FAQs | Live API (`isLastMinute=true`) + static fallback |
| `/weekend-getaways` | Weekend escapes landing page + cards | Live API (`GET /packages?limit=12`) + static fallback |
| `/romantic-escapes` | Honeymoon/romantic tours with tabs, category filters, local wishlist, testimonials | Live API (`isRomantic=true`) + static fallback |
| `/india-heritage` | Heritage tours with region/category/month filters, detail modal, local-only inquiry form | Live API (`isHeritage=true`) + static fallback |
| `/blogs` | Travel blog listing with featured hero, search, category filter, pagination *(links to `/blogs/[slug]` which does not exist yet)* | Live API (`status=PUBLISHED`) |
| `/about-us` | Company overview, mission, stats, and highlights | 100% Static |
| `/states/[state]` | Dynamic state-wise packages listing | 100% Static (`ALL_PACKAGES`) |
| `/trips/[slug]` | International trip detail view (`TripDetailsTemplate`) + SSR `generateMetadata` | 100% Static (`TRIPS_DATABASE`) |
| `/places/[slug]` | Destination detail view (`TripDetailsTemplate`) | 100% Static |
| `/login` | 3-tab Auth page: Login, Register (`USER`/`AGENT`), Forgot Password; redirects by role | Live API |
| `/register` | Server redirect → `/login?tab=register` | Redirect |
| `/forgot-password` | Server redirect → `/login?tab=forgot` | Redirect |
| `/reset-password` | Validates `?token=` on mount and updates password | Live API |
| `/verify-email` | Reads `?token=` on mount and verifies user email | Live API |

### 3.2 Embedded Agent Dashboard (`app/(dashboard)/agent-dashboard/`)
| Route | Functionality | Data Source |
|---|---|---|
| `/agent-dashboard` | KPI cards (Total Bookings & Active Packages live; Pending Enquiries `"12"` & Revenue `"₹ 8,42,000"` static), Recent Bookings, Recent Enquiries, Quick Actions | Hybrid (Live + Static) |
| `/agent-dashboard/bookings` | Full CRUD for scheduled trip departures: pagination, status filter, search, Create/Edit modal, Delete, quick status change | Live API |
| `/agent-dashboard/packages` | Full CRUD for tour packages: grid/list toggle, category tabs, search, pagination, Create/Edit modal, Delete, quick `isLastMinute`/`isLuxury` toggles | Live API (+ mock fallback) |
| `/agent-dashboard/clients` | Client CRM directory (6 hardcoded clients, status filter, slide-over detail; search/export/add/message are UI stubs) | 100% Mock |

### 3.3 Traveler / User Dashboard (`app/(dashboard)/user-dashboard/`)
| Route | Functionality | Data Source |
|---|---|---|
| `/user-dashboard` | Traveler overview (reads first name from `AuthContext`, defaults to `"Dolly"`; stats & bookings hardcoded) | Mock (name from AuthContext) |
| `/user-dashboard/bookings` | Traveler's 5 hardcoded bookings & stats | 100% Mock |
| `/user-dashboard/profile` | Profile form (`"Traveller Pro"`, edit toggles `readOnly` only; no save API) | 100% Mock |
| `/user-dashboard/wishlist` | 6 hardcoded saved trips | 100% Mock |
| `/user-dashboard/support` | Support channels, FAQs, 2 hardcoded tickets, local-only message form | 100% Mock |

---

## 4. Exact UI-to-Backend API Integration Matrix

All API calls are routed through `src/services/api.ts` (attaching `Authorization: Bearer <token>` and `credentials: "include"`).

### 4.1 Live Integrated UIs
| Frontend UI (Page / Component) | Service Method | Backend Endpoint | Database Table(s) Used |
|---|---|---|---|
| `/login`, `navbar.tsx`, `AgentDashboardShell.tsx` | `authApi.login` | `POST /api/auth/login` | `User` |
| `/login`, `navbar.tsx` | `authApi.signup` | `POST /api/auth/signup` | `User`, `VerificationToken` |
| `/login` (Forgot Password tab) | `authApi.forgotPassword` | `POST /api/auth/forgot-password` | `User`, `VerificationToken` |
| `/verify-email` | `authApi.verifyEmail` | `POST /api/auth/verify-email` | `User`, `VerificationToken` |
| `/reset-password` | `authApi.verifyResetToken` | `GET /api/auth/verify-reset-token?token=...` | `VerificationToken`, `User` |
| `/reset-password` | `authApi.resetPassword` | `POST /api/auth/reset-password` | `User`, `VerificationToken` |
| `/packages` | `packagesApi.getAll` | `GET /api/packages` | `AllPackages`, `Bookings` (count) |
| `/packages/[slug]` | `packagesApi.getById` | `GET /api/packages/:id` | `AllPackages`, `Bookings` |
| `/luxury-packages` | `packagesApi.getAll` | `GET /api/packages?isLuxury=true` | `AllPackages` |
| `/last-minute-trips` | `packagesApi.getAll` | `GET /api/packages?isLastMinute=true` | `AllPackages` |
| `/weekend-getaways` | `packagesApi.getAll` | `GET /api/packages?limit=12` | `AllPackages` |
| `/romantic-escapes` | `packagesApi.getAll` | `GET /api/packages?isRomantic=true` | `AllPackages` |
| `/india-heritage` | `packagesApi.getAll` | `GET /api/packages?isHeritage=true` | `AllPackages` |
| `/blogs` | `blogsApi.getAll` | `GET /api/blogs?status=PUBLISHED&...` | `Blogs` |
| `/agent-dashboard` | `packagesApi.getAll`, `bookingsApi.getAll` | `GET /api/packages?limit=1`, `GET /api/bookings?limit=5` | `AllPackages`, `Bookings` |
| `/agent-dashboard/packages` | `packagesApi.getAll/create/update/delete` | `GET/POST /api/packages`, `PUT/DELETE /api/packages/:id` | `AllPackages` |
| `/agent-dashboard/bookings` | `packagesApi.getAll`, `bookingsApi.getAll/create/update/delete` | `GET /api/packages`, `GET/POST /api/bookings`, `PUT/DELETE /api/bookings/:id` | `AllPackages`, `Bookings` |

### 4.2 Defined in `src/services/api.ts` but Not Yet Wired to Any UI
- `packagesApi.getLuxury` (`GET /api/packages/luxury`)
- `packagesApi.getLastMinute` (`GET /api/packages/last-minute`)
- `bookingsApi.getById`, `getWeekend`, `getLastMinute`, `getByPackage`
- `blogsApi.getByIdOrSlug` (`GET /api/blogs/:idOrSlug`) — waiting for `/blogs/[slug]` page
- `blogsApi.create`, `update`, `delete` — managed in separate `rs-holidays-admin-panel`

### 4.3 Database Context (Backend has 5 Tables)
The backend SQL Server database currently has **5 tables**: `User`, `VerificationToken`, `AllPackages`, `Bookings` (scheduled trip departures), and `Blogs`. See [rs-holidays-backend/PROJECT_DOCUMENTATION.md](../rs-holidays-backend/PROJECT_DOCUMENTATION.md) for the complete column-by-column schema.

---

## 5. Auth Flow, Completion Breakdown & Known Bugs

### Authentication Flow
1. `AuthContext.tsx` hydrates `user` (`rs_holidays_user`) and JWT `token` (`rs_holidays_token`) from `localStorage`, and sets `document.cookie = token=...; max-age=86400; SameSite=Lax`.
2. `/agent-dashboard/*` is guarded client-side by `AgentDashboardShell.tsx` (requires `ADMIN` or `AGENT`).
3. `/user-dashboard/*` currently has **no auth guard** and no server-side session validation on mount.

### Module-by-Module Frontend Completion (~62% Overall)

| Area | Completion | Notes |
|---|---|---|
| UI/UX, Layout & Routing | 85% | 27 responsive pages; missing `/blogs/[slug]` and checkout pages. |
| Auth Lifecycle | 80% | All 6 backend auth endpoints wired; needs `/user-dashboard` guard, middleware redirect, and token-expiry validation. |
| Embedded Agent Portal | 65% | Packages & Bookings CRUD are live; Clients, Enquiries, and Revenue are mock. |
| Public Catalog & E-Commerce | 55% | Read APIs work on catalog/blogs; Home/States/Trips are static, booking button is local-only, no payment flow. |
| Traveler (User) Dashboard | 15% | Full UI built across 5 pages, but 0% backend API integration. |

### Known Bugs & Priority Next Steps
1. **Critical Bug in `src/context/CurrencyContext.tsx` (lines 38–40):** `formatPrice(amountInINR)` ignores `amountInINR` and hardcodes `const num = 999`, making all formatted prices render as `₹999` / `$12` / `€11`.
2. **Missing `/blogs/[slug]` Page:** Clicking "Read Story" on `/blogs` navigates to `/blogs/${slug}`, which currently returns 404.
3. **Broken Links / Sitemap Entries:** `/weekend-getaways` links to `/trips`, and `app/sitemap.ts` includes non-existent routes (`/upcoming-trips`, `/corporate-tours`, `/events-festivals`).
4. **Hardcoded Package Images:** Backend `AllPackages` has no `image` column yet, so frontend pages map API packages to fallback local placeholder images.
5. **Implement Real Booking Checkout & User Dashboard APIs:** Connect "Book This Package", Traveler Bookings, Wishlist, Profile, and Support once corresponding backend endpoints are added.

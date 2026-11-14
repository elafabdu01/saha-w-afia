# Health & Beyond — Flutter App to Interactive Website Remake

## Design Methodology, Features, Tools & Libraries

> Source material: `HealthAndBeyond-College-Project` README + 9 app screenshots
> (Login, Dashboard Statistics, Disease Pie Charts, Patient History, Profile,
> Notifications, Add Patient Record, QR Scan, Health Event detail).

---

## 1. Goals of the Remake

The original project is a Flutter mobile app (built in one week, no state
management, tied to the Health & Beyond backend) with two user roles —
**Doctor** and **Patient**. The remake goals are:

1. **Port every app screen** to a responsive, interactive website that works on
   desktop, tablet, and mobile browsers.
2. **Fix the architectural debt** the original author flagged: add proper
   **state management**, **typed data models**, **validation**, and clean
   layering from day one.
3. **Upgrade the UX** from a narrow mobile layout to a modern dashboard-style
   web experience (sidebar/topbar navigation, cards, tables, dialogs).
4. Keep the existing **Health & Beyond REST API** as the backend so the web
   app is a pure front-end addition, not a rewrite of the platform.

---

## 2. Design Methodology

### 2.1 Phase-by-phase process

| Phase | Name | Activities | Output |
|---|---|---|---|
| 1 | **Discovery & Audit** | Inventory the 6 app features, map every screen to a web route, list API endpoints the app consumes, identify mobile-only assumptions (bottom tabs, camera QR scanner). | Feature inventory, route map, API contract list |
| 2 | **Information Architecture** | Redesign mobile bottom-tabs → web shell: left sidebar + top bar (desktop), collapsible drawer (mobile). Define role-based navigation (Doctor sees *Add Record / Scan QR*, Patient sees *My Records*). | Sitemap, navigation spec |
| 3 | **Wireframing** | Low-fidelity wireframes for each screen at 3 breakpoints (≥1280 px, 768 px, 360 px). Re-layout mobile vertical stacks into grids (e.g. the 4 stat tiles → a 4-column KPI row). | Wireframes (Figma) |
| 4 | **Design System** | Extract the app's visual language — purple→blue gradient, white cards with soft shadows, blue accent `#2196F3`-style primary, stat-tile colors (blue / green / red / yellow) — into design tokens (colors, spacing, radius, typography). | Token sheet, component spec |
| 5 | **Component Library** | Build the token set into reusable components: `StatCard`, `ChartCard`, `RecordListItem`, `NotificationItem`, `ProfileCard`, `QrPanel`, form fields with character counters. | Storybook / component gallery |
| 6 | **Implementation** | Screen-by-screen build against the real API, with mock data behind a switch for offline dev. Per-screen loading, empty, and error states. | Working routes |
| 7 | **QR Adaptation** | Replace the native camera scanner with a web solution: `getUserMedia` camera scanning where supported, plus **manual Patient-ID input** and **file-upload decode** fallbacks. | QR scan page |
| 8 | **Testing & Hardening** | Form validation tests, role-based access tests, responsive snapshots, accessibility pass (keyboard nav, ARIA, contrast), API failure handling. | Test suite, a11y report |
| 9 | **Deploy & Iterate** | CI build → static hosting. Analytics + feedback loop for v2 features. | Production release |

### 2.2 Architecture methodology (translating the app's clean architecture)

The Flutter project used `core` + `features`, with each feature split into
`domain` / `data` / `presentation`. We keep that spirit in web terms:

```
src/
├── core/                       # cross-cutting (was: Flutter "core")
│   ├── theme/                  # design tokens, Tailwind config, dark mode
│   ├── api/                    # HTTP client, interceptors, auth token handling
│   ├── store/                  # global state (auth session, notifications)
│   ├── router/                 # route table + role guards
│   ├── utils/                  # formatters, validators, color helpers
│   └── errors/                 # typed error/failure mapping (was: errors/)
│
├── features/                   # one folder per domain feature
│   ├── auth/
│   │   ├── api/                # login request/response DTOs (was: data/)
│   │   ├── model/              # User, Role types (was: domain/models)
│   │   ├── hooks/              # useLogin(), useSession() (was: usecases)
│   │   └── ui/                 # LoginPage, RoleSelector (was: presentation/)
│   ├── dashboard/              # stat cards + disease pie charts
│   ├── history/                # patient record list + record detail
│   ├── add-record/             # doctor-only record creation form
│   ├── profile/                # doctor/patient profile + QR identity card
│   ├── notifications/          # notifications + health events tabs
│   └── scan/                   # QR scanner (camera / manual / upload)
│
└── shared/
    ├── components/             # StatCard, ChartCard, DataTable, Dialog...
    └── layouts/                # AppShell (sidebar + topbar), AuthLayout
```

**Rules enforced by the methodology:**

- UI components never call HTTP directly — they use feature hooks.
- Hooks never know about the DOM — they return plain state.
- All API payloads pass through a runtime validator (Zod schemas) before
  touching the store — this is the web equivalent of the app's `domain` models.
- Every screen ships with **loading / empty / error** states, not just the
  happy path.

### 2.3 Screen-by-screen translation

| # | App screen (screenshot) | Web page / route | Layout changes |
|---|---|---|---|
| 1 | Login (Doctor/Patient radio, email, password) | `/login` | Centered card over the purple-blue gradient; role selector becomes a segmented control; add "show password" toggle and inline validation. |
| 2 | Dashboard statistics (4 colored tiles) | `/dashboard` (top section) | 2×2 tiles → 4-column KPI row; animated count-up numbers; tiles become clickable links to filtered lists. |
| 3 | Disease pie charts (city / state) | `/dashboard` (bottom section) | Two pie charts side by side on desktop; hover tooltips with exact counts; toggle between city/state and pie/donut/bar view. |
| 4 | Patient History (search by ID / list) | `/records` | List becomes a full table (disease, doctor, date) with search, sort, pagination; row click opens a record detail drawer/dialog. |
| 5 | Profile (QR card + info card) | `/profile` | Two-column: QR identity card left, details right; "download QR" and "copy ID" buttons; role-conditional fields (MBBS + years for doctor, blood group + DOB for patient). |
| 6 | Notifications (2 tabs) | `/notifications` | Tabs stay (Notifications / Health Events); unread badges, mark-as-read, browser push opt-in. |
| 7 | Add Patient Record (form) | `/records/new` (doctor only) | Form with live validation, 150-char counters, disease autocomplete dropdown, city/state selects; submit → success toast + redirect. |
| 8 | Scan Patient QR Code (camera) | `/scan` | Camera view with scan-frame overlay; fallback tabs: **Enter ID manually** / **Upload QR image**; decode → jump to `/records/:patientId`. |
| 9 | Health Event detail | `/events/:id` | Clean article card: title, organizer, date/time chips, description, address with a "copy" action and optional map link. |

---

## 3. Feature Set for the Website

### 3.1 Core features (ported 1:1 from the app)

1. **Role-based authentication** — Doctor / Patient login, session persistence,
   route guards (doctor-only routes hidden from patients), auto-logout on
   token expiry.
2. **Dashboard** — live KPI cards (Patients, Doctors, Health Cards, Events)
   with count-up animation; disease distribution pie charts for **city** and
   **state** with tooltips and legends.
3. **Patient history** — searchable/sortable record table; lookup by Patient
   ID; record detail view (disease, description, prescription, treating
   doctor, date).
4. **Profile** — doctor and patient profiles with personal QR identity card,
   copy-ID, download-QR, and contact actions.
5. **Notifications center** — two tabs (Notifications, Health Events), unread
   indicators, refresh, mark-as-read.
6. **Add patient record** (doctor only) — validated form: patient name,
   disease, description, prescription, city, state.

### 3.2 Web-upgraded features (improvements over the app)

7. **QR workflow for the web** — camera scanning via browser `getUserMedia`,
   plus manual-ID entry and QR-image upload as fallbacks (the app only had
   camera).
8. **State management done right** — the original app had none; the web app
   gets a global store for session + notifications and a server-cache layer
   for API data (no refetch storms, optimistic UI on record creation).
9. **Responsive layout** — true desktop dashboard (sidebar + multi-column
   grids) that collapses to a mobile shell, instead of a stretched phone UI.
10. **Data export** — download a patient's record history as PDF / CSV from
    the history table.
11. **Dark mode + theming** — tokens-driven theme toggle.
12. **Accessibility & keyboard support** — focus-visible states, ARIA roles on
    charts/tables/dialogs, contrast-checked palette (WCAG AA).
13. **Empty / error / offline states** — friendly empty states ("No records
    yet — add your first one"), retry banners on API failure.
14. **Browser push notifications** (optional, opt-in) for appointment and
    health-event alerts.
15. **Deep links** — shareable URLs like `/records/249874672148` so a scanned
    QR on any device opens the same record on the web.

---

## 4. Tools & Libraries

### 4.1 Core stack

| Category | Choice | Why |
|---|---|---|
| Framework | **React 18 + TypeScript** (via **Vite**) | Fast dev server, typed codebase fixes the "no structure" problem of the original, huge ecosystem. |
| Language | **TypeScript** (strict mode) | Compile-time safety for API models — replaces the app's untyped Dart models. |
| Routing | **React Router v6** | Route table + nested layouts + role-based `<RequireRole>` guards. |
| Server state | **TanStack Query (React Query)** | Caching, refetch, loading/error states for all API calls — the "state management" the original lacked. |
| Client state | **Zustand** | Lightweight global store for auth session, theme, notification badges. |
| Styling | **Tailwind CSS** + design tokens | Fast, consistent styling from the token sheet; responsive utilities for all breakpoints. |
| Component primitives | **shadcn/ui** (Radix UI under the hood) | Accessible Dialog, Tabs, Dropdown, Toast, Table, Form primitives. |
| Forms & validation | **React Hook Form + Zod** | The Add-Record form: live validation, char counters, typed schemas shared with API layer. |
| HTTP client | **Axios** (with interceptors) | Auth header injection, token refresh, typed error mapping. |
| Charts | **Recharts** (alternative: Chart.js + react-chartjs-2) | Pie/donut charts for disease statistics with tooltips and legends. |
| QR — generate | **qrcode.react** | Profile identity QR card. |
| QR — scan | **@zxing/browser** (ZXing) | Camera decoding + decoding from uploaded image files. |
| Icons | **Lucide React** | Clean icon set matching the app's Material-style icons. |
| Dates | **date-fns** | Format record/event dates (`2021-04-17` → readable). |
| Animations | **Framer Motion** | Count-up numbers on stat cards, page transitions, drawer/dialog motion. |
| PDF/CSV export | **jsPDF** + **PapaParse** | Export patient history. |
| Push (optional) | **Web Push API + service worker** | Appointment/event alerts. |

### 4.2 Dev & quality tooling

| Tool | Purpose |
|---|---|
| **ESLint + Prettier** | Linting and formatting (the discipline the original lacked). |
| **Vitest + React Testing Library** | Unit/component tests (validation, guards, hooks). |
| **Playwright** | End-to-end tests: login → dashboard → add record → scan fallback flows. |
| **Storybook** | Isolated component development (StatCard, ChartCard, RecordListItem…). |
| **MSW (Mock Service Worker)** | Mock the Health & Beyond API for offline development and tests. |
| **Husky + lint-staged** | Pre-commit checks. |
| **GitHub Actions** | CI: lint → typecheck → test → build → deploy. |
| **Figma** | Wireframes and the design-token spec (Phase 3–4). |

### 4.3 Backend integration

- Keep the existing **Health & Beyond REST API** (`healthandbeyond.xyz`) — no
  backend rewrite needed.
- If the API cannot be extended, add a thin **BFF (Backend-for-Frontend)**
  later with **Node.js + Express** only for: token refresh, notification
  aggregation, and PDF generation.
- Auth: JWT in memory + refresh token in `HttpOnly` cookie (never store
  tokens in `localStorage` for a medical app).

### 4.4 Suggested `package.json` dependency summary

```json
{
  "dependencies": {
    "react": "^18.x", "react-dom": "^18.x", "react-router-dom": "^6.x",
    "@tanstack/react-query": "^5.x", "zustand": "^4.x",
    "axios": "^1.x", "zod": "^3.x", "react-hook-form": "^7.x",
    "@hookform/resolvers": "^3.x",
    "tailwindcss": "^3.x", "class-variance-authority": "*", "clsx": "*",
    "@radix-ui/react-dialog": "*", "@radix-ui/react-tabs": "*",
    "recharts": "^2.x", "qrcode.react": "^3.x", "@zxing/browser": "^0.x",
    "lucide-react": "*", "date-fns": "^3.x", "framer-motion": "^11.x",
    "jspdf": "^2.x", "papaparse": "^5.x"
  },
  "devDependencies": {
    "vite": "^5.x", "typescript": "^5.x",
    "vitest": "*", "@testing-library/react": "*", "playwright": "*",
    "eslint": "*", "prettier": "*", "msw": "^2.x", "storybook": "^8.x"
  }
}
```

---

## 5. Non-Functional Requirements

- **Security**: HTTPS only, HttpOnly refresh cookies, role checks on both
  router and API, no patient data in URLs beyond opaque IDs, OWASP basics
  (XSS escaping, CSP headers). Healthcare data demands privacy-first defaults.
- **Performance**: Vite code-splitting per feature route, lazy-load the QR
  scanner and chart bundles, skeleton loaders, API caching via React Query.
- **Accessibility**: WCAG 2.1 AA — keyboard-operable navigation, chart data
  also available as a table, minimum contrast ratios.
- **Responsiveness**: breakpoints at 1280 / 1024 / 768 / 360 px; mobile keeps
  the original app's bottom-tab feel via a collapsible drawer.

---

## 6. Milestones (suggested 6-sprint plan)

| Sprint | Deliverable |
|---|---|
| 1 | Repo setup, design tokens, AppShell layout, Login + auth store + route guards |
| 2 | Dashboard: KPI cards + disease pie charts wired to API |
| 3 | Patient history table, record detail, profile + QR identity card |
| 4 | Add-record form (doctor), QR scan page (camera + manual + upload) |
| 5 | Notifications center (both tabs), health event detail, toasts |
| 6 | Dark mode, export, a11y pass, E2E tests, CI/CD deploy |

<div align="center">

<img src="./public/images/hero-tower.jpg" alt="The Aurelia Crown Architectural Hero" width="100%" />

<br />
<br />

# The Aurelia Crown

### Cinematic Luxury Real Estate Platform, Real-Time WebGL 3D Architecture & Verified Pre-Booking Engine

<p align="center">
  <strong>Apple-inspired Liquid Glass UI &bull; Photoreal PBR 3D Interiors &bull; Interactive 24-Story Tower &amp; Two-Floor Villas &bull; Engineering CAD Drawings &bull; Multi-Page PDF Invoices &bull; Razorpay &amp; Dual DB</strong>
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.3-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://threejs.org/"><img src="https://img.shields.io/badge/Three.js_%2B_R3F-WebGL2-D9B97C?style=for-the-badge&logo=threedotjs&logoColor=000000" alt="Three.js & R3F" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" /></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase_%2B_SQLite-ACID-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase and SQLite" /></a>
  <a href="https://razorpay.com/"><img src="https://img.shields.io/badge/Razorpay-HMAC_Verified-0C2451?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-D9B97C?style=for-the-badge" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#-architectural-experience">Architectural Experience</a> &bull;
  <a href="#-residence-tiers--pricing">Residence Tiers</a> &bull;
  <a href="#-system-architecture">Architecture</a> &bull;
  <a href="#-routes--api-surface">Routes &amp; API</a> &bull;
  <a href="#-quick-start">Quick Start</a> &bull;
  <a href="#-deployment--verification">Deployment</a>
</p>

</div>

---

> **The Aurelia Crown** is an end-to-end luxury residential sales and pre-booking flagship platform engineered with a strict **Liquid Glass** design system. Visitors step through an unobstructed twilight entrance hero with animated picture-zoom transitions into the **Grand Arrival Main Hall**, explore selectable **24-story skyline levels** and **independent Two-Floor Villas &amp; Mansions** in procedural PBR 3D, inspect **Engineering Blueprint CAD sheets**, lock live unit allocations with **HMAC-verified Razorpay checkout**, and download **multi-page PDF receipts with dated Terms &amp; Conditions**.

---

## ✨ Visual & Spatial Showcase

<table>
  <tr>
    <td width="50%">
      <img src="./public/images/arrival-lobby.jpg" alt="Grand Arrival Main Hall" width="100%" />
      <p align="center"><strong>Grand Arrival Main Hall (<code>#main-hall</code>)</strong><br />Picture-zoom entry into the central concierge reception, pricing schedule, verified address, and visual destination portals.</p>
    </td>
    <td width="50%">
      <img src="./public/images/warm-living.jpg" alt="Sunlit Panoramic Living Salon" width="100%" />
      <p align="center"><strong>Photoreal WebGL 3D &amp; Interior Views</strong><br />Procedural canvas PBR oak planks, veined marble, boucl&eacute; textiles, ACES Filmic lighting, and eye-level interior walkthroughs.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./public/images/master-bath.jpg" alt="Honey Travertine Spa Sanctuary" width="100%" />
      <p align="center"><strong>Spa Sanctuaries &amp; Architectural Finishes</strong><br />Honey travertine baths, twin halo backlit mirrors, oval soaking tubs, and glass rain showers rendered in 3D and photoreal plates.</p>
    </td>
    <td width="50%">
      <img src="./public/images/amenities-club.jpg" alt="Private Infinity Pool & Clubhouse" width="100%" />
      <p align="center"><strong>Private Clubhouse &amp; Podium Grounds</strong><br />Dedicated multi-page exploration for amenities, lifestyle visual archive, engineering CAD sheets, and site gallery visits.</p>
    </td>
  </tr>
</table>

---

## 🏛 Architectural Experience

### 1. Minimalist Hero &amp; Picture-Zoom Portal Engine
- **Unobstructed Arrival (`/`):** Sweeping evening porte-coch&egrave;re facade (`hero-tower.jpg`) with refined serif typography and zero form clutter on first load.
- **Architectural Zoom Choreography (`PageTransitionProvider`):** Clicking **Enter Main Hall** smoothly scales the arrival scene and cross-dissolves into the double-height **Grand Main Hall** concierge view (`#main-hall`). Every multi-page navigation click triggers a calibrated picture-zoom transition tailored to the destination room or wing.

### 2. Three Selectable 3D Building Typologies &amp; PBR Cutaways
Powered by **Three.js**, **React Three Fiber**, and a singleton **HTML5 Canvas PBR Material Engine (`src/lib/three/materials.ts`)** using `ACESFilmicToneMapping`, `2048px` soft shadows, `ContactShadows`, and GPU `<Lightformer>` environment softboxes:

| Building Typology | Interactive Levels | 3D Architectural Highlights | Mapped Tier |
| :--- | :---: | :--- | :--- |
| **24-Story Twilight Tower** (`tower-24`) | **F01 &ndash; F24** | Illuminated podium boulevard, bronze fins, curtain-wall glass glazing, projecting balconies, Level 16 Sky Garden atrium | `1BHK`, `2BHK`, `3BHK`, `4BHK` |
| **Two-Floor 3 BHK Villa** (`villa-3bhk-2f`) | **L1 + L2** | Interlocking stone driveway apron, ashlar exterior cladding, floating oak staircase, `Both Floors / Level 1 / Level 2` cutaway slices | `3BHK_DUPLEX` |
| **Two-Floor 4 BHK Mansion** (`mansion-4bhk-2f`) | **L1 + L2** | Private motor court, turquoise caustic plunge pool terrace, twin-level stacked interior wings, rooftop pergola deck | `4BHK_DUPLEX` |

- Supports **Building View**, **3D Cutaway**, **Top-Down Schematic Plan**, **Inside Room View**, **ArchViz Daylight / Twilight** studio lighting toggle, and seamless **Modular `.glb`/`.gltf` model overrides** uploaded from Admin CMS.

### 3. Real-Life Engineering CAD Floor Drawings (`FloorPlanSvg.tsx`)
Dedicated scaled vector architectural drawings available inside both the 3D Explorer and `/residences`:
- Dual drafting modes: **Blueprint Navy** and **Architectural Day Drafting Paper**.
- Complete CAD symbology: structural axis grid bubbles (`A&ndash;D`, `1&ndash;3`), hatched reinforced-concrete columns, double-line exterior masonry walls, triple-line window glazing, `90&deg;` door swing arcs, staircase directional arrows (`UP ->` / `DOWN <-`), north compass rose, furniture plan outlines, and engineering title block (`ELR-CAD-...`).

### 4. Zero-Dependency Multi-Page PDF Bills &amp; Admin Reports (`src/lib/pdf/pdf-generator.ts`)
Pure TypeScript `%PDF-1.4` engine generating verified, downloadable documents on-demand with zero browser-runtime or external binary dependencies:
- **Customer Multi-Page Booking Bill &amp; Dated Terms (`GET /api/bookings/[id]/receipt-pdf`):**
  - **Page 1:** Builder &amp; verified site gallery address, applicant billing details, unit allocation schedule, itemized token/consideration ledger, and HMAC verification audit box.
  - **Page 2+:** Full **Dated Terms &amp; Conditions** stamped with exact booking creation and applicant electronic acceptance timestamps, numbered commercial/RERA/refund clauses, and dual execution sign-off blocks.
- **Flexible Admin Data Export Workbench (`GET /api/admin/export`):**
  - Filterable across **7 operational datasets** (`bookings`, `payments`, `units`, `rooms`, `customers`, `leads`, `audit`) by status, tier, or search keyword.
  - Instant export to **UTF-8 Excel CSV** (with BOM for `INR` formatting) or **Multi-Page A4 Landscape PDF Reports**.

---

## 💎 Residence Tiers &amp; Pricing

All base indicative prices and two-floor upgrade allocations are configurable directly via the protected Admin Console without touching source code. Dimensions, carpet areas, RERA IDs, and possession timelines remain builder-configurable (`Configurable` until supplied).

| Tier Code | Residence Title | Floor Allocation | Rooms | Indicative Starting Price | Booking Token |
| :--- | :--- | :--- | :---: | ---: | ---: |
| `1BHK` | **1 BHK Residence** | Tower Floors `F01 &ndash; F06` | 6 | `₹60,00,000` *(₹60 Lakh)* | `₹50,000` |
| `2BHK` | **2 BHK Residence** | Tower Floors `F07 &ndash; F14` | 7 | `₹1,50,00,000` *(₹1.50 Cr)* | `₹1,00,000` |
| `3BHK` | **3 BHK Residence** | Tower Floors `F15 &ndash; F20` | 8 | `₹2,60,00,000` *(₹2.60 Cr)* | `₹1,50,000` |
| `3BHK_DUPLEX` | **3 BHK Two-Floor Villa** | 2 Stacked Levels (`L1 + L2`) | 10 | `₹3,45,00,000` *(+₹85L Duplex)* | `₹2,00,000` |
| `4BHK` | **4 BHK Sky Estate** | Tower Floors `F21 &ndash; F24` | 9 | `₹4,80,00,000` *(₹4.80 Cr)* | `₹2,50,000` |
| `4BHK_DUPLEX` | **4 BHK Two-Floor Mansion** | 2 Stacked Levels (`L1 + L2`) | 12 | `₹6,40,00,000` *(+₹1.60 Cr Mansion)* | `₹3,50,000` |

---

## 🏗 System Architecture

```mermaid
flowchart LR
    U["Client Browser<br/>Next.js 16 · Liquid Glass UI"] --> T["3D & CAD Suite<br/>Three.js PBR + Vector Blueprints"]
    U --> P["PageTransitionProvider<br/>Architectural Picture-Zoom"]
    U --> A["Next.js Route Handlers<br/>HMAC Session + RBAC Guards"]
    A --> D{"Dual Persistence<br/>Auto-Selected via ENV"}
    D -- "Local / Demo Mode" --> SQ["ACID SQLite<br/>.data/real-estate.db (node:sqlite)"]
    D -- "Production Mode" --> SB["Supabase Stack<br/>PostgreSQL + RLS + Storage"]
    A --> RP["Razorpay / Demo HMAC Engine<br/>15-Min Locks + Idempotent Webhooks"]
    A --> PDF["Multi-Page PDF Engine<br/>Booking Bills + Dated Terms + CSV/PDF"]
    A --> EM["Resend Mailer &amp; Audit Log<br/>Transactional Alerts"]
```

<details>
<summary><strong>📂 Repository Layout Overview (Click to expand)</strong></summary>

```text
├── public/images/                  # Curated exterior, interior, courtyard & amenity photography
├── scripts/
│   └── bootstrap-admin.mjs         # Secure CLI tool to provision admin accounts in SQLite
├── supabase/migrations/
│   ├── 001_initial_schema.sql      # 18 relational tables, constraints & partial unique lock indexes
│   ├── 002_rls_and_bootstrap.sql   # Row-Level Security policies & residence-assets bucket rules
│   └── 003_seed_sample_data.sql    # Configurable project, tiers, amenities & media seeds
├── src/
│   ├── app/                        # Multi-page App Router pages & REST API endpoints
│   │   ├── residences/             # 6-tier comparison & interactive Engineering CAD drawings
│   │   ├── explorer/               # Interactive 3D Building Tower, 2-Floor Villas & Interiors
│   │   ├── amenities/              # Amenities, clubhouse & structural specs
│   │   ├── gallery/                # Visual perspective archive & fullscreen lightbox
│   │   ├── location/               # Verified sales gallery address, connectivity & site visits
│   │   ├── pre-book/               # 5-step lock, Razorpay checkout & PDF bill flow
│   │   ├── dashboard/              # Authenticated Customer Portal & receipt downloads
│   │   └── admin/                  # Hidden direct-access Operations & CMS Console
│   ├── components/
│   │   ├── three/                  # BuildingTowerCanvas, ApartmentDollhouseCanvas, ProceduralRoomMesh
│   │   ├── ui/FloorPlanSvg.tsx     # Engineering CAD drawing viewer (Blueprint & Vellum modes)
│   │   ├── layout/                 # Navbar, Footer & PageTransitionProvider (Zoom navigation)
│   │   ├── glass/                  # Strict Liquid Glass design system primitives
│   │   └── admin/ & dashboard/     # Operations workbench & customer account suites
│   └── lib/
│       ├── three/                  # layouts.ts (24 floors + duplex blueprints) & materials.ts (PBR)
│       ├── pdf/pdf-generator.ts    # Pure-TypeScript multi-page PDF invoice & report engine
│       ├── payments/razorpay.ts    # Order creation & constant-time HMAC signature validation
│       └── db/                     # Dual SQLite + Supabase repositories & domain mappers
└── tests/
    ├── api-integration-check.mjs   # Auth, webhook HMAC, lock & multi-page PDF verification
    └── e2e-browser-verify.mjs      # Headless Chromium WebGL + multi-page UI verification
```

</details>

---

## 🌐 Routes &amp; API Surface

### Public &amp; Protected Frontend Routes
| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Unobstructed arrival Hero + picture-zoom into Grand Main Hall (`#main-hall`), prices, address &amp; 3D previews |
| `/residences` | Public | All 6 residence categories, unit stock counters &amp; full Engineering CAD blueprints |
| `/explorer` | Public | WebGL 3D Sky Tower, Two-Floor Villa/Mansion cutaways, room walkthroughs &amp; Photoreal toggle |
| `/amenities` | Public | Clubhouse, swimming pool, gym, sky gardens &amp; construction specifications |
| `/gallery` | Public | Filterable architectural renders &amp; interior photography lightbox |
| `/location` | Public | Verified sales gallery address, corridor connectivity, site visit booking &amp; advisory form |
| `/pre-book` | Public / Customer | 5-step unit reservation, 15-min lock, Demo/Live Razorpay payment &amp; confirmation |
| `/dashboard` | Customer Session | Bookings, multi-page PDF invoices with dated Terms, refund tracking &amp; saved units |
| `/auth/*` | Public | Sign-in, registration, email verification, forgot-password &amp; reset workflows |
| `/admin` | Admin Role Only | Protected operations dashboard (never linked in public navbar or footer) |

<details>
<summary><strong>🔌 REST API Endpoints Summary (Click to expand)</strong></summary>

- **Public &amp; Engagement:** `GET /api/health`, `GET /api/public/catalog`, `POST /api/public/enquiries`, `POST /api/public/site-visits`
- **Authentication:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/verify`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- **Bookings, Payments &amp; PDFs:** `POST /api/bookings`, `POST /api/bookings/[id]/cancel`, `GET /api/bookings/[id]/receipt-pdf`, `POST /api/payments/create-order`, `POST /api/payments/demo-authorize`, `POST /api/payments/verify`, `POST /api/webhooks/razorpay`
- **Customer Portal:** `GET /api/customer/dashboard`, `POST /api/customer/saved`, `POST /api/customer/notifications/read`
- **Protected Admin Endpoints:** `GET /api/admin/overview`, `PATCH /api/admin/project`, `PATCH /api/admin/apartments`, `PATCH/POST /api/admin/units`, `PATCH /api/admin/rooms`, `POST /api/admin/amenities`, `POST /api/admin/media`, `PATCH /api/admin/bookings/[id]/status`, `PATCH /api/admin/leads`, `GET /api/admin/export`, `POST /api/admin/bootstrap`

</details>

---

## 🔒 Security &amp; FinTech Safeguards

- **Password Storage:** Salted `crypto.scryptSync` derivation paired with `crypto.timingSafeEqual` verification.
- **Session Integrity:** `HttpOnly` HMAC-SHA256 signed cookies validated server-side against `profiles` and `user_roles` (`customer` vs `admin` vs `sales_manager`).
- **Concurrency-Safe Unit Locks:** Transactional 15-minute reservation holds combined with a SQL partial unique index preventing double-booking of active units.
- **Zero-Trust Payment Confirmation:** Bookings never transition to `confirmed` from client callbacks; confirmation occurs only after server-side Razorpay / Demo HMAC signature verification and idempotent webhook processing.
- **Safe Demo Default:** `isLivePaymentEnabled` remains `false` out-of-the-box until the builder configures merchant keys, RERA registration details, and legal terms in `/admin`.

---

## 🚀 Quick Start

**Prerequisites:** Node.js `>= 22.5` (required for built-in `node:sqlite` local mode) and `npm`.

```bash
git clone https://github.com/SusmitChoudhury/The-Aurelia-Crown.git
cd The-Aurelia-Crown
cp .env.example .env.local
npm install
npm run dev
```

Visit **`http://localhost:3000`** in your browser. Zero external API keys are required to run full-stack in Local SQLite + Razorpay Demo Mode.

### Pre-Seeded Evaluation Accounts (Local / Demo Mode Only)
| Role | Email | Password | Portal Route |
| :--- | :--- | :--- | :--- |
| **Customer (Buyer)** | `buyer@edgelab.sample` | `BuyerDemo@2026` | `/auth/login` &rarr; `/dashboard` |
| **Administrator** | `admin@edgelab.sample` | `AdminDemo@2026` | `/admin` *(Direct URL only)* |

> **Provision Custom Admin (CLI or Protected API):**
> ```bash
> node scripts/bootstrap-admin.mjs --email=director@builder.com --password="StrongPassword!2026" --name="Project Director"
> ```

---

## 🛠 Deployment &amp; Verification

### Quality &amp; End-to-End Verification Suite
```bash
npx tsc --noEmit                      # Zero TypeScript errors
npm run lint                          # ESLint strict pass
npm run build                         # Production Turbopack build (37 routes)
node tests/api-integration-check.mjs  # Auth, webhook HMAC, lock & multi-page PDF check
node tests/e2e-browser-verify.mjs     # Headless Chromium WebGL & full user-flow E2E
```

### Vercel + Supabase Production Checklist
1. Push repository to GitHub and import into **Vercel**.
2. Run the SQL migrations (`supabase/migrations/001_initial_schema.sql`, `002_rls_and_bootstrap.sql`, `003_seed_sample_data.sql`) in **Supabase SQL Editor**.
3. Configure environment variables from [`.env.example`](./.env.example) (`APP_SESSION_SECRET`, `ADMIN_BOOTSTRAP_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`).
4. In `/admin -> Project CMS & Residences`, populate verified legal builder name, site address, state RERA ID, possession schedule, verified floor inventory, custom 2D floor plans, and `.glb`/`.gltf` models prior to enabling live payments.

---

<div align="center">

**Built with Precision &bull; Dark Liquid Glass &amp; Real-Time Architectural Systems**

Licensed under the [MIT License](./LICENSE).

</div>

![c:\Users\choud\AppData\Local\Packages\5319275A.WhatsAppDesktop_cv1g1gvanyjgm\LocalState\sessions\982EADA31B467CF73D6D1888BEA65A8C27761697\transfers\2026-48\WhatsApp Image 2026-11-30 at 1.29.04 PM.jpeg](<WhatsApp Image 2026-11-30 at 1.29.04 PM.jpeg>)# Luxury Real Estate 3D Explorer & Pre-Booking Platform

**Sample Product Showcase built by EdgeLab** (`luxury-real-estate-sample`)

A full-stack luxury real estate sales, interactive 3D apartment exploration, online pre-booking, Razorpay settlement, customer portal, and builder CMS/admin platform featuring a **strict dark-charcoal & champagne-gold Liquid Glass UI**.

---

## Key Architecture & Safety Guarantees

1. **Configurable Builder & Project Identity (`src/lib/db/` + `/admin`)**:
   - Builder Name, Project Name, Logo (`image/svg/png` upload or built-in crest), Location, Connectivity, RERA Registration Number, Possession Date, Construction Specifications, Amenities, Unit Inventory, and Booking Terms are all editable via `/admin` without touching code.
   - Only approved indicative starting prices (`1 BHK ₹60,00,000`, `2 BHK ₹1,50,00,000`, `3 BHK ₹2,60,00,000`, `4 BHK ₹4,80,00,000`) are pre-configured. Carpet area, room dimensions, RERA numbers, possession dates, and unit availability remain `Configurable` / explicitly flagged `DEMO UNIT` until supplied by the builder.
2. **Interactive 3D Dollhouse & Modular GLB Engine (Three.js + R3F + Drei)**:
   - Interactive rotatable, zoomable, pannable 3D cutaway models for **1 BHK, 2 BHK, 3 BHK, and 4 BHK** (`Perspective Dollhouse`, `Top-Down Plan`, `Inside Room View`, `Reset Camera`, and mobile pinch/drag touch gestures).
   - Clickable rooms (`Living room`, `Dining area`, `Kitchen`, `Master bedroom`, `Other bedrooms`, `Bathrooms`, `Balcony / Plunge Terrace`) with smooth camera gliding, champagne highlighting, previous/next stepper, and synced 2D schematic SVG plans.
   - Modular `<ModularGltfLoader />`: upload custom `.glb`/`.gltf` architectural models per apartment tier in `/admin`; falls back seamlessly to procedural cutaway models when no `.glb` URL is configured.
3. **Dual Database Engine (`Local ACID SQLite` + `Supabase PostgreSQL`)**:
   - Automatically runs against local ACID SQLite (`node:sqlite` at `.data/real-estate.db`) when Supabase keys are unset so the entire application, auth, bookings, payments, dashboards, and admin CMS work out-of-the-box.
   - Switchable to **Supabase PostgreSQL + Supabase Auth + Supabase Storage** cleanly via `.env` plus `supabase/migrations/001_initial_schema.sql`, `002_rls_and_bootstrap.sql`, and `003_seed_sample_data.sql`.
4. **Security, Pre-Booking Locks & Razorpay Demo Mode**:
   - Passwords hashed with salted `crypto.scryptSync` and verified via `crypto.timingSafeEqual`.
   - HTTP-only HMAC-SHA256 signed sessions validated server-side against `profiles` and `user_roles`.
   - Transactional 15-minute inventory lock on unit reservation + partial unique SQL index preventing duplicate active unit bookings.
   - Live payments stay **disabled by default** (`isLivePaymentEnabled = false`). Demo Payment Mode creates server-side `order_demo_...` orders and verifies HMAC-SHA256 signatures server-side before confirming bookings or issuing `ELR-RCPT-...` receipts.

---

## Local Development Quick Start

```bash
cd luxury-real-estate-sample
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

### Pre-Seeded Evaluation Accounts (Demo Mode Only)
- **Demo Customer:** `buyer@edgelab.sample` / `BuyerDemo@2026` (one-click Fill button on `/auth/login`)
- **Demo Admin:** `admin@edgelab.sample` / `AdminDemo@2026` (never displayed in public UI; rotate or create custom admins using the bootstrap procedure below)

---

## Setup & Configuration Guides

### 1. Environment Variables (`.env.local` / Vercel Project Settings)
See [`.env.example`](./.env.example):
- `APP_SESSION_SECRET` — Strong 32+ byte random string for HTTP-only session HMAC signing.
- `ADMIN_BOOTSTRAP_SECRET` — Strong secret required by `/api/admin/bootstrap`.
- `NEXT_PUBLIC_BUILDER_NAME`, `NEXT_PUBLIC_PROJECT_NAME`, `NEXT_PUBLIC_PROJECT_LOCATION` — Optional initial identity overrides.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Enable production Supabase PostgreSQL, Auth & Storage (`SUPABASE_SERVICE_ROLE_KEY` is strictly server-only).
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` — Razorpay API credentials (`NEXT_PUBLIC_DEMO_PAYMENT_MODE=true` keeps live payments safely off until builder sign-off).
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL` — Resend transactional emails.

### 2. Supabase Database Setup
Run the SQL files in order inside your Supabase SQL Editor or via `supabase db push`:
1. `supabase/migrations/001_initial_schema.sql` — All 18 core tables (`profiles`, `user_roles`, `projects`, `apartment_types`, `apartment_units`, `apartment_models`, `apartment_images`, `rooms`, `amenities`, `bookings`, `booking_items`, `payments`, `refunds`, `enquiries`, `site_visit_requests`, `saved_apartments`, `notifications`, `admin_audit_logs`) with UUID keys, constraints, and indexes.
2. `supabase/migrations/002_rls_and_bootstrap.sql` — Auth profile provisioning trigger (`customer` role only), Row Level Security policies, and `residence-assets` public Storage bucket with admin write policies.
3. `supabase/migrations/003_seed_sample_data.sql` — Configurable sample project, 4 BHK categories, demo units, core amenities, and architectural media.

### 3. Secure Administrator Bootstrap (No Public Admin Registration)
- **CLI (Local SQLite):**
  ```bash
  node scripts/bootstrap-admin.mjs --email=director@builder.com --password="StrongPassword!2026" --name="Project Director"
  ```
- **API Bootstrap (Protected by `x-bootstrap-secret`):**
  ```bash
  curl -X POST http://localhost:3000/api/admin/bootstrap \
    -H "Content-Type: application/json" \
    -H "x-bootstrap-secret: YOUR_ADMIN_BOOTSTRAP_SECRET" \
    -d '{"fullName":"Project Director","email":"director@builder.com","password":"StrongPassword!2026"}'
  ```
- **Supabase Production:** Create the user in Supabase Auth Dashboard, then insert their UUID into `public.user_roles (user_id, role)` with `'admin'`.

### 4. Razorpay Payment & Webhook Configuration
- Create a Razorpay Test/Live key pair and set `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- Configure Razorpay Webhook endpoint pointing to `https://your-domain.vercel.app/api/webhooks/razorpay` subscribing to `payment.captured`, `payment.failed`, and `refund.processed` with `RAZORPAY_WEBHOOK_SECRET`.
- Toggle **"Enable Live Razorpay Gateway"** in `/admin -> Project CMS` **only after** builder RERA registration, unit pricing, and legal booking terms are finalized.

### 5. Vercel Deployment
1. Push repository to GitHub/GitLab and import into Vercel (`Root Directory: luxury-real-estate-sample`).
2. Note: For serverless production hosting (Vercel), **Supabase environment variables are required** because serverless functions do not share persistent local `.data/real-estate.db` filesystem writes across invocations.
3. Add all `.env.example` variables in Vercel Project Settings -> Environment Variables and deploy.

---

## Remaining Builder Assets & Credentials Checklist
Before switching from Showcase Demo Mode to live commercial launch:
- [ ] Supply legal Builder Name, Project Name, Brand Logo SVG/PNG, verified Site Address, and Geo-Coordinates.
- [ ] Enter verified State RERA Registration Number, Possession Timeline, Legal Booking Terms, and approved Token Fee per apartment tier.
- [ ] Replace `DEMO-*` unit slots with verified tower floor inventory & pricing, or archive demo slots in `/admin -> Residences & 3D`.
- [ ] Upload official architectural 2D floor plan PDFs/PNGs and `.glb` / `.gltf` 3D residence models per BHK tier.
- [ ] Provision production Supabase (`URL`, `ANON_KEY`, `SERVICE_ROLE_KEY`), Razorpay merchant keys (`KEY_ID`, `KEY_SECRET`, `WEBHOOK_SECRET`), and Resend domain key (`RESEND_API_KEY`).

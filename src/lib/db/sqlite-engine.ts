import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { APARTMENT_3D_BLUEPRINTS, TOWER_FLOORS } from "@/lib/three/layouts";
import { hashPassword } from "@/lib/auth/session";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "real-estate.db");

declare global {
  var __elrSqliteDb: DatabaseSyncType | undefined;
  var __elrSqliteReady: boolean | undefined;
}

export const DEFAULT_PROJECT_ID = "11111111-1111-4111-8111-111111111111";

const APARTMENT_SEEDS = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    code: "1BHK" as const,
    slug: "1-bhk",
    name: "1 BHK Residence",
    tagline: "Private twilight pied-à-terre engineered for serene solo or couple living.",
    description:
      "Indicative 1 BHK floor configuration uniting an open-plan living salon, sculpted dining alcove, modular culinary bay, private master bedroom suite, bath sanctuary, and sky balcony.",
    startingPriceInr: 6000000,
    bookingAmountInr: 50000,
    bathroomsCount: 1,
    balconiesCount: 1,
    sortOrder: 1,
    demoUnits: [
      { code: "DEMO-1BHK-01", price: 6000000 },
      { code: "DEMO-1BHK-02", price: 6250000 },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    code: "2BHK" as const,
    slug: "2-bhk",
    name: "2 BHK Residence",
    tagline: "Dual-aspect modern layout balancing generous entertaining with quiet family quarters.",
    description:
      "Indicative 2 BHK configuration featuring corner living salon opening onto a terrace balcony, formal dining alcove, L-counter culinary studio, primary suite, guest bedroom, and twin baths.",
    startingPriceInr: 15000000,
    bookingAmountInr: 100000,
    bathroomsCount: 2,
    balconiesCount: 1,
    sortOrder: 2,
    demoUnits: [
      { code: "DEMO-2BHK-01", price: 15000000 },
      { code: "DEMO-2BHK-02", price: 15600000 },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    code: "3BHK" as const,
    slug: "3-bhk",
    name: "3 BHK Residence",
    tagline: "Expansive gallery-style residence wrapped by an architectural skyline promenade deck.",
    description:
      "Indicative 3 BHK residence uniting grand living lounge, eight-seat dining salon, dry & wet culinary zoning, primary wing, two additional suites, three baths, and wrap-around balcony.",
    startingPriceInr: 26000000,
    bookingAmountInr: 150000,
    bathroomsCount: 3,
    balconiesCount: 2,
    sortOrder: 3,
    demoUnits: [
      { code: "DEMO-3BHK-01", price: 26000000 },
      { code: "DEMO-3BHK-02", price: 26900000 },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    code: "3BHK_DUPLEX" as const,
    slug: "3-bhk-two-floor-villa",
    name: "3 BHK Two-Floor Villa",
    tagline:
      "Two-level independent architectural villa with internal floating oak staircase & courtyard deck (+₹85 Lakh duplex upgrade).",
    description:
      "Two-floor 3 BHK duplex configuration spanning Ground Entertaining Level (Living Salon, Courtyard Dining, Show Kitchen, Guest Bedroom & Bath) connected by a sculptural timber staircase to the Upper Private Sanctuary (Master Suite, Family Lounge, Suite II, Spa Bath & Sky Terrace).",
    startingPriceInr: 34500000,
    bookingAmountInr: 200000,
    bathroomsCount: 4,
    balconiesCount: 2,
    sortOrder: 4,
    demoUnits: [
      { code: "VILLA-3F-01", price: 34500000 },
      { code: "VILLA-3F-02", price: 35400000 },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    code: "4BHK" as const,
    slug: "4-bhk",
    name: "4 BHK Sky Estate",
    tagline: "Signature crown floor plan crafted for panoramic sunset entertaining and multi-wing privacy.",
    description:
      "Indicative 4 BHK sky estate showcasing expansive grand salon, ten-guest banquet dining hall, dark marble island show kitchen, four private suites, luxury spa baths, and private sunset plunge deck.",
    startingPriceInr: 48000000,
    bookingAmountInr: 250000,
    bathroomsCount: 4,
    balconiesCount: 2,
    sortOrder: 5,
    demoUnits: [
      { code: "DEMO-4BHK-01", price: 48000000 },
      { code: "DEMO-4BHK-02", price: 49500000 },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    code: "4BHK_DUPLEX" as const,
    slug: "4-bhk-two-floor-mansion",
    name: "4 BHK Two-Floor Mansion",
    tagline:
      "Signature two-story luxury mansion estate featuring private motor court, plunge pool & upper pergola deck (+₹1.60 Cr mansion upgrade).",
    description:
      "Flagship two-floor 4 BHK architectural mansion uniting Ground Level Double Salon, Banquet Dining, Chef Show Kitchen, Downstairs Suite & Pool Courtyard with Upper Level Master Wing, Cinema Lounge, Suites II & III, Twin-Vanity Spa & Rooftop Sky Deck.",
    startingPriceInr: 64000000,
    bookingAmountInr: 350000,
    bathroomsCount: 5,
    balconiesCount: 3,
    sortOrder: 6,
    demoUnits: [
      { code: "MANSION-4F-01", price: 64000000 },
      { code: "MANSION-4F-02", price: 66200000 },
    ],
  },
];

function createSchemaAndSeed(db: DatabaseSyncType) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      city TEXT,
      address TEXT,
      pan_masked TEXT,
      avatar_url TEXT,
      email_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS auth_credentials (
      user_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS verification_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      purpose TEXT NOT NULL CHECK (purpose IN ('email_verify', 'password_reset')),
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('customer', 'admin', 'sales_manager')),
      granted_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, role)
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      builder_name TEXT NOT NULL,
      project_name TEXT NOT NULL,
      tagline TEXT,
      logo_url TEXT,
      location_label TEXT NOT NULL,
      address TEXT,
      latitude REAL,
      longitude REAL,
      connectivity_json TEXT NOT NULL DEFAULT '[]',
      rera_number TEXT,
      possession_date TEXT,
      construction_specs_json TEXT NOT NULL DEFAULT '[]',
      booking_terms TEXT NOT NULL,
      contact_phone TEXT,
      contact_whatsapp TEXT,
      contact_email TEXT,
      is_live_payment_enabled INTEGER NOT NULL DEFAULT 0,
      show_demo_inventory INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS apartment_types (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      code TEXT NOT NULL CHECK (code IN ('1BHK', '2BHK', '3BHK', '4BHK', '3BHK_DUPLEX', '4BHK_DUPLEX')),
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT,
      description TEXT,
      starting_price_inr INTEGER NOT NULL CHECK (starting_price_inr > 0),
      booking_amount_inr INTEGER CHECK (booking_amount_inr IS NULL OR booking_amount_inr > 0),
      carpet_area_label TEXT,
      builtup_area_label TEXT,
      dimensions_label TEXT,
      floor_range_label TEXT,
      bathrooms_count INTEGER NOT NULL DEFAULT 1,
      balconies_count INTEGER NOT NULL DEFAULT 1,
      specs_json TEXT NOT NULL DEFAULT '{}',
      floor_plan_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS apartment_units (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      apartment_type_id TEXT NOT NULL REFERENCES apartment_types(id) ON DELETE CASCADE,
      unit_code TEXT NOT NULL,
      tower_label TEXT,
      floor_number_label TEXT,
      facing TEXT,
      listed_price_inr INTEGER CHECK (listed_price_inr IS NULL OR listed_price_inr > 0),
      booking_amount_inr INTEGER CHECK (booking_amount_inr IS NULL OR booking_amount_inr > 0),
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'locked', 'booked', 'sold', 'hold', 'archived')),
      is_demo_unit INTEGER NOT NULL DEFAULT 1,
      locked_by_user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      locked_until TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (project_id, unit_code)
    );

    CREATE TABLE IF NOT EXISTS apartment_models (
      id TEXT PRIMARY KEY,
      apartment_type_id TEXT NOT NULL REFERENCES apartment_types(id) ON DELETE CASCADE,
      model_name TEXT NOT NULL,
      format TEXT NOT NULL DEFAULT 'procedural' CHECK (format IN ('glb', 'gltf', 'procedural')),
      model_url TEXT,
      camera_preset_json TEXT NOT NULL DEFAULT '{}',
      version INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS apartment_images (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      apartment_type_id TEXT REFERENCES apartment_types(id) ON DELETE SET NULL,
      category TEXT NOT NULL CHECK (category IN ('exterior', 'interior', 'amenity', 'lifestyle', 'floorplan')),
      title TEXT NOT NULL,
      caption TEXT,
      image_url TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      apartment_type_id TEXT NOT NULL REFERENCES apartment_types(id) ON DELETE CASCADE,
      room_key TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('living', 'kitchen', 'master_bedroom', 'bedroom', 'bathroom', 'balcony', 'dining')),
      dimensions_label TEXT,
      area_label TEXT,
      description TEXT,
      highlights_json TEXT NOT NULL DEFAULT '[]',
      camera_position_json TEXT NOT NULL DEFAULT '[]',
      camera_target_json TEXT NOT NULL DEFAULT '[]',
      interior_image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (apartment_type_id, room_key)
    );

    CREATE TABLE IF NOT EXISTS amenities (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      category TEXT NOT NULL CHECK (category IN ('pool', 'clubhouse', 'fitness', 'gardens', 'sports', 'concierge', 'custom')),
      title TEXT NOT NULL,
      subtitle TEXT,
      description TEXT,
      image_url TEXT,
      is_builder_supplied INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_reference TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
      apartment_type_id TEXT NOT NULL REFERENCES apartment_types(id) ON DELETE RESTRICT,
      apartment_unit_id TEXT REFERENCES apartment_units(id) ON DELETE SET NULL,
      applicant_name TEXT NOT NULL,
      applicant_email TEXT NOT NULL,
      applicant_phone TEXT NOT NULL,
      co_applicant_name TEXT,
      address TEXT,
      notes TEXT,
      terms_accepted INTEGER NOT NULL DEFAULT 0,
      terms_accepted_at TEXT,
      booking_amount_inr INTEGER NOT NULL CHECK (booking_amount_inr > 0),
      indicative_unit_price_inr INTEGER NOT NULL CHECK (indicative_unit_price_inr > 0),
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
        'draft',
        'pending_payment',
        'payment_verification_pending',
        'confirmed',
        'failed',
        'cancelled',
        'refund_requested',
        'refunded'
      )),
      is_demo_booking INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_active_unit_unique
      ON bookings(apartment_unit_id)
      WHERE apartment_unit_id IS NOT NULL
        AND status IN ('pending_payment', 'payment_verification_pending', 'confirmed');

    CREATE TABLE IF NOT EXISTS booking_items (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      label TEXT NOT NULL,
      amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
      provider TEXT NOT NULL CHECK (provider IN ('razorpay', 'razorpay_demo')),
      razorpay_order_id TEXT NOT NULL UNIQUE,
      razorpay_payment_id TEXT UNIQUE,
      razorpay_signature TEXT,
      amount_inr INTEGER NOT NULL CHECK (amount_inr > 0),
      currency TEXT NOT NULL DEFAULT 'INR',
      method TEXT,
      status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'authorized', 'captured', 'verified', 'failed', 'refunded')),
      is_demo INTEGER NOT NULL DEFAULT 1,
      webhook_event_id TEXT UNIQUE,
      receipt_number TEXT UNIQUE,
      raw_payload_json TEXT NOT NULL DEFAULT '{}',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS refunds (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
      razorpay_refund_id TEXT UNIQUE,
      amount_inr INTEGER NOT NULL CHECK (amount_inr > 0),
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'processing', 'processed', 'rejected')),
      processed_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      processed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      apartment_type_id TEXT REFERENCES apartment_types(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      preferred_channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_channel IN ('whatsapp', 'phone', 'email')),
      message TEXT,
      source_page TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_visit_requests (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      apartment_type_id TEXT REFERENCES apartment_types(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      visitors_count INTEGER NOT NULL DEFAULT 2,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'rescheduled', 'completed', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS saved_apartments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      apartment_type_id TEXT NOT NULL REFERENCES apartment_types(id) ON DELETE CASCADE,
      apartment_unit_id TEXT REFERENCES apartment_units(id) ON DELETE SET NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, apartment_type_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      audience TEXT NOT NULL DEFAULT 'customer' CHECK (audience IN ('customer', 'admin')),
      channel TEXT NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email')),
      event_type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      email_to TEXT,
      email_status TEXT DEFAULT 'demo_captured',
      metadata_json TEXT NOT NULL DEFAULT '{}',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity_table TEXT NOT NULL,
      entity_id TEXT,
      before_json TEXT,
      after_json TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const existingProject = db
    .prepare("SELECT id FROM projects WHERE id = ?")
    .get(DEFAULT_PROJECT_ID);

  if (existingProject) {
    return;
  }

  const builderName =
    process.env.NEXT_PUBLIC_BUILDER_NAME || "EdgeLab Realty Architecture";
  const projectName = process.env.NEXT_PUBLIC_PROJECT_NAME || "The Aurelia Crown";
  const locationLabel =
    process.env.NEXT_PUBLIC_PROJECT_LOCATION || "Bayfront Twilight Promenade";

  db.prepare(`
    INSERT INTO projects (
      id, slug, builder_name, project_name, tagline, location_label, address,
      connectivity_json, rera_number, possession_date, construction_specs_json,
      booking_terms, contact_phone, contact_whatsapp, contact_email,
      is_live_payment_enabled, show_demo_inventory, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, ?, 0, 1, 1)
  `).run(
    DEFAULT_PROJECT_ID,
    "flagship-residences",
    builderName,
    projectName,
    "Warm oak interiors, sculptural stone, and floor-to-ceiling twilight horizons — explore every floor and room in live 3D before reserving online.",
    locationLabel,
    "The Aurelia Crown Sales Gallery, Plot 14, Bayfront Twilight Promenade, Sector 18, Financial District (Editable in Admin CMS)",
    JSON.stringify([
      {
        label: "Central Business & Financial District",
        detail: "Direct express corridor access (exact drive metrics editable in Admin CMS)",
      },
      {
        label: "International Airport Terminal",
        detail: "Seamless coastal highway connectivity (configurable in Admin CMS)",
      },
      {
        label: "Marina, Fine Dining & International Schools",
        detail: "Curated neighborhood concierge destinations editable in Admin CMS",
      },
    ]),
    JSON.stringify([
      { category: "Tower Elevation", value: "24 Residential Sky Levels • 4 Tier Configurations" },
      { category: "Interior Palette", value: "Warm Honey Oak, Travertine Stone & Cream Bouclé" },
      { category: "Glazing & Acoustics", value: "Floor-to-ceiling insulated champagne bronze mullions" },
      { category: "Compliance & Possession", value: "Configurable via Builder Admin CMS" },
    ]),
    "PRE-BOOKING & EVALUATION TERMS: Priority reservations lock your selected residence for 15 minutes with server-verified cryptographic order settlement. Live gateway charges remain disabled until the builder authorizes merchant credentials, final RERA disclosures, and allotment agreements.",
    "",
    "",
    "concierge@aurelia-crown.example"
  );

  const insertType = db.prepare(`
    INSERT INTO apartment_types (
      id, project_id, code, slug, name, tagline, description,
      starting_price_inr, booking_amount_inr, bathrooms_count, balconies_count, specs_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertModel = db.prepare(`
    INSERT INTO apartment_models (id, apartment_type_id, model_name, format, model_url, camera_preset_json)
    VALUES (?, ?, ?, 'procedural', NULL, ?)
  `);

  const insertRoom = db.prepare(`
    INSERT INTO rooms (
      id, apartment_type_id, room_key, name, category, dimensions_label, area_label,
      description, highlights_json, camera_position_json, camera_target_json, interior_image_url, sort_order
    ) VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, ?, ?)
  `);

  const insertUnit = db.prepare(`
    INSERT INTO apartment_units (
      id, project_id, apartment_type_id, unit_code, tower_label, floor_number_label,
      facing, listed_price_inr, booking_amount_inr, status, is_demo_unit, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  for (const seed of APARTMENT_SEEDS) {
    insertType.run(
      seed.id,
      DEFAULT_PROJECT_ID,
      seed.code,
      seed.slug,
      seed.name,
      seed.tagline,
      seed.description,
      seed.startingPriceInr,
      seed.bookingAmountInr,
      seed.bathroomsCount,
      seed.balconiesCount,
      JSON.stringify({
        indicativeNote: `Starting ₹${seed.startingPriceInr.toLocaleString("en-IN")} (configurable). Exact dimensions & carpet area editable by builder.`,
      }),
      seed.sortOrder
    );

    const bp = APARTMENT_3D_BLUEPRINTS[seed.code];
    insertModel.run(
      crypto.randomUUID(),
      seed.id,
      `${seed.name} 3D Dollhouse`,
      JSON.stringify({
        perspectivePos: bp.perspectivePos,
        topDownPos: bp.topDownPos,
        target: bp.target,
      })
    );

    bp.rooms.forEach((room, idx) => {
      insertRoom.run(
        crypto.randomUUID(),
        seed.id,
        room.roomKey,
        room.name,
        room.category,
        room.description,
        JSON.stringify(room.highlights),
        JSON.stringify(room.cameraPosition),
        JSON.stringify(room.cameraTarget),
        room.interiorImageUrl,
        idx + 1
      );
    });
  }

  // Seed comprehensive 24-floor tower unit matrix mapped to each BHK tier
  const typeByCode = new Map(APARTMENT_SEEDS.map((s) => [s.code, s]));
  const holdSet = new Set(["0402", "1001", "1702"]);
  const bookedSet = new Set(["0501", "1102", "1901", "2201"]);

  for (const floorMeta of TOWER_FLOORS) {
    const seed = typeByCode.get(floorMeta.code)!;
    const fStr = String(floorMeta.floor).padStart(2, "0");
    for (let uIdx = 1; uIdx <= floorMeta.unitsPerFloor; uIdx++) {
      const unitNum = `${fStr}0${uIdx}`;
      const unitCode = `RES-${unitNum}`;
      const floorPremium = (floorMeta.floor - 1) * 150000;
      const listedPrice = seed.startingPriceInr + floorPremium + (uIdx === 2 ? 250000 : 0);
      const status = bookedSet.has(unitNum)
        ? "booked"
        : holdSet.has(unitNum)
        ? "hold"
        : "available";

      insertUnit.run(
        crypto.randomUUID(),
        DEFAULT_PROJECT_ID,
        seed.id,
        unitCode,
        floorMeta.wingLabel,
        `Floor ${fStr}`,
        uIdx === 1 ? "Sunset Horizon Facing" : "Marina Courtyard Facing",
        listedPrice,
        seed.bookingAmountInr,
        status,
        `Sample floor plan showcase residence on Floor ${fStr}`
      );
    }
  }

  // Seed Two-Floor 3 BHK Villa & Two-Floor 4 BHK Mansion standalone building estates (with extra duplex pricing)
  const duplexUnits: Array<{
    code: "3BHK_DUPLEX" | "4BHK_DUPLEX";
    unitCode: string;
    towerLabel: string;
    floorLabel: string;
    facing: string;
    price: number;
    status: "available" | "hold";
    note: string;
  }> = [
    {
      code: "3BHK_DUPLEX",
      unitCode: "VILLA-3F-01",
      towerLabel: "Courtyard Villa Row",
      floorLabel: "2 Floors (L1 + L2)",
      facing: "East Courtyard & Oak Garden",
      price: 34500000,
      status: "available",
      note: "Two-floor 3 BHK Duplex Villa (+₹85 Lakh over standard 3 BHK) with private paved driveway.",
    },
    {
      code: "3BHK_DUPLEX",
      unitCode: "VILLA-3F-02",
      towerLabel: "Courtyard Villa Row",
      floorLabel: "2 Floors (L1 + L2)",
      facing: "Corner Bougainvillea Park",
      price: 35600000,
      status: "available",
      note: "Corner two-floor 3 BHK Duplex Villa with extended L2 sky terrace.",
    },
    {
      code: "3BHK_DUPLEX",
      unitCode: "VILLA-3F-03",
      towerLabel: "Courtyard Villa Row",
      floorLabel: "2 Floors (L1 + L2)",
      facing: "West Twilight Promenade",
      price: 36200000,
      status: "hold",
      note: "Priority reservation hold on two-floor 3 BHK Villa.",
    },
    {
      code: "4BHK_DUPLEX",
      unitCode: "MANSION-4F-01",
      towerLabel: "Royal Duplex Enclave",
      floorLabel: "2 Floors (L1 + L2)",
      facing: "Private Plunge Pool Court",
      price: 64000000,
      status: "available",
      note: "Flagship two-floor 4 BHK Duplex Mansion (+₹1.60 Cr over standard 4 BHK) with private plunge pool court.",
    },
    {
      code: "4BHK_DUPLEX",
      unitCode: "MANSION-4F-02",
      towerLabel: "Royal Duplex Enclave",
      floorLabel: "2 Floors (L1 + L2)",
      facing: "Botanical Lagoon Corner",
      price: 66800000,
      status: "available",
      note: "Double-lot corner two-floor 4 BHK Mansion with panoramic upper pergola terrace.",
    },
  ];

  for (const du of duplexUnits) {
    const seed = typeByCode.get(du.code)!;
    insertUnit.run(
      crypto.randomUUID(),
      DEFAULT_PROJECT_ID,
      seed.id,
      du.unitCode,
      du.towerLabel,
      du.floorLabel,
      du.facing,
      du.price,
      seed.bookingAmountInr,
      du.status,
      du.note
    );
  }

  const amenitySeeds = [
    {
      cat: "pool",
      title: "Swimming Pool",
      subtitle: "Podium Infinity Edge & Deck Lounge",
      desc: "Heated sky-edge swimming pool and submerged seating cabanas (final specifications supplied by builder).",
      img: "/images/amenities-club.jpg",
      order: 1,
    },
    {
      cat: "clubhouse",
      title: "Clubhouse",
      subtitle: "Glass Resident Salon & Private Concierge",
      desc: "Residents-only architectural glass clubhouse curated for private gatherings, dining, and lounge evenings.",
      img: "/images/arrival-lobby.jpg",
      order: 2,
    },
    {
      cat: "fitness",
      title: "Gym",
      subtitle: "Private Training & Wellness Pavilion",
      desc: "Dedicated strength, functional movement, and serene recovery spaces overlooking evening botanical courts.",
      img: "/images/wellness-gym.jpg",
      order: 3,
    },
    {
      cat: "gardens",
      title: "Gardens",
      subtitle: "Landscaped Podium Walks & Reflecting Courts",
      desc: "Shaded stone promenades, olive groves, and calm evening water courts across the residential podium.",
      img: "/images/sky-gardens.jpg",
      order: 4,
    },
    {
      cat: "sports",
      title: "Sports Facilities",
      subtitle: "Configurable Recreation Courts",
      desc: "Provision for indoor & outdoor resident court amenities; finalized sporting facilities editable via Admin CMS.",
      img: "/images/hero-tower.jpg",
      order: 5,
    },
  ];

  const insertAmenity = db.prepare(`
    INSERT INTO amenities (id, project_id, category, title, subtitle, description, image_url, is_builder_supplied, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `);
  for (const a of amenitySeeds) {
    insertAmenity.run(
      crypto.randomUUID(),
      DEFAULT_PROJECT_ID,
      a.cat,
      a.title,
      a.subtitle,
      a.desc,
      a.img,
      a.order
    );
  }

  const gallerySeeds = [
    {
      cat: "exterior",
      title: "Twilight Tower Elevation",
      caption: "Sculpted bronze vertical fins and warm interior illumination across full-height curtain walls.",
      url: "/images/hero-tower.jpg",
      featured: 1,
    },
    {
      cat: "exterior",
      title: "Crown Silhouette & Driveway Podium",
      caption: "Architectural perspective showcasing landscaped arrival court and illuminated crown.",
      url: "/images/hero-tower-crown.jpg",
      featured: 0,
    },
    {
      cat: "interior",
      title: "Panoramic Living Salon",
      caption: "Golden-hour twilight living volume with slim bronze frames and wide engineered oak floors.",
      url: "/images/living-penthouse.jpg",
      featured: 1,
    },
    {
      cat: "interior",
      title: "Master Bedroom Sanctuary",
      caption: "Honed travertine feature wall, warm concealed cove light, and smoky glass wardrobe doors.",
      url: "/images/master-suite.jpg",
      featured: 1,
    },
    {
      cat: "interior",
      title: "Show Kitchen & Banquet Island",
      caption: "Monolithic veined dark stone island paired with brushed champagne fixtures.",
      url: "/images/kitchen-dining.jpg",
      featured: 0,
    },
    {
      cat: "amenity",
      title: "Infinity Pool & Clubhouse Pavilion",
      caption: "Calm reflecting edge water and glowing glass pavilion at dusk.",
      url: "/images/amenities-club.jpg",
      featured: 1,
    },
    {
      cat: "lifestyle",
      title: "Double-Height Arrival Lobby",
      caption: "Fluted dark bronze piers, warm alabaster chandelier, and private concierge reception.",
      url: "/images/arrival-lobby.jpg",
      featured: 0,
    },
    {
      cat: "lifestyle",
      title: "Botanical Podium Promenade",
      caption: "Evening stone walkways and private outdoor lounge terraces.",
      url: "/images/sky-gardens.jpg",
      featured: 0,
    },
  ];

  const insertGallery = db.prepare(`
    INSERT INTO apartment_images (id, project_id, category, title, caption, image_url, is_featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  gallerySeeds.forEach((g, idx) => {
    insertGallery.run(
      crypto.randomUUID(),
      DEFAULT_PROJECT_ID,
      g.cat,
      g.title,
      g.caption,
      g.url,
      g.featured,
      idx + 1
    );
  });

  // Seed 1 sample customer & 1 bootstrap demo admin for instant evaluation/testing
  const demoCustomerId = "aaaa1111-1111-4111-8111-111111111111";
  const demoAdminId = "bbbb2222-2222-4222-8222-222222222222";

  db.prepare(`
    INSERT INTO profiles (id, full_name, email, phone, city, email_verified)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(demoCustomerId, "Aarav Mehta (Demo Buyer)", "buyer@edgelab.sample", "+91 98000 11223", "Mumbai");
  db.prepare(`INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)`).run(
    demoCustomerId,
    hashPassword("BuyerDemo@2026")
  );
  db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'customer')`).run(
    crypto.randomUUID(),
    demoCustomerId
  );

  db.prepare(`
    INSERT INTO profiles (id, full_name, email, phone, city, email_verified)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(demoAdminId, "Platform Administrator", "admin@edgelab.sample", "", "HQ");
  db.prepare(`INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)`).run(
    demoAdminId,
    hashPassword("AdminDemo@2026")
  );
  db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin')`).run(
    crypto.randomUUID(),
    demoAdminId
  );

  // Seed one saved apartment and welcome notification for the demo buyer
  db.prepare(`
    INSERT INTO saved_apartments (id, user_id, apartment_type_id, notes)
    VALUES (?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    demoCustomerId,
    "22222222-2222-4222-8222-222222222202",
    "Evaluating 2 BHK corner sunset orientation"
  );

  db.prepare(`
    INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
    VALUES (?, ?, 'customer', 'in_app', 'welcome', ?, ?, ?, 'demo_captured')
  `).run(
    crypto.randomUUID(),
    demoCustomerId,
    "Welcome to Private Digital Concierge",
    "Your residence portal is active in Demo Evaluation Mode. Explore interactive 3D layouts and test the full pre-booking & Razorpay demo workflow.",
    "buyer@edgelab.sample"
  );
}

export function getSqliteDb(): DatabaseSyncType {
  if (!globalThis.__elrSqliteDb) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const sqliteMod = process.getBuiltinModule("node:sqlite") as
      | typeof import("node:sqlite")
      | undefined;
    if (!sqliteMod?.DatabaseSync) {
      throw new Error(
        "Node.js >= 22.5 built-in node:sqlite runtime is required for local demo storage."
      );
    }
    globalThis.__elrSqliteDb = new sqliteMod.DatabaseSync(DB_PATH);
  }
  if (!globalThis.__elrSqliteReady) {
    createSchemaAndSeed(globalThis.__elrSqliteDb);
    globalThis.__elrSqliteDb
      .prepare(
        `UPDATE projects SET contact_phone = '', contact_whatsapp = '' WHERE contact_phone LIKE '%60001%' OR contact_whatsapp LIKE '%60001%'`
      )
      .run();
    globalThis.__elrSqliteDb
      .prepare(`UPDATE profiles SET phone = '' WHERE phone LIKE '%60001%'`)
      .run();
    globalThis.__elrSqliteReady = true;
  }
  return globalThis.__elrSqliteDb;
}

/**
 * Releases expired unit holds & unpaid pending_payment bookings (15-min reservation lock TTL).
 */
export function releaseExpiredLocks(): void {
  const db = getSqliteDb();
  const nowIso = new Date().toISOString();

  db.prepare(`
    UPDATE apartment_units
    SET status = 'available', locked_by_user_id = NULL, locked_until = NULL, updated_at = datetime('now')
    WHERE status = 'locked' AND locked_until IS NOT NULL AND locked_until < ?
  `).run(nowIso);

  db.prepare(`
    UPDATE bookings
    SET status = 'failed', notes = COALESCE(notes || ' | ', '') || 'Reservation lock expired prior to payment', updated_at = datetime('now')
    WHERE status = 'pending_payment' AND expires_at IS NOT NULL AND expires_at < ?
  `).run(nowIso);
}

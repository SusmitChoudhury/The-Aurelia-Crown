-- ============================================================================
-- Migration 001: Luxury Real Estate + 3D Explorer + Pre-Booking Schema
-- Target: Supabase PostgreSQL 15+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger for automatic updated_at maintenance
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  city TEXT,
  address TEXT,
  pan_masked TEXT,
  avatar_url TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. USER ROLES (Strictly separated from profiles; never editable by public)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'admin', 'sales_manager')),
  granted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- 3. PROJECTS (Configurable Builder, Project Name, Logo, Location, RERA, Terms)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  builder_name TEXT NOT NULL,
  project_name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  location_label TEXT NOT NULL,
  address TEXT,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  connectivity_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  rera_number TEXT,
  possession_date TEXT,
  construction_specs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  booking_terms TEXT NOT NULL,
  contact_phone TEXT,
  contact_whatsapp TEXT,
  contact_email TEXT,
  is_live_payment_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  show_demo_inventory BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. APARTMENT TYPES (1 BHK, 2 BHK, 3 BHK, 4 BHK)
CREATE TABLE IF NOT EXISTS public.apartment_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK (code IN ('1BHK', '2BHK', '3BHK', '4BHK', 'PENTHOUSE')),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  starting_price_inr BIGINT NOT NULL CHECK (starting_price_inr > 0),
  booking_amount_inr BIGINT CHECK (booking_amount_inr IS NULL OR booking_amount_inr > 0),
  carpet_area_label TEXT,
  builtup_area_label TEXT,
  dimensions_label TEXT,
  floor_range_label TEXT,
  bathrooms_count SMALLINT NOT NULL DEFAULT 1,
  balconies_count SMALLINT NOT NULL DEFAULT 1,
  specs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  floor_plan_url TEXT,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_apartment_types_project ON public.apartment_types(project_id, sort_order);

CREATE TRIGGER trg_apartment_types_updated_at
  BEFORE UPDATE ON public.apartment_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. APARTMENT UNITS (Inventory — explicitly flagged is_demo_unit until builder loads real inventory)
CREATE TABLE IF NOT EXISTS public.apartment_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  apartment_type_id UUID NOT NULL REFERENCES public.apartment_types(id) ON DELETE CASCADE,
  unit_code TEXT NOT NULL,
  tower_label TEXT,
  floor_number_label TEXT,
  facing TEXT,
  listed_price_inr BIGINT CHECK (listed_price_inr IS NULL OR listed_price_inr > 0),
  booking_amount_inr BIGINT CHECK (booking_amount_inr IS NULL OR booking_amount_inr > 0),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'locked', 'booked', 'sold', 'hold', 'archived')),
  is_demo_unit BOOLEAN NOT NULL DEFAULT TRUE,
  locked_by_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  locked_until TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, unit_code)
);

CREATE INDEX IF NOT EXISTS idx_apartment_units_type_status ON public.apartment_units(apartment_type_id, status);
CREATE INDEX IF NOT EXISTS idx_apartment_units_lock_expiry ON public.apartment_units(locked_until) WHERE status = 'locked';

CREATE TRIGGER trg_apartment_units_updated_at
  BEFORE UPDATE ON public.apartment_units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. APARTMENT MODELS (Modular GLB/GLTF or procedural 3D configs)
CREATE TABLE IF NOT EXISTS public.apartment_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_type_id UUID NOT NULL REFERENCES public.apartment_types(id) ON DELETE CASCADE,
  model_name TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'procedural' CHECK (format IN ('glb', 'gltf', 'procedural')),
  model_url TEXT,
  camera_preset_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_apartment_models_type ON public.apartment_models(apartment_type_id);

CREATE TRIGGER trg_apartment_models_updated_at
  BEFORE UPDATE ON public.apartment_models
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. APARTMENT IMAGES
CREATE TABLE IF NOT EXISTS public.apartment_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  apartment_type_id UUID REFERENCES public.apartment_types(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('exterior', 'interior', 'amenity', 'lifestyle', 'floorplan')),
  title TEXT NOT NULL,
  caption TEXT,
  image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_apartment_images_project_cat ON public.apartment_images(project_id, category, sort_order);

-- 8. ROOMS (3D Interactive Room Nodes — dimensions remain NULL unless supplied)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_type_id UUID NOT NULL REFERENCES public.apartment_types(id) ON DELETE CASCADE,
  room_key TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('living', 'kitchen', 'master_bedroom', 'bedroom', 'bathroom', 'balcony', 'dining', 'study', 'terrace')),
  dimensions_label TEXT,
  area_label TEXT,
  description TEXT,
  highlights_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  camera_position_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  camera_target_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  interior_image_url TEXT,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (apartment_type_id, room_key)
);

CREATE INDEX IF NOT EXISTS idx_rooms_apartment_type ON public.rooms(apartment_type_id, sort_order);

-- 9. AMENITIES
CREATE TABLE IF NOT EXISTS public.amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('pool', 'clubhouse', 'fitness', 'gardens', 'sports', 'concierge', 'custom')),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  image_url TEXT,
  is_builder_supplied BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_amenities_project ON public.amenities(project_id, category, sort_order);

-- 10. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  apartment_type_id UUID NOT NULL REFERENCES public.apartment_types(id) ON DELETE RESTRICT,
  apartment_unit_id UUID REFERENCES public.apartment_units(id) ON DELETE SET NULL,
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  applicant_phone TEXT NOT NULL,
  co_applicant_name TEXT,
  address TEXT,
  notes TEXT,
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  terms_accepted_at TIMESTAMPTZ,
  booking_amount_inr BIGINT NOT NULL CHECK (booking_amount_inr > 0),
  indicative_unit_price_inr BIGINT NOT NULL CHECK (indicative_unit_price_inr > 0),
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
  is_demo_booking BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status, created_at DESC);
-- Prevent double active booking on the same unit
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_active_unit_unique
  ON public.bookings(apartment_unit_id)
  WHERE apartment_unit_id IS NOT NULL
    AND status IN ('pending_payment', 'payment_verification_pending', 'confirmed');

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. BOOKING ITEMS
CREATE TABLE IF NOT EXISTS public.booking_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('pre_booking_token', 'unit_reservation', 'configurable_charge')),
  label TEXT NOT NULL,
  amount_inr BIGINT NOT NULL CHECK (amount_inr >= 0),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_items_booking_id ON public.booking_items(booking_id);

-- 12. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL CHECK (provider IN ('razorpay', 'razorpay_demo')),
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  amount_inr BIGINT NOT NULL CHECK (amount_inr > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  method TEXT,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'authorized', 'captured', 'verified', 'failed', 'refunded')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  webhook_event_id TEXT UNIQUE,
  receipt_number TEXT UNIQUE,
  raw_payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id, created_at DESC);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. REFUNDS
CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  razorpay_refund_id TEXT UNIQUE,
  amount_inr BIGINT NOT NULL CHECK (amount_inr > 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'processing', 'processed', 'rejected')),
  processed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refunds_booking ON public.refunds(booking_id, status);

CREATE TRIGGER trg_refunds_updated_at
  BEFORE UPDATE ON public.refunds
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  apartment_type_id UUID REFERENCES public.apartment_types(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  preferred_channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_channel IN ('whatsapp', 'phone', 'email')),
  message TEXT,
  source_page TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status, created_at DESC);

CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. SITE VISIT REQUESTS
CREATE TABLE IF NOT EXISTS public.site_visit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  apartment_type_id UUID REFERENCES public.apartment_types(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_slot TEXT NOT NULL,
  visitors_count SMALLINT NOT NULL DEFAULT 2 CHECK (visitors_count BETWEEN 1 AND 10),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'rescheduled', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_date ON public.site_visit_requests(preferred_date, status);

CREATE TRIGGER trg_site_visits_updated_at
  BEFORE UPDATE ON public.site_visit_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. SAVED APARTMENTS
CREATE TABLE IF NOT EXISTS public.saved_apartments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  apartment_type_id UUID NOT NULL REFERENCES public.apartment_types(id) ON DELETE CASCADE,
  apartment_unit_id UUID REFERENCES public.apartment_units(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, apartment_type_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_apartments_user ON public.saved_apartments(user_id);

-- 17. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  audience TEXT NOT NULL DEFAULT 'customer' CHECK (audience IN ('customer', 'admin')),
  channel TEXT NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email')),
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  email_to TEXT,
  email_status TEXT DEFAULT 'queued',
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);

-- 18. ADMIN AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_table TEXT NOT NULL,
  entity_id TEXT,
  before_json JSONB,
  after_json JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created ON public.admin_audit_logs(created_at DESC);

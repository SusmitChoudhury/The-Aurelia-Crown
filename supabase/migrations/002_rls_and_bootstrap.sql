-- ============================================================================
-- Migration 002: Row Level Security (RLS), Role Helpers & Auth Sync
-- ============================================================================

-- Helper: Check if current authenticated user holds admin / sales_manager role
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = check_user_id
      AND ur.role IN ('admin', 'sales_manager')
  );
$$;

-- Automatically provision profile + 'customer' role when auth.users record is created
-- IMPORTANT: Never assigns 'admin' publicly! Admin assignment is strictly manual/bootstrapped.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, email_verified)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data ->> 'phone',
    NEW.email_confirmed_at IS NOT NULL
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        email_verified = (NEW.email_confirmed_at IS NOT NULL);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Enable RLS across ALL 18 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_visit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Public Catalog Read Policies
CREATE POLICY "Public read published projects" ON public.projects
  FOR SELECT USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Public read active apartment types" ON public.apartment_types
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Public read non-archived apartment units" ON public.apartment_units
  FOR SELECT USING (status <> 'archived' OR public.is_admin());

CREATE POLICY "Public read apartment models" ON public.apartment_models
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Public read apartment images" ON public.apartment_images
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read rooms" ON public.rooms
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read amenities" ON public.amenities
  FOR SELECT USING (TRUE);

-- Admin Write Policies on Catalog
CREATE POLICY "Admin manage projects" ON public.projects
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage apartment types" ON public.apartment_types
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage apartment units" ON public.apartment_units
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage apartment models" ON public.apartment_models
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage apartment images" ON public.apartment_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage rooms" ON public.rooms
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage amenities" ON public.amenities
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profiles & Roles
CREATE POLICY "Customer read/update own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Customer update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY "Read own roles or admin" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Only admin can manage roles" ON public.user_roles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Bookings & Booking Items
CREATE POLICY "Customer read own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Customer create own bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin update bookings" ON public.bookings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Customer read own booking items" ON public.booking_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND (b.user_id = auth.uid() OR public.is_admin())
    )
  );

-- Payments & Refunds (Strictly read-only for customers; verified mutations happen via service role on server)
CREATE POLICY "Customer read own payments" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admin manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Customer read own refunds" ON public.refunds
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Customer request refund on own booking" ON public.refunds
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'requested');

CREATE POLICY "Admin manage refunds" ON public.refunds
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Enquiries & Site Visits
CREATE POLICY "Anyone can submit enquiry" ON public.enquiries
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Customer read own enquiries" ON public.enquiries
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admin update enquiries" ON public.enquiries
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Anyone can request site visit" ON public.site_visit_requests
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Customer read own site visits" ON public.site_visit_requests
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admin update site visits" ON public.site_visit_requests
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Saved Apartments
CREATE POLICY "Customer manage own saved apartments" ON public.saved_apartments
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Notifications & Audit Logs
CREATE POLICY "Customer read own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id OR (audience = 'admin' AND public.is_admin()));

CREATE POLICY "Customer mark own notifications read" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id OR (audience = 'admin' AND public.is_admin()));

CREATE POLICY "Only admin read audit logs" ON public.admin_audit_logs
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Service/admin insert audit logs" ON public.admin_audit_logs
  FOR INSERT WITH CHECK (public.is_admin());

-- Supabase Storage Bucket for floor plans, gallery images & 3D .glb/.gltf models
INSERT INTO storage.buckets (id, name, public)
VALUES ('residence-assets', 'residence-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read residence assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'residence-assets');

CREATE POLICY "Admin upload/delete residence assets" ON storage.objects
  FOR ALL USING (bucket_id = 'residence-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'residence-assets' AND public.is_admin());

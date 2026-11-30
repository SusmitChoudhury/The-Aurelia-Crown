-- ============================================================================
-- Migration 003: Configurable Sample Showcase Seed Data
-- Note: Starting prices match approved indicative configuration;
--       dimensions, RERA, possession, and inventory remain clearly configurable.
-- ============================================================================

INSERT INTO public.projects (
  id,
  slug,
  builder_name,
  project_name,
  tagline,
  location_label,
  address,
  connectivity_json,
  rera_number,
  possession_date,
  construction_specs_json,
  booking_terms,
  contact_phone,
  contact_whatsapp,
  contact_email,
  is_live_payment_enabled,
  show_demo_inventory,
  is_published
) VALUES (
  '11111111-1111-4111-8111-111111111111',
  'flagship-residences',
  'Configurable Builder Name',
  'The Aurelia Crown',
  'Architectural twilight living in smoked glass and warm champagne bronze.',
  'Configurable Location (Set via Admin CMS)',
  'Site address to be configured by the builder before public launch.',
  '[
    {"label": "Business District Access", "detail": "Configurable travel time & corridor via Admin CMS"},
    {"label": "International Airport Link", "detail": "Configurable distance & expressway via Admin CMS"},
    {"label": "Healthcare & Education", "detail": "Verified nearby landmarks to be supplied by builder"}
  ]'::jsonb,
  NULL,
  NULL,
  '[
    {"category": "Structure", "value": "Configurable construction specifications (admin editable)"},
    {"category": "Glazing & Facade", "value": "To be supplied by builder engineering team"},
    {"category": "Interior Finishes", "value": "To be supplied by builder"},
    {"category": "MEP & Sustainability", "value": "To be supplied by builder"}
  ]'::jsonb,
  'DEMO PRE-BOOKING TERMS: Live payments remain disabled until the builder supplies RERA details, verified unit inventory, legal allotment terms, and merchant credentials. Any reservation placed in Demo Mode validates workflow state without charging real money.',
  '+91 00000 00000',
  '910000000000',
  'concierge@configurable-builder.example',
  FALSE,
  TRUE,
  TRUE
) ON CONFLICT (slug) DO NOTHING;

-- 4 Configurable Apartment Categories (Indicative starting prices only)
INSERT INTO public.apartment_types (
  id, project_id, code, slug, name, tagline, description,
  starting_price_inr, booking_amount_inr, carpet_area_label, dimensions_label,
  floor_range_label, bathrooms_count, balconies_count, specs_json, sort_order
) VALUES
(
  '22222222-2222-4222-8222-222222222201',
  '11111111-1111-4111-8111-111111111111',
  '1BHK', '1-bhk', '1 BHK Residence',
  'Refined single-suite residence tailored for private urban pied-a-terre living.',
  'Configurable 1 BHK sanctuary featuring open-plan living and dining, modular kitchen zone, private bedroom suite, bath sanctuary, and sky balcony.',
  6000000, 50000, NULL, NULL, NULL, 1, 1,
  '{"indicativeNote": "Starting ₹60,00,000 (configurable). Dimensions & RERA carpet area pending builder upload."}'::jsonb,
  1
),
(
  '22222222-2222-4222-8222-222222222202',
  '11111111-1111-4111-8111-111111111111',
  '2BHK', '2-bhk', '2 BHK Residence',
  'Dual-aspect contemporary layout balancing hospitality and serene private quarters.',
  'Configurable 2 BHK residence with corner living salon, formal dining alcove, closed or semi-open culinary studio, master suite, guest bedroom, 2 baths, and private terrace balcony.',
  15000000, 100000, NULL, NULL, NULL, 2, 1,
  '{"indicativeNote": "Starting ₹1,50,00,000 (configurable). Dimensions & RERA carpet area pending builder upload."}'::jsonb,
  2
),
(
  '22222222-2222-4222-8222-222222222203',
  '11111111-1111-4111-8111-111111111111',
  '3BHK', '3-bhk', '3 BHK Residence',
  'Expansive gallery-style residence with wrap-around vistas and generous entertaining.',
  'Configurable 3 BHK family residence encompassing grand living room, formal dining hall, gourmet chef kitchen, three bedroom suites, three baths, and wrap-around balcony deck.',
  26000000, 150000, NULL, NULL, NULL, 3, 2,
  '{"indicativeNote": "Starting ₹2,60,00,000 (configurable). Dimensions & RERA carpet area pending builder upload."}'::jsonb,
  3
),
(
  '22222222-2222-4222-8222-222222222204',
  '11111111-1111-4111-8111-111111111111',
  '4BHK', '4-bhk', '4 BHK Sky Estate',
  'Crown floor signature residence crafted for panoramic skyline entertaining.',
  'Configurable 4 BHK signature sky estate with private arrival foyer, double living lounge, show kitchen & island dining, four ensuite bedrooms, baths, and expansive sunset deck.',
  48000000, 250000, NULL, NULL, NULL, 4, 2,
  '{"indicativeNote": "Starting ₹4,80,00,000 (configurable). Dimensions & RERA carpet area pending builder upload."}'::jsonb,
  4
)
ON CONFLICT (slug) DO NOTHING;

-- Modular 3D Models (Default procedural dollhouse ready; swap to .glb/.gltf URL in Admin)
INSERT INTO public.apartment_models (apartment_type_id, model_name, format, model_url)
SELECT id, name || ' Interactive 3D Dollhouse', 'procedural', NULL
FROM public.apartment_types
ON CONFLICT DO NOTHING;

-- Clearly Labelled DEMO Inventory Units (Marked is_demo_unit = TRUE)
INSERT INTO public.apartment_units (
  project_id, apartment_type_id, unit_code, tower_label, floor_number_label, facing, listed_price_inr, booking_amount_inr, status, is_demo_unit, notes
) VALUES
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'DEMO-1BHK-A', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 6000000, 50000, 'available', TRUE, 'DEMO UNIT ONLY — Replace with verified builder inventory in Admin'),
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'DEMO-1BHK-B', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 6250000, 50000, 'available', TRUE, 'DEMO UNIT ONLY — Indicative sample slot'),
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'DEMO-2BHK-A', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 15000000, 100000, 'available', TRUE, 'DEMO UNIT ONLY — Replace with verified builder inventory in Admin'),
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'DEMO-2BHK-B', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 15800000, 100000, 'available', TRUE, 'DEMO UNIT ONLY — Indicative sample slot'),
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'DEMO-3BHK-A', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 26000000, 150000, 'available', TRUE, 'DEMO UNIT ONLY — Replace with verified builder inventory in Admin'),
('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'DEMO-4BHK-A', 'Tower Config Pending', 'Floor Configurable', 'Orientation Configurable', 48000000, 250000, 'available', TRUE, 'DEMO UNIT ONLY — Replace with verified builder inventory in Admin')
ON CONFLICT (project_id, unit_code) DO NOTHING;

-- Configurable Amenities (Core requested categories only; custom amenities toggled in Admin)
INSERT INTO public.amenities (project_id, category, title, subtitle, description, image_url, is_builder_supplied, sort_order) VALUES
('11111111-1111-4111-8111-111111111111', 'pool', 'Swimming Pool', 'Infinity Edge & Deck Lounge', 'Temperature-controlled swimming pool and poolside deck configured per final architectural brief.', '/images/amenities-club.jpg', FALSE, 1),
('11111111-1111-4111-8111-111111111111', 'clubhouse', 'Clubhouse', 'Private Resident Salon & Concierge', 'Glass-enclosed clubhouse pavilion hosting private lounges, dining salon, and concierge desk.', '/images/arrival-lobby.jpg', FALSE, 2),
('11111111-1111-4111-8111-111111111111', 'fitness', 'Gym & Wellness Pavilion', 'Training Studio & Spa Suite', 'Private resident fitness studio overlooking serene evening gardens.', '/images/wellness-gym.jpg', FALSE, 3),
('11111111-1111-4111-8111-111111111111', 'gardens', 'Landscaped Gardens', 'Podium Walks & Reflecting Courts', 'Sculpted botanical promenades, olive groves, and calm evening reflecting water courts.', '/images/sky-gardens.jpg', FALSE, 4),
('11111111-1111-4111-8111-111111111111', 'sports', 'Sports Facilities', 'Resident Recreation Zones', 'Dedicated outdoor & indoor recreational court capacity — final court schedule supplied by builder.', '/images/hero-tower.jpg', FALSE, 5);

-- Gallery Media
INSERT INTO public.apartment_images (project_id, category, title, caption, image_url, is_featured, sort_order) VALUES
('11111111-1111-4111-8111-111111111111', 'exterior', 'Twilight Elevation', 'Warm anodized bronze fins and illuminated curtain glazing (architectural showcase render).', '/images/hero-tower.jpg', TRUE, 1),
('11111111-1111-4111-8111-111111111111', 'exterior', 'Skyline Silhouette & Arrival Podium', 'Full-height tower geometry and landscaped porte-cochere drive.', '/images/hero-tower-crown.jpg', FALSE, 2),
('11111111-1111-4111-8111-111111111111', 'interior', 'Skyline Living Salon', 'Golden-hour double-aspect living volume with bronze mullions and oak flooring.', '/images/living-penthouse.jpg', TRUE, 3),
('11111111-1111-4111-8111-111111111111', 'interior', 'Master Suite Sanctuary', 'Warm cove stone walls, smoked glass wardrobes, and skyline twilight terrace.', '/images/master-suite.jpg', TRUE, 4),
('11111111-1111-4111-8111-111111111111', 'interior', 'Culinary Island & Dining', 'Honed veined stone island and bronze pendant linear illumination.', '/images/kitchen-dining.jpg', FALSE, 5),
('11111111-1111-4111-8111-111111111111', 'amenity', 'Podium Infinity Pool & Pavilion', 'Glass clubhouse reflecting champagne twilight warmth across calm water.', '/images/amenities-club.jpg', TRUE, 6),
('11111111-1111-4111-8111-111111111111', 'lifestyle', 'Double-Height Arrival Lobby', 'Fluted bronze piers, alabaster chandelier, and private concierge reception.', '/images/arrival-lobby.jpg', FALSE, 7),
('11111111-1111-4111-8111-111111111111', 'lifestyle', 'Botanical Podium Promenade', 'Olive terraces, travertine walkways, and serene evening reflection pools.', '/images/sky-gardens.jpg', FALSE, 8);

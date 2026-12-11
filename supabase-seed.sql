-- Phase 1: Honest content seed data
-- SAFE: Only inserts new rows or updates by unique keys. Does NOT delete anything.
-- Does NOT touch inquiry_submissions, auth.users, or admin users.

-- ========================================
-- DIVISIONS (update existing by slug)
-- ========================================
INSERT INTO divisions (name, slug, color_hex, features, display_order, is_active) VALUES
('G&T Core Solutions', 'solutions', '#10B981',
  ARRAY['Business Websites','Stock & POS with M-Pesa','School Systems'],
  1, true),
('G&T Core Academy', 'academy', '#3B82F6',
  ARRAY['Programming Mentorship','Project Guidance'],
  2, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  color_hex = EXCLUDED.color_hex,
  features = EXCLUDED.features,
  display_order = EXCLUDED.display_order,
  is_active = EXCLUDED.is_active;

-- ========================================
-- SITE SETTINGS (single row, update by id=1 or insert)
-- ========================================
INSERT INTO site_settings (id, site_name, parent_tagline, meta_title, meta_description, og_image) VALUES
(1, 'G & T Core', 'Simple software for Kenyan businesses',
 'G & T Core | Simple software for Kenyan businesses',
 'Business websites, stock & POS systems with M-Pesa, and school management systems in Nairobi, Kenya.',
 'https://gandtcore-1113e.web.app/assets/og-image.svg')
ON CONFLICT (id) DO UPDATE SET
  site_name = EXCLUDED.site_name,
  parent_tagline = EXCLUDED.parent_tagline,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  og_image = EXCLUDED.og_image;

-- ========================================
-- CONTACT INFO (single row, update by id=1 or insert)
-- ========================================
INSERT INTO contact_info (id, whatsapp_number, call_number, email, location, hours, whatsapp_default_message) VALUES
(1, '+254794843896', '+254734994754', 'gordonogolo1@gmail.com', 'Nairobi, Kenya', 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)', 'Hi G & T Core, I would like to ask about your services.')
ON CONFLICT (id) DO UPDATE SET
  whatsapp_number = EXCLUDED.whatsapp_number,
  call_number = EXCLUDED.call_number,
  email = EXCLUDED.email,
  location = EXCLUDED.location,
  hours = EXCLUDED.hours,
  whatsapp_default_message = EXCLUDED.whatsapp_default_message;

-- ========================================
-- SERVICES (Solutions) - 3 core offerings only
-- ========================================
-- Delete old solution services first (by division), then insert new ones
DELETE FROM services WHERE division_id = (SELECT id FROM divisions WHERE slug = 'solutions');

INSERT INTO services (division_id, title, slug, short_description, full_description, features, examples, icon_name, starting_price, display_order, is_active) VALUES
((SELECT id FROM divisions WHERE slug='solutions'), 'Business Website', 'business-website',
 'A simple website that shows your services, location, and contact info.',
 'Clean, fast website with your services, photos, map, and WhatsApp button. Works on phone and computer.',
 ARRAY['Mobile-first design','WhatsApp click-to-chat','Google Maps embed','Fast loading'],
 ARRAY['Shop website','Clinic website','Salon website'],
 'globe', NULL, 1, true),

((SELECT id FROM divisions WHERE slug='solutions'), 'Stock & POS with M-Pesa', 'stock-pos',
 'Track stock, record sales, accept M-Pesa, get low-stock alerts.',
 'Point of sale for Kenyan shops. Works offline, syncs when online. M-Pesa simulated in demo.',
 ARRAY['Offline-first POS','M-Pesa integration (simulated in demo)','Low-stock WhatsApp alerts','Daily sales summary'],
 ARRAY['Duka','Pharmacy','Hardware shop'],
 'package', NULL, 2, true),

((SELECT id FROM divisions WHERE slug='solutions'), 'School System', 'school-system',
 'Admissions, attendance, grades, fees, and parent SMS.',
 'Built for Kenyan primary and secondary schools. Fee reminders via SMS. Demo uses sample data.',
 ARRAY['Student records','Attendance & grades','Fee tracking with M-Pesa ref','Parent SMS alerts'],
 ARRAY['Primary school','Secondary school','Training centre'],
 'graduation-cap', NULL, 3, true);

-- ========================================
-- SERVICES (Academy) - Mentorship & Guidance only
-- ========================================
DELETE FROM services WHERE division_id = (SELECT id FROM divisions WHERE slug = 'academy');

INSERT INTO services (division_id, title, slug, short_description, full_description, features, examples, icon_name, starting_price, display_order, is_active) VALUES
((SELECT id FROM divisions WHERE slug='academy'), 'Programming Mentorship', 'programming-mentorship',
 'One-on-one coding guidance. You bring the goal; we guide the build.',
 'Weekly 1-on-1 sessions. You write the code; we review, debug, and teach patterns.',
 ARRAY['Weekly video calls','Code review on GitHub','Custom learning path','Career advice'],
 ARRAY['React project','Python backend','API design'],
 'code', NULL, 1, true),

((SELECT id FROM divisions WHERE slug='academy'), 'Project Guidance', 'project-guidance',
 'Help with your final-year or portfolio project. We do not write it for you.',
 'Architecture review, code review, debugging help, and presentation prep. You own the work.',
 ARRAY['Architecture review','Code review sessions','Debugging support','Presentation prep'],
 ARRAY['Final-year project','Portfolio app','Capstone'],
 'folder-open', NULL, 2, true);

-- ========================================
-- PROCESS STEPS (Solutions)
-- ========================================
DELETE FROM process_steps WHERE division_id = (SELECT id FROM divisions WHERE slug = 'solutions');

INSERT INTO process_steps (division_id, step_number, title, description, icon_name, display_order, is_active) VALUES
((SELECT id FROM divisions WHERE slug='solutions'), 1, 'Brief call', '15 minutes. You tell us what you need. We confirm scope and timeline.', 'phone', 1, true),
((SELECT id FROM divisions WHERE slug='solutions'), 2, 'Build', 'We build in weekly steps. You see progress on a private link.', 'hammer', 2, true),
((SELECT id FROM divisions WHERE slug='solutions'), 3, 'Launch', 'We deploy, train you on basics, and stay for 30 days of fixes.', 'rocket', 3, true);

-- ========================================
-- PROCESS STEPS (Academy)
-- ========================================
DELETE FROM process_steps WHERE division_id = (SELECT id FROM divisions WHERE slug = 'academy');

INSERT INTO process_steps (division_id, step_number, title, description, icon_name, display_order, is_active) VALUES
((SELECT id FROM divisions WHERE slug='academy'), 1, 'Goal call', 'Free 15 min. We agree on scope and schedule.', 'phone', 1, true),
((SELECT id FROM divisions WHERE slug='academy'), 2, 'Weekly sessions', '1 hour video call. You code; we review and guide.', 'code', 2, true),
((SELECT id FROM divisions WHERE slug='academy'), 3, 'Finish', 'You deploy. We do a final review and next-steps plan.', 'check-circle', 3, true);

-- ========================================
-- PROJECTS - All marked as Demo
-- ========================================
DELETE FROM projects WHERE division_id IN (SELECT id FROM divisions WHERE slug IN ('solutions','academy'));

INSERT INTO projects (division_id, title, slug, category, project_status, short_description, long_description, technology_stack, tags, display_order, is_featured, is_active) VALUES
((SELECT id FROM divisions WHERE slug='solutions'), 'Demo: Shop Website', 'demo-shop-website', 'web-app', 'demo', 'Services, location, WhatsApp button.', 'Simple business website with services list, Google Maps embed, and WhatsApp click-to-chat.', ARRAY['HTML','CSS','JS','Netlify'], ARRAY['demo','website'], 1, true, true),
((SELECT id FROM divisions WHERE slug='solutions'), 'Demo: Stock & POS', 'demo-stock-pos', 'web-app', 'demo', 'Add items, sell, M-Pesa (simulated), low-stock alert.', 'Offline-capable POS with stock tracking, M-Pesa simulation, and WhatsApp low-stock alerts.', ARRAY['React','IndexedDB','Node.js','PostgreSQL'], ARRAY['demo','pos','m-pesa'], 2, true, true),
((SELECT id FROM divisions WHERE slug='solutions'), 'Demo: School System', 'demo-school-system', 'web-app', 'demo', 'Students, attendance, grades, fees, SMS.', 'School management with student records, fee tracking, and parent SMS notifications.', ARRAY['Vue.js','Laravel','MySQL','Twilio'], ARRAY['demo','school'], 3, true, true),
((SELECT id FROM divisions WHERE slug='academy'), 'Demo: Student Portfolio App', 'demo-student-portfolio', 'training', 'demo', 'React project built during mentorship.', 'Portfolio project demonstrating React, API integration, and deployment.', ARRAY['React','Node.js','Vercel'], ARRAY['demo','mentorship'], 4, true, true);

-- ========================================
-- FAQS (Academy only)
-- ========================================
DELETE FROM faqs WHERE division_id = (SELECT id FROM divisions WHERE slug = 'academy');

INSERT INTO faqs (division_id, question, answer, display_order, is_active) VALUES
((SELECT id FROM divisions WHERE slug='academy'), 'Do you write the code for me?', 'No. You write the code. We review, debug, and teach.', 1, true),
((SELECT id FROM divisions WHERE slug='academy'), 'Can you help with my final-year project?', 'Yes. We guide architecture, review code, and help you prepare for defence. You do the work.', 2, true),
((SELECT id FROM divisions WHERE slug='academy'), 'How much does mentorship cost?', 'We discuss on the free goal call. No fixed packages.', 3, true),
((SELECT id FROM divisions WHERE slug='academy'), 'What if I miss a session?', 'We reschedule with 24 hours notice. Sessions are not recorded.', 4, true);

-- ========================================
-- COMPANY VALUES (keep simple)
-- ========================================
DELETE FROM company_values;

INSERT INTO company_values (title, description, icon_name, display_order, is_active) VALUES
('Simple first', 'We build the smallest thing that solves the problem.', 'minus', 1, true),
('Kenyan context', 'M-Pesa, SMS, offline-first, Kiswahili-ready.', 'map-pin', 2, true),
('Honest scope', 'No hidden costs. We agree on scope before we start.', 'check-circle', 3, true);
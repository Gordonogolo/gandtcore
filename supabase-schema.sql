-- ========================================
-- SUPABASE SCHEMA FOR G & T CORE
-- Run this in Supabase SQL Editor
-- ========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- SERVICES TABLE
-- ========================================
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  features TEXT[] NOT NULL DEFAULT '{}',
  icon_name TEXT, -- matches SVG icon identifier
  form_value TEXT NOT NULL, -- value for contact form select
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for ordering
CREATE INDEX idx_services_order ON services(display_order);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- PORTFOLIO PROJECTS TABLE
-- ========================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('student', 'ecommerce', 'both')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  svg_illustration TEXT, -- inline SVG content
  demo_message TEXT, -- custom WhatsApp demo message
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_order ON projects(display_order);

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- FAQ TABLE
-- ========================================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_faqs_order ON faqs(display_order);

CREATE TRIGGER update_faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- PROCESS STEPS TABLE
-- ========================================
CREATE TABLE process_steps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  step_number INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_process_order ON process_steps(display_order);

CREATE TRIGGER update_process_updated_at
  BEFORE UPDATE ON process_steps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- CONTACT INFO TABLE
-- ========================================
CREATE TABLE contact_info (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  whatsapp_number TEXT NOT NULL DEFAULT '+254794843896',
  call_number TEXT NOT NULL DEFAULT '+254734994754',
  location TEXT NOT NULL DEFAULT 'Nairobi, Kenya',
  hours TEXT NOT NULL DEFAULT 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)',
  whatsapp_default_message TEXT NOT NULL DEFAULT 'Hi G & T Core, I\'d like to inquire about building a system or website.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Single row constraint
CREATE OR REPLACE FUNCTION enforce_single_contact_row()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM contact_info) > 1 THEN
    RAISE EXCEPTION 'Only one contact_info row allowed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_single_contact_row_trigger
  BEFORE INSERT ON contact_info
  FOR EACH ROW EXECUTE FUNCTION enforce_single_contact_row();

CREATE TRIGGER update_contact_updated_at
  BEFORE UPDATE ON contact_info
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- SITE SETTINGS TABLE
-- ========================================
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_name TEXT NOT NULL DEFAULT 'G & T Core',
  tagline TEXT NOT NULL DEFAULT 'Custom Software Systems, Web Applications & IT Support for Final-Year Projects & Growing Businesses',
  hero_headline TEXT NOT NULL DEFAULT 'Turn Your Final-Year Project or Business Idea Into a Working System.',
  hero_subheadline TEXT NOT NULL DEFAULT 'We build web applications, databases, M-Pesa platforms, and provide IT support for businesses, and mentor final-year students from proposal to defense.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- TECHNOLOGIES TABLE (for "What We Use" section)
-- ========================================
CREATE TABLE technologies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('backend', 'frontend', 'database', 'mobile', 'devops', 'api', 'other')),
  icon_svg TEXT, -- inline SVG or icon identifier
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tech_category ON technologies(category);
CREATE INDEX idx_tech_order ON technologies(display_order);

CREATE TRIGGER update_tech_updated_at
  BEFORE UPDATE ON technologies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE technologies ENABLE ROW LEVEL SECURITY;

-- Public read access for all content tables
CREATE POLICY "Public read services" ON services FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read faqs" ON faqs FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read process_steps" ON process_steps FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read contact_info" ON contact_info FOR SELECT USING (TRUE);
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read technologies" ON technologies FOR SELECT USING (is_active = TRUE);

-- Admin full access (requires auth.uid() with admin role)
-- Assumes you set a custom claim 'role' = 'admin' in Supabase Auth
CREATE POLICY "Admin all services" ON services FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all projects" ON projects FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all faqs" ON faqs FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all process_steps" ON process_steps FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all contact_info" ON contact_info FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all site_settings" ON site_settings FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);
CREATE POLICY "Admin all technologies" ON technologies FOR ALL USING (
  (SELECT auth.jwt() ->> 'role') = 'admin'
);

-- ========================================
-- INITIAL DATA
-- ========================================

-- Site Settings
INSERT INTO site_settings (site_name, tagline, hero_headline, hero_subheadline) VALUES
('G & T Core', 'Custom Software Systems, Web Applications & IT Support for Final-Year Projects & Growing Businesses',
 'Turn Your Final-Year Project or Business Idea Into a Working System.',
 'We build web applications, databases, M-Pesa platforms, and provide IT support for businesses, and mentor final-year students from proposal to defense.');

-- Contact Info
INSERT INTO contact_info (whatsapp_number, call_number, location, hours, whatsapp_default_message) VALUES
('+254794843896', '+254734994754', 'Nairobi, Kenya', 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)', 'Hi G & T Core, I''d like to inquire about building a system or website.');

-- Services (5 services including separate IT Support)
INSERT INTO services (title, description, features, icon_name, form_value, display_order) VALUES
('Final-Year Project Mentorship', 'Guidance on your PHP/Laravel, Python/Django, Node.js, or Java Spring Boot system. SRS and UML support, database design help, code reviews, 1-on-1 walkthroughs and defense practice.',
 ARRAY['Guidance on PHP/Laravel, Python/Django, Node.js, Java Spring Boot', 'SRS and UML diagram support', 'Database design & ER diagrams', 'Code reviews & 1-on-1 walkthroughs', 'Defense practice sessions', 'Git & deployment guidance'],
 'graduation-cap', 'Final-Year Project', 1),

('Business & E-Commerce Websites', 'Company sites, booking platforms and online stores with M-Pesa STK Push, admin dashboards, and modern tech stacks.',
 ARRAY['Company sites & booking platforms', 'Online stores with M-Pesa STK Push', 'Admin dashboards & analytics', 'Mobile-responsive design', 'SEO-ready structure', 'Multi-vendor marketplace support'],
 'shopping-bag', 'Business Website', 2),

('Custom Web Applications', 'Tailored business systems: ERPs, CRMs, inventory, HR, POS, and workflow automation.',
 ARRAY['Custom ERP/CRM development', 'Inventory & POS systems', 'HR & payroll platforms', 'Workflow automation', 'Role-based access control', 'Real-time notifications'],
 'code', 'Custom System', 3),

('Database Design & API Development', 'PostgreSQL, MySQL, MongoDB architecture, REST/GraphQL APIs, optimization, and integration.',
 ARRAY['PostgreSQL / MySQL / MongoDB architecture', 'REST & GraphQL API development', 'Database optimization & indexing', 'Data migration & ETL', 'API documentation (Swagger/OpenAPI)', 'Third-party API integration'],
 'database', 'Database & API', 4),

('IT Support & Maintenance', 'Ongoing technical support, server management, security audits, backups, and 24/7 monitoring for Kenyan businesses.',
 ARRAY['Server setup & management (Linux, Nginx, Docker)', 'Security audits & SSL management', 'Automated backups & disaster recovery', 'Performance monitoring & uptime', 'Bug fixes & emergency support', 'Software updates & patch management'],
 'monitor', 'IT Support', 5);

-- Technologies / Stack
INSERT INTO technologies (name, category, icon_svg, display_order) VALUES
-- Backend
('PHP', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M5 9h14M5 15h14"/></svg>', 1),
('Laravel', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 2),
('Python', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 3),
('Django', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>', 4),
('Node.js', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>', 5),
('Express.js', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 6),
('Java', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>', 7),
('Spring Boot', 'backend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 8),

-- Frontend
('JavaScript', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>', 11),
('TypeScript', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 12),
('Vue.js', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 13),
('React', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>', 14),
('HTML5', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 15),
('CSS3', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>', 16),
('Tailwind CSS', 'frontend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 17),

-- Database
('PostgreSQL', 'database', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>', 21),
('MySQL', 'database', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>', 22),
('MongoDB', 'database', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 23),
('Redis', 'database', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>', 24),

-- Mobile
('Flutter', 'mobile', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 31),
('React Native', 'mobile', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>', 32),

-- DevOps
('Docker', 'devops', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 41),
('Linux (Ubuntu/Debian)', 'devops', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>', 42),
('Nginx', 'devops', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 43),
('Git/GitHub', 'devops', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 44),
('CI/CD (GitHub Actions)', 'devops', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>', 45),

-- API & Integrations
('REST APIs', 'api', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 51),
('GraphQL', 'api', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>', 52),
('M-Pesa Daraja API', 'api', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 53),
('WhatsApp Business API', 'api', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>', 54),

-- Other
('JWT/OAuth2', 'other', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>', 61),
('WebSockets', 'other', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>', 62);

-- Projects (expanded portfolio)
INSERT INTO projects (title, description, category, tags, svg_illustration, demo_message, display_order) VALUES
-- Student Systems
('Nairobi Commuters Railway Ticketing System', 'Seat reservation, route scheduling, automated tickets, M-Pesa payments, admin dashboard for station managers.',
 'student', ARRAY['PHP', 'Laravel', 'MySQL', 'JavaScript', 'M-Pesa API', 'Bootstrap'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="120" height="70" rx="4" fill="#10B981" opacity="0.2"/><line x1="30" y1="40" x2="120" y2="40" stroke="#10B981" stroke-width="2"/><line x1="30" y1="55" x2="100" y2="55" stroke="#10B981" stroke-width="1"/><line x1="30" y1="70" x2="110" y2="70" stroke="#10B981" stroke-width="1"/><rect x="160" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.2"/><circle cx="225" cy="60" r="20" stroke="#3B82F6" stroke-width="2" fill="none"/><path d="M225 50 L225 60 L235 70" stroke="#3B82F6" stroke-width="2" fill="none"/><rect x="20" y="110" width="270" height="60" rx="4" fill="#10B981" opacity="0.1"/><line x1="30" y1="125" x2="270" y2="125" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="30" y1="145" x2="250" y2="145" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><rect x="30" y="160" width="80" height="20" rx="3" fill="#10B981" opacity="0.3"/><text x="70" y="174" font-family="system-ui" font-size="10" fill="#10B981" text-anchor="middle">MPESA</text></svg>',
 'Hi G & T Core, I''d like a live demo of the Nairobi Commuters Railway Ticketing System.', 1),

('University Hostel Management System', 'Room allocation, student check-in/out, fee tracking, maintenance requests, warden dashboard, M-Pesa rent payments.',
 'student', ARRAY['Python', 'Django', 'PostgreSQL', 'JavaScript', 'M-Pesa API', 'Bootstrap'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="70" rx="4" fill="#10B981" opacity="0.2"/><line x1="30" y1="40" x2="130" y2="40" stroke="#10B981" stroke-width="2"/><line x1="30" y1="55" x2="110" y2="55" stroke="#10B981" stroke-width="1"/><line x1="30" y1="70" x2="120" y2="70" stroke="#10B981" stroke-width="1"/><rect x="165" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.2"/><rect x="175" y="35" width="110" height="20" rx="3" fill="#3B82F6" opacity="0.3"/><line x1="180" y1="65" x2="260" y2="65" stroke="#3B82F6" stroke-width="1"/><line x1="180" y1="80" x2="240" y2="80" stroke="#3B82F6" stroke-width="1"/><rect x="20" y="110" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><circle cx="85" cy="145" r="18" stroke="#3B82F6" stroke-width="2" fill="none"/><path d="M85 135 L85 145 L95 155" stroke="#3B82F6" stroke-width="2" fill="none"/><rect x="165" y="110" width="130" height="70" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="125" x2="275" y2="125" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="260" y2="145" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><rect x="30" y="160" width="80" height="20" rx="3" fill="#10B981" opacity="0.3"/><text x="70" y="174" font-family="system-ui" font-size="10" fill="#10B981" text-anchor="middle">MPESA</text></svg>',
 'Hi G & T Core, I''d like a live demo of the University Hostel Management System.', 2),

('Student Attendance & Performance Tracker', 'Biometric/RFID attendance, grade management, parent portal, SMS/email alerts, analytics dashboard for lecturers.',
 'student', ARRAY['Node.js', 'Express', 'MongoDB', 'React', 'TypeScript', 'Socket.io'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="140" rx="4" fill="#10B981" opacity="0.15"/><rect x="30" y="35" width="110" height="25" rx="3" fill="#10B981" opacity="0.3"/><line x1="35" y1="70" x2="130" y2="70" stroke="#10B981" stroke-width="1"/><line x1="35" y1="90" x2="120" y2="90" stroke="#10B981" stroke-width="1"/><line x1="35" y1="110" x2="110" y2="110" stroke="#10B981" stroke-width="1"/><circle cx="85" cy="140" r="20" stroke="#10B981" stroke-width="2" fill="none"/><path d="M85 130 L85 140 L95 150" stroke="#10B981" stroke-width="2" fill="none"/><rect x="165" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><rect x="175" y="35" width="110" height="20" rx="3" fill="#3B82F6" opacity="0.3"/><line x1="180" y1="65" x2="270" y2="65" stroke="#3B82F6" stroke-width="1"/><line x1="180" y1="80" x2="250" y2="80" stroke="#3B82F6" stroke-width="1"/><rect x="165" y="110" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.1"/><line x1="175" y1="125" x2="275" y2="125" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="260" y2="145" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Student Attendance & Performance Tracker.', 3),

('E-Learning Platform with Video Streaming', 'Course management, video lessons, quizzes, certificates, progress tracking, M-Pesa course payments, instructor dashboard.',
 'student', ARRAY['PHP', 'Laravel', 'Vue.js', 'MySQL', 'M-Pesa API', 'FFmpeg', 'AWS S3'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="270" height="50" rx="4" fill="#10B981" opacity="0.15"/><rect x="30" y="35" width="250" height="30" rx="3" fill="#10B981" opacity="0.3"/><rect x="20" y="90" width="130" height="90" rx="4" fill="#3B82F6" opacity="0.15"/><circle cx="85" cy="135" r="25" stroke="#3B82F6" stroke-width="2" fill="none"/><polygon points="75,125 75,145 95,135" fill="#3B82F6"/><rect x="165" y="90" width="130" height="90" rx="4" fill="#3B82F6" opacity="0.1"/><line x1="175" y1="105" x2="275" y2="105" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="125" x2="260" y2="125" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="250" y2="145" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><rect x="20" y="160" width="270" height="30" rx="4" fill="#10B981" opacity="0.1"/><text x="145" y="180" font-family="system-ui" font-size="10" fill="#10B981" text-anchor="middle">Progress: 65% ████████░░</text></svg>',
 'Hi G & T Core, I''d like a live demo of the E-Learning Platform with Video Streaming.', 4),

-- E-Commerce & Web
('Multi-Vendor E-Commerce Platform', 'Vendor storefronts, catalog management, cart, order tracking, mobile money checkout, commission system, vendor payouts.',
 'ecommerce', ARRAY['Laravel', 'Vue.js', 'MySQL', 'M-Pesa API', 'Stripe', 'Docker'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#3B82F6" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="140" rx="4" fill="#3B82F6" opacity="0.15"/><rect x="25" y="30" width="120" height="30" rx="3" fill="#3B82F6" opacity="0.3"/><line x1="30" y1="75" x2="130" y2="75" stroke="#3B82F6" stroke-width="1"/><line x1="30" y1="95" x2="120" y2="95" stroke="#3B82F6" stroke-width="1"/><line x1="30" y1="115" x2="110" y2="115" stroke="#3B82F6" stroke-width="1"/><rect x="165" y="25" width="130" height="65" rx="4" fill="#10B981" opacity="0.15"/><rect x="170" y="30" width="120" height="25" rx="3" fill="#10B981" opacity="0.3"/><circle cx="235" cy="70" r="15" stroke="#10B981" stroke-width="2" fill="none"/><path d="M235 60 L235 70 L245 80" stroke="#10B981" stroke-width="2" fill="none"/><rect x="165" y="110" width="130" height="55" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="125" x2="275" y2="125" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="255" y2="145" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Multi-Vendor E-Commerce Platform.', 5),

('Restaurant Ordering & Delivery System', 'Multi-branch menu management, table QR ordering, kitchen display, rider dispatch, M-Pesa/card payments, loyalty program.',
 'ecommerce', ARRAY['Node.js', 'React Native', 'PostgreSQL', 'M-Pesa API', 'WebSockets', 'Google Maps API'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#3B82F6" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><rect x="30" y="35" width="110" height="20" rx="3" fill="#3B82F6" opacity="0.3"/><line x1="35" y1="65" x2="130" y2="65" stroke="#3B82F6" stroke-width="1"/><line x1="35" y1="80" x2="120" y2="80" stroke="#3B82F6" stroke-width="1"/><rect x="165" y="25" width="130" height="70" rx="4" fill="#10B981" opacity="0.15"/><rect x="175" y="35" width="110" height="20" rx="3" fill="#10B981" opacity="0.3"/><circle cx="230" cy="60" r="15" stroke="#10B981" stroke-width="2" fill="none"/><path d="M230 50 L230 60 L240 70" stroke="#10B981" stroke-width="2" fill="none"/><rect x="20" y="110" width="270" height="80" rx="4" fill="#10B981" opacity="0.1"/><line x1="30" y1="125" x2="270" y2="125" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="30" y1="145" x2="260" y2="145" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="30" y1="165" x2="240" y2="165" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Restaurant Ordering & Delivery System.', 6),

('Real Estate Property Listing Platform', 'Property listings, agent profiles, virtual tours, inquiry management, mortgage calculator, M-Pesa deposit payments, admin CRM.',
 'ecommerce', ARRAY['Python', 'Django', 'React', 'PostgreSQL', 'M-Pesa API', 'Cloudinary', 'Mapbox'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#3B82F6" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="140" rx="4" fill="#3B82F6" opacity="0.1"/><rect x="30" y="35" width="110" height="25" rx="3" fill="#3B82F6" opacity="0.3"/><rect x="30" y="70" width="50" height="50" rx="4" fill="#3B82F6" opacity="0.2"/><rect x="90" y="70" width="50" height="50" rx="4" fill="#10B981" opacity="0.2"/><rect x="30" y="130" width="50" height="50" rx="4" fill="#10B981" opacity="0.2"/><rect x="90" y="130" width="50" height="50" rx="4" fill="#3B82F6" opacity="0.2"/><rect x="165" y="25" width="130" height="140" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="35" x2="275" y2="35" stroke="#10B981" stroke-width="1"/><line x1="175" y1="65" x2="260" y2="65" stroke="#10B981" stroke-width="1"/><line x1="175" y1="95" x2="250" y2="95" stroke="#10B981" stroke-width="1"/><line x1="175" y1="125" x2="275" y2="125" stroke="#10B981" stroke-width="1"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Real Estate Property Listing Platform.', 7),

('B2B Wholesale Ordering Portal', 'Tiered pricing, bulk discounts, credit accounts, reorder reminders, inventory sync, sales rep mobile app, M-Pesa/Bank payments.',
 'ecommerce', ARRAY['Java', 'Spring Boot', 'Vue.js', 'PostgreSQL', 'M-Pesa API', 'Redis', 'Kubernetes'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#3B82F6" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="270" height="70" rx="4" fill="#3B82F6" opacity="0.1"/><rect x="30" y="35" width="250" height="50" rx="3" fill="#3B82F6" opacity="0.2"/><rect x="20" y="110" width="130" height="70" rx="4" fill="#10B981" opacity="0.15"/><rect x="30" y="120" width="110" height="20" rx="3" fill="#10B981" opacity="0.3"/><line x1="35" y1="150" x2="130" y2="150" stroke="#10B981" stroke-width="1"/><line x1="35" y1="165" x2="120" y2="165" stroke="#10B981" stroke-width="1"/><rect x="165" y="110" width="130" height="70" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="120" x2="275" y2="120" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="140" x2="260" y2="140" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="160" x2="250" y2="160" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the B2B Wholesale Ordering Portal.', 8),

-- Both (Hybrid)
('Hybrid E-Commerce & IT Service Management System', 'Hardware store, repair booking, delivery zone pricing, loyalty tiers, support chat, inventory, invoicing.',
 'both', ARRAY['PHP', 'Laravel', 'MySQL', 'HTML/CSS', 'JavaScript', 'M-Pesa API', 'Vue.js'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="70" rx="4" fill="#10B981" opacity="0.2"/><line x1="30" y1="40" x2="120" y2="40" stroke="#10B981" stroke-width="2"/><line x1="30" y1="55" x2="110" y2="55" stroke="#10B981" stroke-width="1"/><line x1="30" y1="70" x2="100" y2="70" stroke="#10B981" stroke-width="1"/><rect x="165" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.2"/><rect x="170" y="30" width="120" height="25" rx="3" fill="#3B82F6" opacity="0.3"/><rect x="170" y="65" width="50" height="20" rx="3" fill="#3B82F6" opacity="0.4"/><rect x="230" y="65" width="55" height="20" rx="3" fill="#10B981" opacity="0.4"/><rect x="20" y="110" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><circle cx="85" cy="145" r="18" stroke="#3B82F6" stroke-width="2" fill="none"/><path d="M85 135 L85 145 L95 155" stroke="#3B82F6" stroke-width="2" fill="none"/><rect x="165" y="110" width="130" height="70" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="125" x2="275" y2="125" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="260" y2="145" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><rect x="180" y="160" width="80" height="15" rx="3" fill="#10B981" opacity="0.3"/><text x="220" y="171" font-family="system-ui" font-size="8" fill="#10B981" text-anchor="middle">CHAT</text></svg>',
 'Hi G & T Core, I''d like a live demo of the Hybrid E-Commerce & IT Service Management System.', 9),

('Healthcare Clinic Management System', 'Patient records, appointment booking, pharmacy inventory, lab results, insurance claims, M-Pesa billing, SMS reminders, doctor/nurse mobile apps.',
 'both', ARRAY['Node.js', 'React', 'React Native', 'PostgreSQL', 'M-Pesa API', 'TypeScript', 'Docker'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#10B981" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="130" height="70" rx="4" fill="#10B981" opacity="0.15"/><rect x="30" y="35" width="110" height="20" rx="3" fill="#10B981" opacity="0.3"/><line x1="35" y1="65" x2="130" y2="65" stroke="#10B981" stroke-width="1"/><line x1="35" y1="80" x2="120" y2="80" stroke="#10B981" stroke-width="1"/><rect x="165" y="25" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><rect x="175" y="35" width="110" height="20" rx="3" fill="#3B82F6" opacity="0.3"/><circle cx="230" cy="60" r="15" stroke="#3B82F6" stroke-width="2" fill="none"/><path d="M230 50 L230 60 L240 70" stroke="#3B82F6" stroke-width="2" fill="none"/><rect x="20" y="110" width="130" height="70" rx="4" fill="#3B82F6" opacity="0.15"/><rect x="30" y="120" width="50" height="50" rx="4" fill="#3B82F6" opacity="0.2"/><rect x="90" y="120" width="50" height="50" rx="4" fill="#10B981" opacity="0.2"/><rect x="165" y="110" width="130" height="70" rx="4" fill="#10B981" opacity="0.1"/><line x1="175" y1="120" x2="275" y2="120" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="140" x2="260" y2="140" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="160" x2="250" y2="160" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Healthcare Clinic Management System.', 10),

('Logistics & Fleet Management Platform', 'Vehicle tracking, route optimization, driver management, fuel monitoring, maintenance scheduling, client portal, M-Pesa payments, analytics.',
 'both', ARRAY['Python', 'FastAPI', 'Vue.js', 'PostgreSQL', 'PostGIS', 'M-Pesa API', 'Redis', 'Celery'],
 '<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="300" height="180" rx="8" stroke="#3B82F6" stroke-width="2" fill="#0F172A"/><rect x="20" y="25" width="270" height="50" rx="4" fill="#3B82F6" opacity="0.1"/><rect x="30" y="35" width="250" height="30" rx="3" fill="#3B82F6" opacity="0.2"/><rect x="20" y="90" width="130" height="90" rx="4" fill="#10B981" opacity="0.15"/><circle cx="85" cy="135" r="25" stroke="#10B981" stroke-width="2" fill="none"/><circle cx="85" cy="135" r="12" stroke="#10B981" stroke-width="2" fill="none"/><line x1="85" y1="125" x2="85" y2="110" stroke="#10B981" stroke-width="2"/><line x1="85" y1="135" x2="100" y2="140" stroke="#10B981" stroke-width="2"/><rect x="165" y="90" width="130" height="90" rx="4" fill="#3B82F6" opacity="0.1"/><line x1="175" y1="105" x2="275" y2="105" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="125" x2="260" y2="125" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/><line x1="175" y1="145" x2="250" y2="145" stroke="#3B82F6" stroke-width="1" stroke-dasharray="3,3"/></svg>',
 'Hi G & T Core, I''d like a live demo of the Logistics & Fleet Management Platform.', 11);

-- FAQs
INSERT INTO faqs (question, answer, display_order) VALUES
('How much does it cost?', 'It depends on features and deadline. You get a clear quote before work starts — no surprises.', 1),
('How long does it take?', 'You get a timeline with your quote. Simple sites take 1–2 weeks; complex systems take 4–12 weeks depending on scope.', 2),
('Can you integrate M-Pesa?', 'Yes, through the Daraja API, including STK Push for seamless mobile money checkout, B2C for payouts, and C2B for paybill/till number.', 3),
('Will you do my final-year project for me?', 'No. We guide, review, and explain so you can build and defend it yourself. Check your university''s rules on outside help before engaging us.', 4),
('What do business clients receive?', 'Source code, database SQL file, deployment setup, admin credentials, API documentation, and a live walkthrough so your team can run it independently.', 5),
('Do you provide ongoing support after launch?', 'Yes. We offer monthly maintenance plans covering security updates, backups, monitoring, bug fixes, and feature enhancements. IT Support packages available.', 6),
('What technologies do you use?', 'We work with PHP/Laravel, Python/Django/FastAPI, Node.js/Express, Java/Spring Boot, Vue.js, React, PostgreSQL, MySQL, MongoDB, Redis, Docker, and M-Pesa Daraja API.', 7),
('Can you help with server setup and deployment?', 'Yes. We handle Linux server setup (Ubuntu/Debian), Nginx, Docker, SSL certificates, CI/CD pipelines, and cloud deployment (AWS, DigitalOcean, Linode).', 8);

-- Process Steps
INSERT INTO process_steps (step_number, title, description, display_order) VALUES
(1, 'Share Your Topic or Brief', 'Send your project title, proposal, or business goals. We listen, ask clarifying questions, and confirm scope.', 1),
(2, 'Architecture & Quote', 'Get a timeline, feature breakdown, tech stack recommendation, and affordable student/SME quote. No hidden costs — everything is clear before work starts.', 2),
(3, 'Build & Progress Demos', 'Regular previews keep you updated. Students build with our guidance — you write the code, we review and explain. Business clients get staged demos.', 3),
(4, 'Testing & QA', 'We run unit tests, integration tests, security audits, and performance checks. Students get mock defense prep; businesses get UAT support.', 4),
(5, 'Handover & Defense Prep', 'Businesses get source code, SQL file, deployment setup, API docs, and walkthrough. Students get deployment help, code review, and mock defense sessions.', 5);
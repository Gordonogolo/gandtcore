-- ========================================
-- SUPABASE SCHEMA FOR G & T CORE (REDESIGNED)
-- Two-Division Structure: Solutions + Academy
-- Run this in Supabase SQL Editor
-- ========================================

-- Enable UUID extension (use gen_random_uuid if uuid-ossp not available)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ========================================
-- DIVISIONS TABLE (Parent brand structure)
-- ========================================
CREATE TABLE divisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE, -- 'solutions', 'academy'
  name TEXT NOT NULL, -- 'G&T Core Solutions', 'G&T Core Academy'
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  hero_headline TEXT NOT NULL,
  hero_subheadline TEXT NOT NULL,
  hero_cta_primary_text TEXT NOT NULL,
  hero_cta_primary_href TEXT NOT NULL,
  hero_cta_secondary_text TEXT,
  hero_cta_secondary_href TEXT,
  hero_visual_svg TEXT, -- inline SVG for hero illustration
  accent_color TEXT NOT NULL DEFAULT '#10B981', -- division-specific accent
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_divisions_order ON divisions(display_order);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_divisions_updated_at
  BEFORE UPDATE ON divisions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- SERVICES TABLE (now division-scoped)
-- ========================================
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id UUID NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
  slug TEXT NOT NULL, -- 'custom-software', 'web-development', etc.
  title TEXT NOT NULL,
  short_description TEXT NOT NULL, -- for cards/previews
  full_description TEXT NOT NULL, -- for detail pages
  benefits TEXT[] NOT NULL DEFAULT '{}', -- business benefits
  examples TEXT[] NOT NULL DEFAULT '{}', -- example applications
  icon_name TEXT, -- icon identifier
  icon_svg TEXT, -- inline SVG
  features TEXT[] NOT NULL DEFAULT '{}', -- detailed features list
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE, -- for homepage highlight
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_division ON services(division_id);
CREATE INDEX idx_services_order ON services(display_order);
CREATE INDEX idx_services_slug ON services(slug);

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- PORTFOLIO PROJECTS TABLE (enhanced for case studies)
-- ========================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id UUID NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
  slug TEXT NOT NULL, -- URL-friendly identifier
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Custom Software', 'Web Development', 'Business Automation', etc.
  short_description TEXT NOT NULL, -- for cards
  full_description TEXT NOT NULL, -- for case study page
  business_problem TEXT, -- problem addressed
  solution TEXT, -- implemented/proposed solution
  technology_stack TEXT[] NOT NULL DEFAULT '{}', -- array of tech used
  key_features TEXT[] NOT NULL DEFAULT '{}',
  screenshots TEXT[] NOT NULL DEFAULT '{}', -- URLs to images
  thumbnail_svg TEXT, -- inline SVG for card preview
  project_status TEXT NOT NULL DEFAULT 'completed', -- 'completed', 'in-progress', 'prototype', 'demo'
  client_type TEXT, -- 'business', 'startup', 'educational', 'internal'
  project_url TEXT, -- live demo URL if available
  github_url TEXT, -- source code if public
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_division ON projects(division_id);
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_projects_order ON projects(display_order);

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- PROCESS STEPS TABLE (division-scoped)
-- ========================================
CREATE TABLE process_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id UUID NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
  step_number INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  details TEXT[] NOT NULL DEFAULT '{}', -- additional detail points
  icon_name TEXT,
  icon_svg TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_process_division ON process_steps(division_id);
CREATE INDEX idx_process_order ON process_steps(display_order);

CREATE TRIGGER update_process_updated_at
  BEFORE UPDATE ON process_steps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- FAQ TABLE (division-scoped)
-- ========================================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id UUID REFERENCES divisions(id) ON DELETE CASCADE, -- NULL = general/parent FAQ
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_faqs_division ON faqs(division_id);
CREATE INDEX idx_faqs_order ON faqs(display_order);

CREATE TRIGGER update_faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- TEAM MEMBERS TABLE (for About page)
-- ========================================
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  photo_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  twitter_url TEXT,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_team_order ON team_members(display_order);

CREATE TRIGGER update_team_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- COMPANY VALUES TABLE (for About page)
-- ========================================
CREATE TABLE company_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT,
  icon_svg TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_values_order ON company_values(display_order);

CREATE TRIGGER update_values_updated_at
  BEFORE UPDATE ON company_values
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- CONTACT INFO TABLE (global)
-- ========================================
CREATE TABLE contact_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number TEXT NOT NULL DEFAULT '+254794843896',
  call_number TEXT NOT NULL DEFAULT '+254734994754',
  email TEXT NOT NULL DEFAULT 'hello@gandtcore.com',
  location TEXT NOT NULL DEFAULT 'Nairobi, Kenya',
  hours TEXT NOT NULL DEFAULT 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)',
  whatsapp_default_message TEXT NOT NULL DEFAULT 'Hi G & T Core, I''d like to inquire about your services.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
-- SITE SETTINGS TABLE (global)
-- ========================================
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT NOT NULL DEFAULT 'G & T Core',
  parent_tagline TEXT NOT NULL DEFAULT 'Technology. Innovation. Digital Solutions.',
  hero_headline TEXT,
  hero_subheadline TEXT,
  meta_title TEXT,
  meta_description TEXT NOT NULL DEFAULT 'G&T Core provides custom software development, web applications, IT consultancy and technology education in Nairobi, Kenya.',
  og_image_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- INQUIRY SUBMISSIONS TABLE (dual forms)
-- ========================================
CREATE TABLE inquiry_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_slug TEXT NOT NULL, -- 'solutions' or 'academy'
  form_type TEXT NOT NULL,
  -- Business form fields
  full_name TEXT NOT NULL,
  company_organization TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_required TEXT,
  project_description TEXT,
  estimated_budget TEXT,
  preferred_contact TEXT,
  -- Academy form fields
  area_of_interest TEXT,
  current_skill_level TEXT,
  mentorship_type TEXT,
  additional_info TEXT,
  -- Common
  status TEXT NOT NULL DEFAULT 'new', -- 'new', 'contacted', 'qualified', 'closed'
  source_page TEXT, -- which page they submitted from
  user_agent TEXT,
  ip_hash TEXT, -- hashed for privacy
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_inquiries_division ON inquiry_submissions(division_slug);
CREATE INDEX idx_inquiries_status ON inquiry_submissions(status);
CREATE INDEX idx_inquiries_created ON inquiry_submissions(created_at DESC);

CREATE TRIGGER update_inquiries_updated_at
  BEFORE UPDATE ON inquiry_submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiry_submissions ENABLE ROW LEVEL SECURITY;

-- Public read access for content tables (active only)
CREATE POLICY "Public read divisions" ON divisions FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read services" ON services FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read process_steps" ON process_steps FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read faqs" ON faqs FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read team_members" ON team_members FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read company_values" ON company_values FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read contact_info" ON contact_info FOR SELECT USING (TRUE);
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (TRUE);

-- Public insert for inquiries (lead generation)
CREATE POLICY "Public insert inquiries" ON inquiry_submissions FOR INSERT WITH CHECK (TRUE);

-- Admin full access (requires app_metadata role = 'admin')
CREATE POLICY "Admin all divisions" ON divisions FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all services" ON services FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all projects" ON projects FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all process_steps" ON process_steps FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all faqs" ON faqs FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all team_members" ON team_members FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all company_values" ON company_values FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all contact_info" ON contact_info FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all site_settings" ON site_settings FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
CREATE POLICY "Admin all inquiries" ON inquiry_submissions FOR ALL USING (
  auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);

-- ========================================
-- GRANTS
-- ========================================
GRANT SELECT ON divisions, services, projects, process_steps, faqs, team_members, company_values, contact_info, site_settings TO anon, authenticated;
GRANT INSERT ON inquiry_submissions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON divisions, services, projects, process_steps, faqs, team_members, company_values, contact_info, site_settings TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- ========================================
-- INITIAL DATA
-- ========================================

-- Site Settings
INSERT INTO site_settings (site_name, parent_tagline, hero_headline, hero_subheadline, meta_title, meta_description)
SELECT 'G & T Core', 'Technology. Innovation. Digital Solutions.',
       'We design and develop intelligent digital solutions that help businesses streamline operations, improve efficiency and grow with confidence.',
       'From custom software and web applications to business automation and IT consultancy, we help organizations use technology to solve real operational challenges.',
       'G & T Core | Technology. Innovation. Digital Solutions.',
       'G&T Core provides custom software development, web applications, IT consultancy and technology education in Nairobi, Kenya. We deliver smart technology solutions for modern businesses and practical technology learning for aspiring developers.'
WHERE NOT EXISTS (SELECT 1 FROM site_settings);

-- Contact Info
INSERT INTO contact_info (whatsapp_number, call_number, email, location, hours, whatsapp_default_message)
SELECT '+254794843896', '+254734994754', 'hello@gandtcore.com', 'Nairobi, Kenya', 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)', 'Hi G & T Core, I''d like to inquire about your services.'
WHERE NOT EXISTS (SELECT 1 FROM contact_info);

-- Divisions
INSERT INTO divisions (slug, name, tagline, description, hero_headline, hero_subheadline, hero_cta_primary_text, hero_cta_primary_href, hero_cta_secondary_text, hero_cta_secondary_href, accent_color, display_order)
SELECT 'solutions', 'G&T Core Solutions', 'Smart Technology Solutions for Modern Businesses.',
       'Professional software development and IT solutions for businesses, startups and organizations. We build custom software, web applications, and business automation systems that solve real operational challenges.',
       'Digital Solutions Built Around Your Business.',
       'From custom software and web applications to business automation and IT consultancy, we help organizations use technology to solve real operational challenges.',
       'Discuss Your Project', '/contact?division=solutions',
       'Explore Our Portfolio', '/portfolio?division=solutions',
       '#10B981', 1
WHERE NOT EXISTS (SELECT 1 FROM divisions WHERE slug = 'solutions');

INSERT INTO divisions (slug, name, tagline, description, hero_headline, hero_subheadline, hero_cta_primary_text, hero_cta_primary_href, hero_cta_secondary_text, hero_cta_secondary_href, accent_color, display_order)
SELECT 'academy', 'G&T Core Academy', 'Learn. Build. Innovate.',
       'Practical technology learning, programming mentorship and technical guidance for students and aspiring developers. We help you build real skills through hands-on projects and expert mentorship.',
       'Build Your Future in Technology.',
       'Develop practical programming and software development skills through structured mentorship, hands-on learning and technical guidance.',
       'Start Learning', '/contact?division=academy',
       'View Courses', '/academy#courses',
       '#3B82F6', 2
WHERE NOT EXISTS (SELECT 1 FROM divisions WHERE slug = 'academy');

-- Services for Solutions Division
INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'custom-software', 'Custom Software Development',
       'Build software tailored to your business workflows and operational requirements.',
       'We develop custom software solutions designed specifically for your business processes. From requirement analysis to deployment, we create applications that fit your exact needs — not generic off-the-shelf products that force you to change how you work.',
       ARRAY['Fits your exact business processes', 'Scalable as you grow', 'Full ownership of code and IP', 'Integration with existing systems', 'Competitive advantage through uniqueness'],
       ARRAY['Inventory management systems', 'School management systems', 'Hospital and clinic management systems', 'Customer management systems (CRM)', 'Business management platforms', 'Enterprise workflow systems', 'Point of sale (POS) systems', 'HR and payroll platforms'],
       'code',
       ARRAY['Requirements analysis and system design', 'Agile development with regular demos', 'Database design and optimization', 'API development and integrations', 'User acceptance testing', 'Deployment and go-live support', 'Documentation and knowledge transfer', 'Post-launch maintenance'],
       1, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'custom-software' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'web-development', 'Web Development',
       'Professional, responsive websites designed to establish your online presence and generate business opportunities.',
       'We create modern, performant websites that represent your brand professionally and convert visitors into customers. Every site is built mobile-first, SEO-ready, and optimized for speed.',
       ARRAY['Mobile-first responsive design', 'SEO-optimized from the ground up', 'Fast loading speeds', 'Easy content management', 'Analytics and tracking ready', 'Secure and maintained'],
       ARRAY['Corporate websites', 'Business websites', 'E-commerce platforms', 'Landing pages for campaigns', 'Portfolio websites', 'Booking and appointment websites', 'Multi-language websites', 'Progressive Web Apps (PWA)'],
       'globe',
       ARRAY['Custom design (no templates)', 'CMS integration (WordPress, headless)', 'E-commerce functionality', 'Performance optimization', 'Accessibility compliance (WCAG)', 'SSL and security hardening', 'Ongoing maintenance plans', 'Content migration support'],
       2, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'web-development' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'web-applications', 'Web Application Development',
       'Develop secure, responsive and scalable browser-based applications for your business operations.',
       'We build custom web applications that run in any browser — no installation required. From customer portals to internal management dashboards, we create tools your team actually wants to use.',
       ARRAY['Accessible from anywhere', 'No installation or updates needed', 'Cross-platform compatibility', 'Real-time data synchronization', 'Role-based access control', 'Audit trails and compliance'],
       ARRAY['Customer portals', 'Administrative dashboards', 'Reporting and analytics platforms', 'Online management systems', 'Internal business applications', 'Vendor/supplier portals', 'Learning management systems', 'Project management tools'],
       'layout',
       ARRAY['Modern frontend (React, Vue, etc.)', 'Robust backend APIs', 'Database design', 'Authentication & authorization', 'Real-time features (WebSockets)', 'File upload and management', 'Export and reporting', 'Automated testing'],
       3, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'web-applications' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'business-automation', 'Business Automation',
       'Streamline repetitive processes and improve operational efficiency through intelligent automation.',
       'We identify manual, repetitive tasks in your business and automate them. Reduce errors, save time, and let your team focus on high-value work.',
       ARRAY['Reduced manual errors', 'Faster process completion', '24/7 operation without staff', 'Consistent output quality', 'Cost reduction over time', 'Scalable without hiring'],
       ARRAY['Workflow automation', 'Data processing automation', 'Report generation automation', 'Third-party system integrations', 'Email and notification automation', 'Document generation', 'Invoice and billing automation', 'Inventory sync across channels'],
       'zap',
       ARRAY['Process analysis and mapping', 'Automation design', 'Integration with existing tools', 'Testing and validation', 'Staff training', 'Monitoring and alerting', 'Continuous improvement'],
       4, FALSE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'business-automation' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'database-solutions', 'Database Solutions',
       'Design and implement structured, performant database systems for your applications.',
       'Well-designed databases are the foundation of reliable software. We architect, optimize, and maintain database systems that scale with your business.',
       ARRAY['Optimized query performance', 'Data integrity and consistency', 'Scalable architecture', 'Backup and recovery strategies', 'Security and access control', 'Compliance-ready'],
       ARRAY['Database architecture and design', 'MySQL/PostgreSQL development', 'Database optimization and tuning', 'Data migration and ETL', 'Reporting and analytics queries', 'Backup and disaster recovery', 'Replication and high availability', 'Cloud database setup (AWS RDS, etc.)'],
       'database',
       ARRAY['Schema design and normalization', 'Index optimization', 'Query performance tuning', 'Migration scripts', 'Monitoring and alerting', 'Capacity planning', 'Security hardening', 'Documentation'],
       5, FALSE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'database-solutions' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'it-consultancy', 'IT Consultancy & Support',
       'Practical IT guidance and technical support to help your organization make smarter technology decisions.',
       'We provide expert IT advisory and hands-on support — whether you need infrastructure assessment, system administration, or ongoing technical partnership.',
       ARRAY['Unbiased technology advice', 'Cost optimization', 'Risk reduction', 'Vendor management', 'Team upskilling', 'Strategic technology roadmap'],
       ARRAY['IT infrastructure assessment', 'Network design and support', 'Server and cloud management', 'Security audits', 'Software deployment and configuration', 'IT maintenance contracts', 'Helpdesk and technical support', 'Disaster recovery planning'],
       'monitor',
       ARRAY['Infrastructure audit', 'Technology strategy', 'Vendor evaluation', 'Implementation oversight', 'Staff training', 'Ongoing support SLA', 'Documentation', 'Quarterly reviews'],
       6, FALSE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'it-consultancy' AND division_id = d.id);

-- Services for Academy Division
INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'programming-mentorship', 'Programming Mentorship',
       'One-on-one guidance to develop your programming skills and problem-solving abilities.',
       'Personalized mentorship sessions tailored to your learning goals. Whether you are starting out or advancing your skills, we provide structured guidance, code reviews, and real-world project experience.',
       ARRAY['Personalized learning path', 'Real-time code review', 'Industry best practices', 'Project-based learning', 'Career guidance', 'Interview preparation'],
       ARRAY['Weekly 1-on-1 sessions', 'Code review and feedback', 'Project planning guidance', 'Debugging strategies', 'Portfolio development', 'Technical interview prep', 'Open source contribution guidance'],
       'graduation-cap',
       ARRAY['Initial skill assessment', 'Custom curriculum design', 'Weekly mentorship calls', 'Code review sessions', 'Project milestones', 'Progress tracking', 'Career advice', 'Certificate of completion'],
       1, TRUE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'programming-mentorship' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'web-development-training', 'Web Development Training',
       'Comprehensive training in modern web development — from fundamentals to deployment.',
       'Learn to build complete web applications using current technologies. Our structured program covers frontend, backend, databases, and deployment with hands-on projects.',
       ARRAY['Full-stack curriculum', 'Hands-on projects', 'Modern tooling', 'Deployment skills', 'Portfolio projects', 'Industry-relevant skills'],
       ARRAY['HTML5, CSS3, JavaScript (ES6+)', 'React or Vue.js frontend', 'Node.js/Express or PHP/Laravel backend', 'Database design (SQL & NoSQL)', 'Authentication systems', 'REST API development', 'Git version control', 'Cloud deployment (Vercel, Netlify, AWS)'],
       'layout',
       ARRAY['12-week structured program', 'Weekly live coding sessions', 'Hands-on assignments', 'Capstone project', 'Code reviews', 'Peer collaboration', 'Technical support', 'Completion certificate'],
       2, TRUE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'web-development-training' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'database-training', 'Database Design & SQL Training',
       'Learn to design, query, and optimize databases — the backbone of every application.',
       'Master relational database design, SQL querying, and performance optimization. Essential skills for any backend or full-stack developer.',
       ARRAY['Data modeling skills', 'Advanced SQL proficiency', 'Performance tuning', 'Real-world scenarios', 'Migration techniques', 'Best practices'],
       ARRAY['Entity-relationship modeling', 'Normalization and denormalization', 'Complex queries and joins', 'Indexing strategies', 'Stored procedures', 'Transactions and concurrency', 'PostgreSQL and MySQL', 'Database migration scripts'],
       'database',
       ARRAY['Database design fundamentals', 'SQL from basics to advanced', 'Performance optimization', 'Practice with real datasets', 'Project: design a complete schema', 'Query tuning exercises', 'Assessment and feedback'],
       3, FALSE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'database-training' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'python-training', 'Python Programming Guidance',
       'Learn Python for web development, data analysis, automation, and backend systems.',
       'Python is one of the most versatile and in-demand languages. We guide you through practical Python development for real-world applications.',
       ARRAY['Versatile language skills', 'High job market demand', 'Clean code practices', 'Modern tooling', 'Project portfolio', 'Specialization options'],
       ARRAY['Python fundamentals', 'Object-oriented programming', 'Web frameworks (Django, FastAPI)', 'Database integration', 'Testing (pytest)', 'Virtual environments', 'Package management', 'Deployment'],
       'terminal',
       ARRAY['Python basics to advanced', 'Framework deep-dive (Django/FastAPI)', 'API development', 'Testing and debugging', 'Project: build a REST API', 'Code quality tools', 'Deployment strategies'],
       4, FALSE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'python-training' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'project-guidance', 'Technical Project Guidance',
       'Structured mentorship for your academic, personal, or portfolio projects.',
       'Get expert guidance on your software projects — from planning and architecture to implementation and deployment. We help you build it yourself, the right way.',
       ARRAY['Project planning', 'Architecture guidance', 'Technology selection', 'Code reviews', 'Problem solving', 'Deployment support'],
       ARRAY['Final-year project mentorship', 'Capstone project guidance', 'Portfolio project development', 'Hackathon preparation', 'Open source contributions', 'Research project support', 'Technical documentation'],
       'folder-git',
       ARRAY['Requirements clarification', 'System design and UML', 'Technology stack selection', 'Milestone planning', 'Weekly progress reviews', 'Code review sessions', 'Deployment guidance', 'Presentation preparation'],
       5, FALSE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'project-guidance' AND division_id = d.id);

INSERT INTO services (division_id, slug, title, short_description, full_description, benefits, examples, icon_name, features, display_order, is_featured)
SELECT d.id, 'code-reviews', 'Code Reviews & Debugging Mentorship',
       'Learn to write cleaner, more maintainable code through expert code reviews.',
       'Submit your code for detailed review sessions. Learn debugging techniques, design patterns, and industry standards that make you a better developer.',
       ARRAY['Better code quality', 'Learn best practices', 'Catch bugs early', 'Design patterns', 'Performance awareness', 'Security awareness'],
       ARRAY['Pull request reviews', 'Debugging walkthroughs', 'Refactoring guidance', 'Security issue identification', 'Performance optimization', 'Test coverage improvement', 'Documentation standards'],
       'bug',
       ARRAY['Submit code for review', 'Live review session', 'Detailed written feedback', 'Refactoring examples', 'Pattern explanations', 'Follow-up session', 'Best practices checklist'],
       6, FALSE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM services WHERE slug = 'code-reviews' AND division_id = d.id);

-- Projects for Solutions (demo projects - clearly labelled)
INSERT INTO projects (division_id, slug, title, category, short_description, full_description, business_problem, solution, technology_stack, key_features, thumbnail_svg, project_status, client_type, display_order, is_featured)
SELECT d.id, 'inventory-management-system', 'Inventory Management System', 'Custom Software',
       'A comprehensive inventory management system for a wholesale distributor with multi-warehouse support, automated reordering, and real-time stock visibility.',
       'A wholesale distributor needed to replace manual spreadsheet-based inventory tracking with a centralized system supporting multiple warehouses, barcode scanning, and automated purchase orders.',
       'We built a custom web application with role-based access for warehouse staff, managers, and finance. Features include real-time stock levels, automated reorder points, barcode integration, supplier management, and financial reporting.',
       ARRAY['Laravel', 'Vue.js', 'MySQL', 'Redis', 'Docker'],
       ARRAY['Multi-warehouse inventory tracking', 'Barcode scanning integration', 'Automated purchase orders', 'Role-based access control', 'Real-time dashboard', 'Supplier portal', 'Email/SMS alerts', 'Audit trail'],
       '<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#0F172A"/><rect x="20" y="30" width="360" height="40" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1"/><text x="40" y="55" fill="#10B981" font-size="14" font-family="system-ui">Inventory Management Dashboard</text><rect x="20" y="90" width="170" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><rect x="30" y="100" width="150" height="30" rx="4" fill="#10B981" opacity="0.2"/><text x="40" y="120" fill="#94A3B8" font-size="12" font-family="system-ui">Warehouse Overview</text><rect x="30" y="140" width="150" height="60" rx="4" fill="#10B981" opacity="0.1"/><text x="105" y="180" fill="#10B981" font-size="24" font-family="system-ui" text-anchor="middle">1,234</text><text x="105" y="200" fill="#64748B" font-size="11" font-family="system-ui" text-anchor="middle">Total Items</text><rect x="30" y="220" width="70" height="40" rx="4" fill="#EF4444" opacity="0.2"/><text x="65" y="245" fill="#EF4444" font-size="14" font-family="system-ui" text-anchor="middle">23 Low</text><rect x="110" y="220" width="70" height="40" rx="4" fill="#F59E0B" opacity="0.2"/><text x="145" y="245" fill="#F59E0B" font-size="14" font-family="system-ui" text-anchor="middle">45 Order</text><rect x="210" y="90" width="170" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><rect x="220" y="100" width="150" height="30" rx="4" fill="#3B82F6" opacity="0.2"/><text x="230" y="120" fill="#3B82F6" font-size="12" font-family="system-ui">Recent Activity</text><rect x="220" y="140" width="150" height="120" rx="4" fill="#10B981" opacity="0.05"/></svg>',
       'demo', 'business', 1, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'inventory-management-system' AND division_id = d.id);

INSERT INTO projects (division_id, slug, title, category, short_description, full_description, business_problem, solution, technology_stack, key_features, thumbnail_svg, project_status, client_type, display_order, is_featured)
SELECT d.id, 'school-management-platform', 'School Management Platform', 'Web Application',
       'A complete school management platform handling admissions, academics, finance, and communication for a K-12 institution.',
       'A growing school needed to digitize their operations — student records, fee collection, timetables, examinations, and parent communication — all in one platform.',
       'We developed a modular web application with separate portals for administrators, teachers, students, and parents. Includes admission workflows, fee management with M-Pesa integration, academic records, timetable generation, and SMS/email notifications.',
       ARRAY['PHP', 'Laravel', 'Vue.js', 'PostgreSQL', 'M-Pesa API', 'Twilio'],
       ARRAY['Student admissions workflow', 'Fee management with M-Pesa', 'Academic records & transcripts', 'Timetable generator', 'Parent/student portals', 'SMS/email notifications', 'Examination management', 'Reports & analytics'],
       '<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#0F172A"/><rect x="20" y="30" width="360" height="40" rx="8" fill="#1E293B" stroke="#3B82F6" stroke-width="1"/><text x="40" y="55" fill="#3B82F6" font-size="14" font-family="system-ui">School Management Platform</text><rect x="20" y="90" width="360" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><rect x="30" y="100" width="340" height="40" rx="4" fill="#3B82F6" opacity="0.1"/><text x="50" y="125" fill="#3B82F6" font-size="14" font-family="system-ui">Student Dashboard • Grade 10A • 45 Students</text><rect x="30" y="150" width="160" height="100" rx="4" fill="#10B981" opacity="0.1"/><text x="110" y="185" fill="#10B981" font-size="18" font-family="system-ui" text-anchor="middle">98.5%</text><text x="110" y="210" fill="#64748B" font-size="11" font-family="system-ui" text-anchor="middle">Attendance Rate</text><rect x="210" y="150" width="160" height="100" rx="4" fill="#3B82F6" opacity="0.1"/><text x="290" y="185" fill="#3B82F6" font-size="18" font-family="system-ui" text-anchor="middle">KES 2.4M</text><text x="290" y="210" fill="#64748B" font-size="11" font-family="system-ui" text-anchor="middle">Fees Collected</text></svg>',
       'demo', 'business', 2, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'school-management-platform' AND division_id = d.id);

INSERT INTO projects (division_id, slug, title, category, short_description, full_description, business_problem, solution, technology_stack, key_features, thumbnail_svg, project_status, client_type, display_order, is_featured)
SELECT d.id, 'ecommerce-platform', 'Multi-Vendor E-Commerce Platform', 'Web Development',
       'A marketplace platform enabling multiple vendors to sell products with centralized order management, commission tracking, and vendor payouts.',
       'An entrepreneur wanted to launch a Kenyan marketplace for local artisans and small businesses, needing vendor onboarding, product management, cart/checkout, M-Pesa payments, and automated vendor settlements.',
       'We built a Laravel + Vue.js marketplace with vendor dashboards, product catalog management, shopping cart, M-Pesa STK Push integration, commission calculation, and automated vendor payouts via B2C API.',
       ARRAY['Laravel', 'Vue.js', 'MySQL', 'M-Pesa Daraja API', 'Redis', 'Docker'],
       ARRAY['Vendor onboarding & KYC', 'Product catalog management', 'Shopping cart & checkout', 'M-Pesa STK Push integration', 'Commission & payout automation', 'Order tracking', 'Review & rating system', 'Admin analytics dashboard'],
       '<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#0F172A"/><rect x="20" y="30" width="360" height="40" rx="8" fill="#1E293B" stroke="#8B5CF6" stroke-width="1"/><text x="40" y="55" fill="#8B5CF6" font-size="14" font-family="system-ui">Multi-Vendor Marketplace</text><rect x="20" y="90" width="360" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><rect x="30" y="100" width="170" height="150" rx="4" fill="#8B5CF6" opacity="0.1"/><text x="115" y="135" fill="#8B5CF6" font-size="16" font-family="system-ui" text-anchor="middle">47</text><text x="115" y="160" fill="#64748B" font-size="11" font-family="system-ui" text-anchor="middle">Active Vendors</text><rect x="220" y="100" width="150" height="150" rx="4" fill="#10B981" opacity="0.1"/><text x="295" y="135" fill="#10B981" font-size="16" font-family="system-ui" text-anchor="middle">1,283</text><text x="295" y="160" fill="#64748B" font-size="11" font-family="system-ui" text-anchor="middle">Products</text><rect x="30" y="260" width="340" height="30" rx="4" fill="#F59E0B" opacity="0.15"/><text x="200" y="281" fill="#F59E0B" font-size="12" font-family="system-ui" text-anchor="middle">KES 12.7M • Monthly GMV</text></svg>',
       'demo', 'business', 3, TRUE
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'ecommerce-platform' AND division_id = d.id);

-- Projects for Academy (demo projects)
INSERT INTO projects (division_id, slug, title, category, short_description, full_description, technology_stack, key_features, thumbnail_svg, project_status, client_type, display_order, is_featured)
SELECT d.id, 'student-portfolio-system', 'Student Portfolio Management System', 'Learning Project',
       'A full-stack portfolio management system built by a final-year student under our mentorship. Features project showcase, blog, contact form, and admin CMS.',
       'A computer science student needed to build a portfolio website for their final year project defense. We provided mentorship on architecture, technology selection, implementation, and deployment.',
       ARRAY['PHP', 'Laravel', 'Vue.js', 'MySQL', 'Tailwind CSS'],
       ARRAY['Project showcase with filtering', 'Blog with markdown support', 'Contact form with email', 'Admin CMS for content', 'Responsive design', 'SEO optimized', 'Deployed on shared hosting'],
       '<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#0F172A"/><rect x="20" y="30" width="360" height="40" rx="8" fill="#1E293B" stroke="#3B82F6" stroke-width="1"/><text x="40" y="55" fill="#3B82F6" font-size="14" font-family="system-ui">Student Portfolio System</text><rect x="20" y="90" width="360" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><text x="200" y="150" fill="#3B82F6" font-size="14" font-family="system-ui" text-anchor="middle">Final Year Project</text><text x="200" y="180" fill="#64748B" font-size="12" font-family="system-ui" text-anchor="middle">Built with Laravel + Vue.js</text><rect x="150" y="200" width="100" height="40" rx="4" fill="#3B82F6" opacity="0.2"/><text x="200" y="228" fill="#3B82F6" font-size="13" font-family="system-ui" text-anchor="middle">View Live</text></svg>',
       'demo', 'educational', 1, TRUE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'student-portfolio-system' AND division_id = d.id);

INSERT INTO projects (division_id, slug, title, category, short_description, full_description, technology_stack, key_features, thumbnail_svg, project_status, client_type, display_order, is_featured)
SELECT d.id, 'e-learning-platform', 'E-Learning Platform Prototype', 'Learning Project',
       'A prototype e-learning platform with course management, video lessons, quizzes, and progress tracking — built as a mentorship capstone project.',
       'An aspiring developer wanted to build a complete e-learning platform to demonstrate full-stack skills. We guided the project from requirements through deployment.',
       ARRAY['Node.js', 'Express', 'React', 'MongoDB', 'TypeScript', 'FFmpeg'],
       ARRAY['Course & lesson management', 'Video streaming with progress', 'Quiz system with scoring', 'Certificate generation', 'Instructor dashboard', 'Student progress tracking', 'Payment integration ready'],
       '<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#0F172A"/><rect x="20" y="30" width="360" height="40" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1"/><text x="40" y="55" fill="#10B981" font-size="14" font-family="system-ui">E-Learning Platform Prototype</text><rect x="20" y="90" width="360" height="180" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1"/><text x="200" y="150" fill="#10B981" font-size="14" font-family="system-ui" text-anchor="middle">Capstone Project</text><text x="200" y="180" fill="#64748B" font-size="12" font-family="system-ui" text-anchor="middle">MERN Stack • Video Streaming</text><rect x="150" y="200" width="100" height="40" rx="4" fill="#10B981" opacity="0.2"/><text x="200" y="228" fill="#10B981" font-size="13" font-family="system-ui" text-anchor="middle">View Demo</text></svg>',
       'demo', 'educational', 2, TRUE
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'e-learning-platform' AND division_id = d.id);

-- Process Steps for Solutions
INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 1, 'Discovery & Consultation', 'We start by understanding your business, challenges, and goals through structured conversations.', ARRAY['Stakeholder interviews', 'Current system analysis', 'Requirements gathering', 'Feasibility assessment'], 1
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 1);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 2, 'Planning & Proposal', 'We define scope, timeline, technology stack, and investment in a detailed proposal.', ARRAY['Technical specification', 'Project timeline', 'Cost breakdown', 'Risk assessment', 'Success criteria'], 2
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 2);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 3, 'Design & Development', 'We build your solution using agile methodology with regular demos and feedback.', ARRAY['UI/UX design', 'Database design', 'Backend API development', 'Frontend development', 'Integration work', 'Regular sprint demos'], 3
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 3);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 4, 'Testing & Quality Assurance', 'Comprehensive testing ensures reliability, security, and usability.', ARRAY['Unit & integration testing', 'User acceptance testing', 'Security testing', 'Performance testing', 'Cross-browser/device testing'], 4
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 4);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 5, 'Deployment & Handover', 'We deploy to your infrastructure and provide complete documentation and training.', ARRAY['Production deployment', 'Data migration', 'Administrator training', 'User guides', 'Source code handover', '30-day support'], 5
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 5);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 6, 'Maintenance & Support', 'Ongoing support, updates, and enhancements as your business evolves.', ARRAY['Monitoring & alerting', 'Security updates', 'Performance optimization', 'Feature enhancements', 'SLA-based support', 'Quarterly reviews'], 6
FROM divisions d WHERE d.slug = 'solutions'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 6);

-- Process Steps for Academy
INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 1, 'Skill Assessment', 'We evaluate your current skills, learning style, and goals to create a personalized plan.', ARRAY['Technical assessment', 'Goal setting', 'Learning style analysis', 'Timeline planning'], 1
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 1);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 2, 'Custom Curriculum', 'We design a structured learning path with milestones, projects, and resources.', ARRAY['Topic sequencing', 'Project selection', 'Resource curation', 'Milestone definition'], 2
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 2);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 3, 'Guided Learning', 'Weekly mentorship sessions with hands-on coding, code reviews, and problem-solving.', ARRAY['Live coding sessions', 'Code review & feedback', 'Debugging guidance', 'Best practices'], 3
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 3);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 4, 'Project Building', 'Apply your skills to real projects that build your portfolio and confidence.', ARRAY['Project planning', 'Architecture guidance', 'Implementation support', 'Deployment'], 4
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 4);

INSERT INTO process_steps (division_id, step_number, title, description, details, display_order)
SELECT d.id, 5, 'Career Preparation', 'Portfolio review, interview preparation, and guidance on next steps.', ARRAY['Portfolio polish', 'Technical interview prep', 'LinkedIn/GitHub optimization', 'Job search strategy'], 5
FROM divisions d WHERE d.slug = 'academy'
AND NOT EXISTS (SELECT 1 FROM process_steps WHERE division_id = d.id AND step_number = 5);

-- FAQs (General + Division-specific)
INSERT INTO faqs (division_id, question, answer, display_order) VALUES
-- General FAQs
(NULL, 'What is G&T Core?', 'G&T Core is a technology company based in Nairobi, Kenya, with two divisions: G&T Core Solutions (custom software development and IT consultancy for businesses) and G&T Core Academy (programming mentorship and technology education for students and aspiring developers).', 1),
(NULL, 'Where are you located?', 'We are based in Nairobi, Kenya, and serve clients across Kenya and internationally through remote collaboration.', 2),
(NULL, 'How can I contact you?', 'WhatsApp: +254 794 843 896 | Call: +254 734 994 754 | Email: hello@gandtcore.com. We respond within 24 hours on business days.', 3)

ON CONFLICT DO NOTHING;

-- Solutions FAQs
INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'How much does a custom software project cost?', 'Cost depends on scope, complexity, and timeline. We provide a detailed proposal with fixed pricing after the discovery phase. Typical projects range from KES 150,000 for simple applications to KES 2,000,000+ for enterprise systems.', 10
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'How long does development take?', 'Simple web applications: 4-8 weeks. Complex business systems: 3-6 months. We provide a detailed timeline in the proposal after understanding your requirements.', 11
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Do you integrate M-Pesa?', 'Yes. We integrate M-Pesa Daraja API including STK Push (customer payments), B2C (payouts), and C2B (paybill/till). We have built multiple production systems with M-Pesa integration.', 12
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'What technologies do you use?', 'We select the right tool for the job. Common choices: PHP/Laravel, Python/Django/FastAPI, Node.js/Express, Vue.js/React, PostgreSQL/MySQL, Docker, AWS/DigitalOcean.', 13
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Do you provide ongoing support?', 'Yes. We offer maintenance plans with SLAs covering security updates, monitoring, bug fixes, and feature enhancements. Support tiers available based on your needs.', 14
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Can you work with our existing team?', 'Absolutely. We can augment your team, work alongside your developers, or take full ownership of a project. We adapt to your workflow and tools.', 15
FROM divisions d WHERE d.slug = 'solutions'
ON CONFLICT DO NOTHING;

-- Academy FAQs
INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Do you do student assignments for them?', 'No. We provide mentorship, guidance, code reviews, and technical support so students can build and defend their own work. We uphold academic integrity.', 20
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'What programming languages do you teach?', 'We cover JavaScript/TypeScript, PHP, Python, SQL, HTML/CSS, and frameworks like Laravel, Vue.js, React, Node.js, Django. The curriculum adapts to your goals.', 21
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'How does mentorship work?', 'Weekly 1-on-1 video sessions (60-90 min) with hands-on coding, code reviews, project guidance, and career advice. Includes asynchronous support via chat.', 22
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Can you help with final year projects?', 'Yes. We mentor students through the entire process: topic selection, proposal, system design, implementation, testing, documentation, and defense preparation. You build it; we guide you.', 23
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'What is the time commitment?', 'Typical mentorship: 1-2 sessions per week plus 5-10 hours of independent practice. Programs run 8-16 weeks depending on goals. Flexible scheduling available.', 24
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

INSERT INTO faqs (division_id, question, answer, display_order)
SELECT d.id, 'Do you offer certificates?', 'Yes. Students who complete our structured programs receive a certificate of completion detailing the skills and projects covered.', 25
FROM divisions d WHERE d.slug = 'academy'
ON CONFLICT DO NOTHING;

-- Team Members (placeholder - update with real data)
INSERT INTO team_members (name, role, bio, display_order)
SELECT 'Founder / Lead Developer', 'Founder & Lead Developer', 'Full-stack developer with 5+ years building custom software, web applications, and business systems for clients in Kenya and beyond. Passionate about clean code, practical solutions, and mentoring the next generation.', 1
WHERE NOT EXISTS (SELECT 1 FROM team_members);

-- Company Values
INSERT INTO company_values (title, description, icon_name, display_order) VALUES
('Practical Solutions', 'We build technology that solves real problems — not technology for technology''s sake. Every feature has a purpose.', 'target', 1),
('Client Partnership', 'We work with you, not just for you. Your success is our success. We are invested in long-term relationships.', 'handshake', 2),
('Continuous Learning', 'Technology evolves fast. We stay current so you don''t have to. We bring modern, proven approaches to every project.', 'book-open', 3),
('Integrity First', 'We are honest about what is possible, what it costs, and how long it takes. No hidden surprises.', 'shield', 4),
('Empowerment', 'Whether it is a business client or a student, our goal is to transfer knowledge and build capability, not create dependency.', 'users', 5),
('Quality Craftsmanship', 'We take pride in clean code, thoughtful architecture, and polished user experiences. Details matter.', 'hammer', 6)
ON CONFLICT DO NOTHING;
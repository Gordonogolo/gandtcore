// ========================================
// G & T Core - Dynamic Frontend (Supabase)
// Phase 1: Honest content for Kenyan businesses
// ========================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ========================================
// CONFIGURATION
// ========================================
const SUPABASE_URL = 'https://uhejuoltkljshgqdbwsf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoZWp1b2x0a2xqc2hncWRid3NmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NjA0MTIsImV4cCI6MjExMjIzNjQxMn0.IQGnCYHEO4Jw4ta2sfkuIVY0z_eR3Q7PR3CT9XkqNfk';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ========================================
// STATE
// ========================================
let siteData = {
  divisions: [],
  services: [],
  projects: [],
  processSteps: [],
  faqs: [],
  companyValues: [],
  contactInfo: {},
  siteSettings: {}
};

// ========================================
// UTILITY FUNCTIONS
// ========================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Names used by the footer links
const SERVICE_ANCHORS = { 'web-development': 'business-website', 'custom-software': 'stock-pos', 'web-applications': 'school-system' };

const whatsappUrl = (message) => `https://wa.me/254707881102?text=${encodeURIComponent(message)}`;

const getStatusBadge = (status) => {
  const labels = {
    'completed': 'Completed',
    'in-progress': 'In Progress',
    'demo': 'Demo'
  };
  const badgeClass = status === 'demo' ? 'badge-demo' : 'badge-primary';
  return `<span class="badge ${badgeClass}">${escapeHtml(labels[status] || status)}</span>`;
};

const serviceWhatsAppMessage = (service) => {
  const base = 'Hi G & T Core, I would like to ask about ';
  const map = {
    'web-development': 'Business Website',
    'custom-software': 'Stock and POS with M-Pesa',
    'web-applications': 'School Systems',
    'programming-mentorship': 'Programming Mentorship',
    'project-guidance': 'Project Guidance'
  };
  return base + (map[service.slug] || service.title) + '.';
};

// ========================================
// DATA FETCHING
// ========================================
async function fetchAllData() {
  try {
    const [
      { data: divisions, error: divError },
      { data: services, error: svcError },
      { data: projects, error: projError },
      { data: processSteps, error: procError },
      { data: faqs, error: faqError },
      { data: companyValues, error: valError },
      { data: contactInfo, error: contactError },
      { data: siteSettings, error: settingsError }
    ] = await Promise.all([
      supabase.from('divisions').select('*').eq('is_active', true).order('display_order'),
      supabase.from('services').select('*').eq('is_active', true).order('display_order'),
      supabase.from('projects').select('*').eq('is_active', true).order('display_order'),
      supabase.from('process_steps').select('*').eq('is_active', true).order('display_order'),
      supabase.from('faqs').select('*').eq('is_active', true).order('display_order'),
      supabase.from('company_values').select('*').eq('is_active', true).order('display_order'),
      supabase.from('contact_info').select('*').single(),
      supabase.from('site_settings').select('*').single()
    ]);

    if (divError) throw divError;
    if (svcError) throw svcError;
    if (projError) throw projError;
    if (procError) throw procError;
    if (faqError) throw faqError;
    if (valError) throw valError;
    if (contactError && contactError.code !== 'PGRST116') throw contactError;
    if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;

    siteData = {
      divisions: divisions || [],
      services: services || [],
      projects: projects || [],
      processSteps: processSteps || [],
      faqs: faqs || [],
      companyValues: companyValues || [],
      contactInfo: contactInfo || {},
      siteSettings: siteSettings || {}
    };

    return true;
  } catch (error) {
    console.error('Failed to fetch data:', error);
    showErrorState();
    return false;
  }
}

function showErrorState() {
  $$('.section-subtitle, .section-subheadline').forEach(el => {
    el.textContent = 'Unable to load content. Please try again later.';
    el.style.color = 'var(--color-error)';
  });
}

function showLoadingState(containerSelector) {
  const container = $(containerSelector);
  if (!container) return;
  container.innerHTML = `
    <div class="skeleton-card" style="grid-column: 1 / -1;">
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text"></div>
    </div>
    <div class="skeleton-card">
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-text"></div>
    </div>
    <div class="skeleton-card">
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-text"></div>
    </div>
  `.repeat(2);
}

function clearLoadingState(containerSelector) {
  const container = $(containerSelector);
  if (container) container.innerHTML = '';
}

// ========================================
// RENDER FUNCTIONS
// ========================================
function renderHero() {
  if (!$('#hero-title')) return; // home page only
  const { siteSettings, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');

  if ($('#hero-title')) $('#hero-title').textContent = siteSettings.parent_tagline || 'Simple software for Kenyan businesses';
  if ($('#hero-subheadline')) $('#hero-subheadline').textContent = solutionsDiv?.hero_subheadline || 'We build business websites, stock & POS systems with M-Pesa, and school management systems. Based in Nairobi.';
  if ($('#hero-cta-primary')) $('#hero-cta-primary').href = `https://wa.me/254707881102?text=${encodeURIComponent('Hi G & T Core, I would like to ask about your services.')}`;
  if ($('#hero-cta-primary .btn-text')) $('#hero-cta-primary .btn-text').textContent = 'Message on WhatsApp';
  if ($('#hero-cta-secondary')) $('#hero-cta-secondary').href = '/solutions';
  if ($('#hero-cta-secondary .btn-text')) $('#hero-cta-secondary .btn-text').textContent = 'View Services';
  if ($('#hero-label')) $('#hero-label').textContent = siteSettings.site_name || 'G & T Core';

  // Update page title and meta
  document.title = `${siteSettings.site_name || 'G & T Core'} | ${siteSettings.parent_tagline || 'Simple software for Kenyan businesses'}`;
  if ($('#page-title')) $('#page-title').textContent = document.title;
  $('#og-title')?.setAttribute('content', document.title);
  $('#og-description')?.setAttribute('content', solutionsDiv?.hero_subheadline || '');

  // Update nav brand
  if ($('#nav-brand')) $('#nav-brand').textContent = siteSettings.site_name || 'G & T Core';
  if ($('#footer-brand')) $('#footer-brand').textContent = siteSettings.site_name || 'G & T Core';
  if ($('#footer-tagline')) $('#footer-tagline').textContent = siteSettings.parent_tagline || 'Simple software for Kenyan businesses';
}

function renderProblemsWeSolve() {
  const { services, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsServices = services.filter(s => s.division_id === solutionsDiv?.id);

  const container = $('#problems-grid');
  if (!container) return;

  clearLoadingState('#problems-grid');
  container.innerHTML = solutionsServices.map((service, index) => `
    <article class="card card-bordered reveal" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="card-body" style="padding: var(--space-6);">
        <h3 style="font-size: var(--text-xl); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(service.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed); margin-bottom: var(--space-4);">${escapeHtml(service.short_description)}</p>
        <a href="${whatsappUrl(serviceWhatsAppMessage(service))}" class="btn btn-primary" target="_blank" rel="noopener noreferrer" style="width: 100%;">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          <span class="btn-text">Ask on WhatsApp</span>
        </a>
      </div>
    </article>
  `).join('');
}

function renderServicesPreview() {
  const { services, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsServices = services.filter(s => s.division_id === solutionsDiv?.id);

  if (!$('#services-grid')) return;

  clearLoadingState('#services-grid');
  $('#services-grid').innerHTML = solutionsServices.map((service, index) => `
    <article id="${escapeHtml(SERVICE_ANCHORS[service.slug] || service.slug)}" class="card card-bordered reveal" role="listitem" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="card-body" style="display: flex; flex-direction: column; height: 100%; padding: var(--space-6);">
        <h3 style="font-size: var(--text-xl); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(service.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed); margin-bottom: var(--space-4); flex: 1;">${escapeHtml(service.short_description)}</p>
        <ul style="margin-bottom: var(--space-4); padding-left: var(--space-5); color: var(--color-gray-600); line-height: var(--leading-relaxed);">
          ${(service.features || []).slice(0, 4).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
        <a href="${whatsappUrl(serviceWhatsAppMessage(service))}" class="btn btn-primary" target="_blank" rel="noopener noreferrer" style="width: 100%;">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          <span class="btn-text">Ask on WhatsApp</span>
        </a>
      </div>
    </article>
  `).join('');
}

function renderAcademyServices() {
  const { services, divisions } = siteData;
  const academyDiv = divisions.find(d => d.slug === 'academy');
  const academyServices = services.filter(s => s.division_id === academyDiv?.id);

  const container = $('#academy-services-grid');
  if (!container) return;

  clearLoadingState('#academy-services-grid');
  container.innerHTML = academyServices.map((service, index) => `
    <article id="${escapeHtml(SERVICE_ANCHORS[service.slug] || service.slug)}" class="card card-bordered reveal" role="listitem" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="card-body" style="display: flex; flex-direction: column; height: 100%; padding: var(--space-6);">
        <h3 style="font-size: var(--text-xl); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(service.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed); margin-bottom: var(--space-4); flex: 1;">${escapeHtml(service.short_description)}</p>
        <ul style="margin-bottom: var(--space-4); padding-left: var(--space-5); color: var(--color-gray-600); line-height: var(--leading-relaxed);">
          ${(service.features || []).slice(0, 4).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
        <a href="${whatsappUrl(serviceWhatsAppMessage(service))}" class="btn btn-primary" style="background: var(--color-secondary); border-color: var(--color-secondary);" target="_blank" rel="noopener noreferrer" style="width: 100%;">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          <span class="btn-text">Ask on WhatsApp</span>
        </a>
      </div>
    </article>
  `).join('');
}

function renderPortfolioPreview() {
  const { projects } = siteData;
  const featuredProjects = projects.filter(p => p.is_featured).slice(0, 6);

  if (!$('#portfolio-grid')) return;

  clearLoadingState('#portfolio-grid');
  $('#portfolio-grid').innerHTML = featuredProjects.map((project, index) => `
    <article class="card card-bordered reveal portfolio-card" data-division="${project.division_id === (siteData.divisions.find(d => d.slug === 'solutions')?.id) ? 'solutions' : 'academy'}" data-category="${project.category}" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="portfolio-card-image" style="aspect-ratio: 4/3; overflow: hidden; background: var(--color-gray-100);">
        ${project.thumbnail_svg || '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--color-gray-400);">Demo</div>'}
      </div>
      <div class="card-body">
        <div style="display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2);">
          <span class="badge badge-primary">${escapeHtml(project.category)}</span>
          ${getStatusBadge(project.project_status)}
        </div>
        <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(project.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-normal); margin-bottom: var(--space-4);">${escapeHtml(project.short_description)}</p>${project.project_url ? `<a href="${escapeHtml(project.project_url)}" class="btn btn-primary" style="margin-bottom:12px">Open demo</a>` : ''}
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2);">
          ${(project.technology_stack || []).slice(0, 4).map(tech => `<span class="badge badge-outline">${escapeHtml(tech)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  // Filter functionality
  $$('.portfolio-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      $$('.portfolio-tabs .tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      $$('.portfolio-card').forEach(card => {
        const cardDiv = card.dataset.division;
        const shouldShow = filter === 'all' || cardDiv === filter;
        card.style.display = shouldShow ? '' : 'none';
      });
    });
  });
}

function renderSolutionsPortfolio() {
  const { projects, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsProjects = projects.filter(p => p.division_id === solutionsDiv?.id);

  const container = $('#portfolio-grid');
  if (!container || !window.location.pathname.includes('solutions')) return;

  clearLoadingState('#portfolio-grid');
  container.innerHTML = solutionsProjects.map((project, index) => `
    <article class="card card-bordered reveal portfolio-card" data-division="solutions" data-category="${project.category}" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="portfolio-card-image" style="aspect-ratio: 4/3; overflow: hidden; background: var(--color-gray-100);">
        ${project.thumbnail_svg || '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--color-gray-400);">Demo</div>'}
      </div>
      <div class="card-body">
        <div style="display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2);">
          <span class="badge badge-primary">${escapeHtml(project.category)}</span>
          ${getStatusBadge(project.project_status)}
        </div>
        <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(project.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-normal); margin-bottom: var(--space-4);">${escapeHtml(project.short_description)}</p>${project.project_url ? `<a href="${escapeHtml(project.project_url)}" class="btn btn-primary" style="margin-bottom:12px">Open demo</a>` : ''}
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2);">
          ${(project.technology_stack || []).slice(0, 4).map(tech => `<span class="badge badge-outline">${escapeHtml(tech)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  $$('.portfolio-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      $$('.portfolio-tabs .tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      $$('.portfolio-card').forEach(card => {
        const cardDiv = card.dataset.division;
        const shouldShow = filter === 'all' || cardDiv === filter;
        card.style.display = shouldShow ? '' : 'none';
      });
    });
  });
}

function renderAcademyPortfolio() {
  const { projects, divisions } = siteData;
  const academyDiv = divisions.find(d => d.slug === 'academy');
  const academyProjects = projects.filter(p => p.division_id === academyDiv?.id);

  const container = $('#academy-portfolio-grid');
  if (!container) return;

  clearLoadingState('#academy-portfolio-grid');
  container.innerHTML = academyProjects.map((project, index) => `
    <article class="card card-bordered reveal portfolio-card" data-division="academy" data-category="${project.category}" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="portfolio-card-image" style="aspect-ratio: 4/3; overflow: hidden; background: var(--color-gray-100);">
        ${project.thumbnail_svg || '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--color-gray-400);">Demo</div>'}
      </div>
      <div class="card-body">
        <div style="display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2);">
          <span class="badge badge-primary">${escapeHtml(project.category)}</span>
          ${getStatusBadge(project.project_status)}
        </div>
        <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(project.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-normal); margin-bottom: var(--space-4);">${escapeHtml(project.short_description)}</p>${project.project_url ? `<a href="${escapeHtml(project.project_url)}" class="btn btn-primary" style="margin-bottom:12px">Open demo</a>` : ''}
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2);">
          ${(project.technology_stack || []).slice(0, 4).map(tech => `<span class="badge badge-outline">${escapeHtml(tech)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  $$('.portfolio-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      $$('.portfolio-tabs .tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      $$('.portfolio-card').forEach(card => {
        const cardDiv = card.dataset.division;
        const shouldShow = filter === 'all' || cardDiv === filter;
        card.style.display = shouldShow ? '' : 'none';
      });
    });
  });
}

function renderProcessPreview() {
  const { processSteps, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsSteps = processSteps.filter(p => p.division_id === solutionsDiv?.id);

  if (!$('#process-steps')) return;

  clearLoadingState('#process-steps');
  $('#process-steps').innerHTML = solutionsSteps.map((step, index) => `
    <li class="reveal" style="animation-delay: ${(index + 1) * 100}ms; position: relative; padding-left: var(--space-10);">
      <span class="process-step-number">${step.step_number}</span>
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(step.title)}</h3>
      <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed);">${escapeHtml(step.description)}</p>
    </li>
  `).join('');
}

function renderSolutionsProcess() {
  const { processSteps, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsSteps = processSteps.filter(p => p.division_id === solutionsDiv?.id);

  if (!$('#process-steps')) return;

  clearLoadingState('#process-steps');
  $('#process-steps').innerHTML = solutionsSteps.map((step, index) => `
    <li class="reveal" style="animation-delay: ${(index + 1) * 100}ms; position: relative; padding-left: var(--space-10);">
      <span class="process-step-number">${step.step_number}</span>
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(step.title)}</h3>
      <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed);">${escapeHtml(step.description)}</p>
    </li>
  `).join('');
}

function renderAcademyProcess() {
  const { processSteps, divisions } = siteData;
  const academyDiv = divisions.find(d => d.slug === 'academy');
  const academySteps = processSteps.filter(p => p.division_id === academyDiv?.id);

  const container = $('#academy-process-steps');
  if (!container) return;

  clearLoadingState('#academy-process-steps');
  container.innerHTML = academySteps.map((step, index) => `
    <li class="reveal" style="animation-delay: ${(index + 1) * 100}ms; position: relative; padding-left: var(--space-10);">
      <span class="process-step-number">${step.step_number}</span>
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(step.title)}</h3>
      <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed);">${escapeHtml(step.description)}</p>
    </li>
  `).join('');
}

function renderFAQ() {
  const { faqs, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  // Home page is for business clients: general and Solutions questions
  const homeFaqs = faqs.filter(f => !f.division_id || f.division_id === solutionsDiv?.id);

  const container = $('#faq-grid');
  if (!container) return;

  clearLoadingState('#faq-grid');
  container.innerHTML = homeFaqs.map((faq, index) => `
    <details class="faq-item reveal" style="animation-delay: ${(index + 1) * 50}ms;">
      <summary>${escapeHtml(faq.question)}</summary>
      <div class="faq-answer">${escapeHtml(faq.answer)}</div>
    </details>
  `).join('');
}

function renderAcademyFAQ() {
  const { faqs, divisions } = siteData;
  const academyDiv = divisions.find(d => d.slug === 'academy');
  const academyFaqs = faqs.filter(f => f.division_id === academyDiv?.id);

  const container = $('#academy-faq-grid');
  if (!container) return;

  clearLoadingState('#academy-faq-grid');
  container.innerHTML = academyFaqs.map((faq, index) => `
    <details class="faq-item reveal" style="animation-delay: ${(index + 1) * 50}ms;">
      <summary>${escapeHtml(faq.question)}</summary>
      <div class="faq-answer">${escapeHtml(faq.answer)}</div>
    </details>
  `).join('');
}

function renderWhatsAppQuickLinks() {
  const { services, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsServices = services.filter(s => s.division_id === solutionsDiv?.id);

  const container = $('#whatsapp-quick-grid');
  if (!container) return;

  container.innerHTML = solutionsServices.map((service, index) => `
    <article class="card card-bordered reveal" style="animation-delay: ${(index + 1) * 100}ms; text-align: center; padding: var(--space-6);">
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(service.title)}</h3>
      <p style="color: var(--color-gray-600); margin-bottom: var(--space-4); font-size: var(--text-sm);">${escapeHtml(service.short_description)}</p>
      <a href="${whatsappUrl(serviceWhatsAppMessage(service))}" class="btn btn-primary" target="_blank" rel="noopener noreferrer" style="width: 100%;">
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        <span class="btn-text">Message about ${escapeHtml(service.title)}</span>
      </a>
    </article>
  `).join('');
}

function renderContactInfo() {
  const { contactInfo } = siteData;
  const whatsappNum = contactInfo.whatsapp_number || '+254707881102';
  const callNum = contactInfo.call_number || '+254741277272';
  const email = contactInfo.email || 'gordonogolo1@gmail.com';
  const location = contactInfo.location || 'Nairobi, Kenya';
  const hours = contactInfo.hours || 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)';

  // Contact page specific elements
  if ($('#contact-location')) $('#contact-location').textContent = location;
  if ($('#contact-hours')) $('#contact-hours').textContent = hours;
}

function renderValues() {
  const { companyValues } = siteData;
  const container = $('#values-grid');
  if (!container) return;

  clearLoadingState('#values-grid');
  container.innerHTML = companyValues.map((value, index) => `
    <article class="card card-bordered reveal value-card" role="listitem" style="animation-delay: ${(index + 1) * 100}ms; text-align: center; padding: var(--space-6);">
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(value.title)}</h3>
      <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed);">${escapeHtml(value.description)}</p>
    </article>
  `).join('');
}

function renderStructuredData() {
  const { siteSettings, contactInfo } = siteData;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": siteSettings.site_name || "G & T Core",
    "description": siteSettings.meta_description || "Business websites, stock & POS systems with M-Pesa, and school management systems in Nairobi, Kenya.",
    "url": "https://gandtcore.web.app/",
    "telephone": contactInfo.call_number || "+254741277272",
    "email": contactInfo.email || "gordonogolo1@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Nairobi",
      "addressCountry": "KE"
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      "opens": "08:00",
      "closes": "18:00"
    },
    "priceRange": "KES",
    "currenciesAccepted": "KES",
    "paymentAccepted": "Cash, M-Pesa, Bank Transfer",
    "areaServed": "Kenya",
    "serviceType": "Business websites, Stock & POS systems, School management systems, Programming mentorship"
  };
  if ($('#structured-data')) $('#structured-data').textContent = JSON.stringify(structuredData, null, 2);
}

function renderYear() {
  if ($('#year')) $('#year').textContent = new Date().getFullYear();
}

// ========================================
// FORM HANDLING
// ========================================
function initForms() {
  // Contact Form (simplified)
  const contactForm = $('#contact-form');
  if (contactForm) {
    initFormValidation(contactForm, submitContactForm);
  }
}

function initFormValidation(form, submitFn) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const formStatus = form.querySelector('.form-status') || form.querySelector('[id*="status"]');
  const honeypot = form.querySelector('.honeypot');

  const validators = {
    name: (value) => value.trim().length >= 2,
    phone: (value) => /^[\+]?[0-9\s\-\(\)]{10,}$/.test(value.trim()),
    message: (value) => value.trim().length >= 10
  };

  const errorMessages = {
    name: 'Please enter your name (at least 2 characters)',
    phone: 'Please enter a valid phone number',
    message: 'Please describe what you need (at least 10 characters)'
  };

  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;
    const isValid = validator(field.value);
    const errorEl = form.querySelector(`#${field.name}-error`);
    field.setAttribute('aria-invalid', !isValid);
    if (errorEl) errorEl.textContent = isValid ? '' : errorMessages[field.name];
    return isValid;
  }

  function validateForm() {
    const fields = Array.from(form.querySelectorAll('input[required], select[required], textarea[required]'));
    // Check every field so all problems show at once
    return fields.map(validateField).every(Boolean);
  }

  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validateField(field); });
    field.addEventListener('blur', () => { if (field.value) validateField(field); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (honeypot && honeypot.value !== '') return;
    if (!validateForm()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    await submitFn(form, submitBtn, formStatus);
  });
}

async function submitContactForm(form, submitBtn, statusEl) {
  submitBtn.classList.add('btn-loading');
  submitBtn.disabled = true;
  if (statusEl) { statusEl.hidden = true; statusEl.className = 'form-status'; statusEl.textContent = ''; }

  try {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;

    // Open WhatsApp before any await, or the browser blocks the new tab
    const chatUrl = whatsappUrl(`Hi G & T Core, I'm ${data.name} (${data.phone}). ${data.message}`);
    window.open(chatUrl, '_blank', 'noopener');
    const chatLink = `<a href="${escapeHtml(chatUrl)}" target="_blank" rel="noopener noreferrer"><strong>Open WhatsApp</strong></a>`;

    const payload = {
      division_slug: 'solutions',
      form_type: 'contact',
      email: '', // column is required; the form has no email field
      full_name: data.name,
      phone: data.phone,
      project_description: data.message,
      source_page: window.location.pathname,
      user_agent: navigator.userAgent
    };

    const { error } = await supabase.from('inquiry_submissions').insert(payload);
    if (error) throw error;

    if (statusEl) {
      statusEl.className = 'form-status success';
      statusEl.innerHTML = `Almost done: press send in WhatsApp so your message reaches us. ${chatLink}`;
      statusEl.hidden = false;
    }
    showToast('Now press send in WhatsApp.', 'success');
    form.reset();
  } catch (error) {
    if (statusEl) {
      statusEl.className = 'form-status error';
      statusEl.textContent = 'We could not save your message here. Please send it to us on WhatsApp.';
      statusEl.hidden = false;
    }
    showToast('Please send your message on WhatsApp.', 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
    submitBtn.disabled = false;
  }
}

// ========================================
// TOAST NOTIFICATIONS
// ========================================
function showToast(message, type = 'success') {
  const container = $('#toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      ${type === 'success' ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' : type === 'error' ? '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>' : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'}
    </svg>
    <div class="toast-content">
      <div class="toast-title">${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info'}</div>
      <div class="toast-message">${escapeHtml(message)}</div>
    </div>
    <button class="toast-close" aria-label="Dismiss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
  `;

  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  });

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

// ========================================
// NAVIGATION
// ========================================
function initNavigation() {
  const navToggle = $('.nav-toggle');
  const navMenu = $('.nav-menu');
  const navLinks = $$('.nav-link');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('is-open');
      document.body.style.overflow = isExpanded ? '' : 'hidden';
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });
  }

  // Nav background on scroll
  const nav = $('.nav');
  const handleNavScroll = () => {
    if (window.scrollY > 20) {
      nav?.classList.add('scrolled');
    } else {
      nav?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });
}

// ========================================
// SCROLL REVEAL
// ========================================
function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    $$('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }

  const observerOptions = { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.1 };
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  $$('.reveal').forEach(el => {
    // Leave anything already on screen alone; only content further down fades in
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('pending');
    revealObserver.observe(el);
  });
}

// ========================================
// FAB TOOLTIP
// ========================================
function initFab() {
  const fab = $('#fab');
  if (fab) {
    let touchTimer;
    fab.addEventListener('touchstart', () => { clearTimeout(touchTimer); fab.classList.add('show-tooltip'); }, { passive: true });
    fab.addEventListener('touchend', () => { touchTimer = setTimeout(() => fab.classList.remove('show-tooltip'), 2000); }, { passive: true });
  }
}

// ========================================
// DIVISION CARD INTERACTIONS
// ========================================
function initDivisionCards() {
  $$('.division-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') return;
      if (e.target.closest('a')) return;
      const link = card.querySelector('a[href]');
      if (link) link.click();
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const link = card.querySelector('a[href]');
        if (link) link.click();
      }
    });
    card.querySelectorAll('a[href]').forEach(link => {
      link.style.pointerEvents = 'auto';
    });
  });
}

// ========================================
// MAIN INITIALIZATION
// ========================================
async function init() {
  // Show loading states
  showLoadingState('#services-grid');
  showLoadingState('#academy-services-grid');
  showLoadingState('#portfolio-grid');
  showLoadingState('#process-steps');
  showLoadingState('#academy-process-steps');
  showLoadingState('#problems-grid');
  showLoadingState('#faq-grid');
  showLoadingState('#academy-faq-grid');
  showLoadingState('#values-grid');
  showLoadingState('#whatsapp-quick-grid');

  // Menu and forms work even if loading content fails
  initNavigation();
  initForms();
  initFab();
  initDivisionCards();

  if (await fetchAllData()) {
    // One broken section must not blank the rest of the page
    [renderHero,
     renderProblemsWeSolve,
     renderServicesPreview,
     renderAcademyServices,
     renderPortfolioPreview,
     renderSolutionsPortfolio,
     renderProcessPreview,
     renderSolutionsProcess,
     renderAcademyProcess,
     renderFAQ,
     renderAcademyFAQ,
     renderWhatsAppQuickLinks,
     renderContactInfo,
     renderValues,
     renderStructuredData,
     renderYear].forEach(render => {
      try { render(); } catch (error) { console.error(render.name, error); }
    });
  }

  // Cards are added after the page loads, so jump to the linked one now
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  initScrollReveal();
}

init();
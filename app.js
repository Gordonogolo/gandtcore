// ========================================
// G & T Core - Dynamic Frontend (Supabase)
// New Two-Division Architecture
// ========================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ========================================
// CONFIGURATION
// ========================================
const SUPABASE_URL = 'https://uhejuoltkljshgqdbwsf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoZWp1bHRrbGpzZ2hxZGJ3c2YiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTc5NjY2MDQxMiwiZXhwIjoyMTEyMjM2NDEyfQ.IQGnCYHEO4Jw4ta2sfkuIVY0z_eR3Q7PR3CT9XkqNfk';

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
  teamMembers: [],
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

const whatsappUrl = (message) => `https://wa.me/254794843896?text=${encodeURIComponent(message)}`;

const formatCurrency = (amount) => {
  if (!amount) return '';
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount);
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
      { data: teamMembers, error: teamError },
      { data: companyValues, error: valError },
      { data: contactInfo, error: contactError },
      { data: siteSettings, error: settingsError }
    ] = await Promise.all([
      supabase.from('divisions').select('*').eq('is_active', true).order('display_order'),
      supabase.from('services').select('*').eq('is_active', true).order('display_order'),
      supabase.from('projects').select('*').eq('is_active', true).order('display_order'),
      supabase.from('process_steps').select('*').eq('is_active', true).order('display_order'),
      supabase.from('faqs').select('*').eq('is_active', true).order('display_order'),
      supabase.from('team_members').select('*').eq('is_active', true).order('display_order'),
      supabase.from('company_values').select('*').eq('is_active', true).order('display_order'),
      supabase.from('contact_info').select('*').single(),
      supabase.from('site_settings').select('*').single()
    ]);

    if (divError) throw divError;
    if (svcError) throw svcError;
    if (projError) throw projError;
    if (procError) throw procError;
    if (faqError) throw faqError;
    if (teamError) throw teamError;
    if (valError) throw valError;
    if (contactError && contactError.code !== 'PGRST116') throw contactError;
    if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;

    siteData = {
      divisions: divisions || [],
      services: services || [],
      projects: projects || [],
      processSteps: processSteps || [],
      faqs: faqs || [],
      teamMembers: teamMembers || [],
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

// ========================================
// RENDER FUNCTIONS
// ========================================
function renderHero() {
  const { siteSettings, contactInfo, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const defaultMsg = contactInfo.whatsapp_default_message || "Hi G & T Core, I'd like to inquire about your services.";
  const whatsappNum = contactInfo.whatsapp_number || '+254794843896';

  $('#hero-title').textContent = siteSettings.parent_tagline || 'Technology. Innovation. Digital Solutions.';
  $('#hero-subheadline').textContent = solutionsDiv?.hero_subheadline || 'We design and develop intelligent digital solutions that help businesses streamline operations, improve efficiency and grow with confidence.';
  $('#hero-cta-primary').href = solutionsDiv?.hero_cta_primary_href || '/solutions';
  $('#hero-cta-primary .btn-text').textContent = solutionsDiv?.hero_cta_primary_text || 'Explore Business Solutions';
  $('#hero-cta-secondary').href = solutionsDiv?.hero_cta_secondary_href || '/portfolio';
  $('#hero-cta-secondary .btn-text').textContent = solutionsDiv?.hero_cta_secondary_text || 'View Our Work';
  $('#hero-label').textContent = siteSettings.site_name || 'G & T Core';

  // Update page title and meta
  document.title = `${siteSettings.site_name || 'G & T Core'} | ${siteSettings.parent_tagline || 'Technology. Innovation. Digital Solutions.'}`;
  $('#page-title').textContent = document.title;
  $('#og-title').setAttribute('content', document.title);
  $('#og-description').setAttribute('content', solutionsDiv?.hero_subheadline || '');

  // Update nav brand
  $('#nav-brand').textContent = siteSettings.site_name || 'G & T Core';
  $('#footer-brand').textContent = siteSettings.site_name || 'G & T Core';
  $('#footer-tagline').textContent = siteSettings.parent_tagline || 'Technology. Innovation. Digital Solutions.';
}

function renderDivisionSelector() {
  const { divisions } = siteData;
  // Division cards are already in HTML, just update dynamic content if needed
  // The cards have click handlers for navigation
}

function renderServicesPreview() {
  const { services, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsServices = services.filter(s => s.division_id === solutionsDiv?.id).slice(0, 3);

  const icons = {
    'custom-software': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    'web-development': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>',
    'web-applications': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'business-automation': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    'database-solutions': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    'it-consultancy': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'programming-mentorship': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    'web-development-training': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'database-training': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    'python-training': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
    'project-guidance': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16l-4 4"/></svg>',
    'code-reviews': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>'
  };

  $('#services-grid').innerHTML = solutionsServices.map((service, index) => `
    <article class="card card-bordered reveal" role="listitem" style="animation-delay: ${(index + 1) * 100}ms;">
      <div class="card-body" style="display: flex; flex-direction: column; height: 100%;">
        <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: var(--radius-lg); background: var(--division-color-light); color: var(--division-color); margin-bottom: var(--space-4);">
          ${icons[service.slug] || icons['custom-software']}
        </div>
        <h3 style="font-size: var(--text-xl); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-3);">${escapeHtml(service.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed); margin-bottom: var(--space-5); flex: 1;">${escapeHtml(service.short_description)}</p>
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-5);">
          ${(service.examples || []).slice(0, 3).map(ex => `<span class="badge badge-outline">${escapeHtml(ex)}</span>`).join('')}
        </div>
        <a href="/solutions#${service.slug}" class="btn btn-ghost" style="align-self: flex-start; color: var(--division-color);">
          <span class="btn-text">Learn more</span>
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </a>
      </div>
    </article>
  `).join('');
}

function renderPortfolioPreview() {
  const { projects } = siteData;
  const featuredProjects = projects.filter(p => p.is_featured).slice(0, 6);

  $('#portfolio-grid').innerHTML = featuredProjects.map((project, index) => `
    <article class="card card-bordered reveal portfolio-card" data-division="${project.division_id === (siteData.divisions.find(d => d.slug === 'solutions')?.id) ? 'solutions' : 'academy'}" data-category="${project.category}" style="animation-delay: ${(index + 1) * 100}ms;">
      <div style="aspect-ratio: 4/3; overflow: hidden; background: var(--color-gray-100);">
        ${project.thumbnail_svg || '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--color-gray-400);">No Preview</div>'}
      </div>
      <div class="card-body">
        <div style="display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2);">
          <span class="badge badge-primary">${escapeHtml(project.category)}</span>
          <span class="badge badge-secondary">${project.project_status === 'demo' ? 'Demo Project' : project.project_status}</span>
        </div>
        <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(project.title)}</h3>
        <p style="color: var(--color-gray-600); line-height: var(--leading-normal); margin-bottom: var(--space-4);">${escapeHtml(project.short_description)}</p>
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

function renderProcessPreview() {
  const { processSteps, divisions } = siteData;
  const solutionsDiv = divisions.find(d => d.slug === 'solutions');
  const solutionsSteps = processSteps.filter(p => p.division_id === solutionsDiv?.id).slice(0, 3);

  $('#process-steps').innerHTML = solutionsSteps.map((step, index) => `
    <li class="reveal" style="animation-delay: ${(index + 1) * 100}ms; position: relative; padding-left: var(--space-10);">
      <span style="position: absolute; left: 0; top: 0; width: 40px; height: 40px; border-radius: 50%; background: var(--division-color); color: var(--color-white); display: flex; align-items: center; justify-content: center; font-weight: var(--font-bold); font-size: var(--text-lg);">${step.step_number}</span>
      <h3 style="font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-gray-900); margin-bottom: var(--space-2);">${escapeHtml(step.title)}</h3>
      <p style="color: var(--color-gray-600); line-height: var(--leading-relaxed);">${escapeHtml(step.description)}</p>
    </li>
  `).join('');
}

function renderContactInfo() {
  const { contactInfo } = siteData;
  const whatsappNum = contactInfo.whatsapp_number || '+254794843896';
  const callNum = contactInfo.call_number || '+254734994754';
  const email = contactInfo.email || 'hello@gandtcore.com';
  const location = contactInfo.location || 'Nairobi, Kenya';
  const hours = contactInfo.hours || 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)';
  const defaultMsg = contactInfo.whatsapp_default_message || "Hi G & T Core, I'd like to inquire about your services.";

  // Footer contact
  $('#footer-contact').innerHTML = `
    <p>${escapeHtml(location)}</p>
    <p><a href="${whatsappUrl(defaultMsg)}" target="_blank" rel="noopener noreferrer" style="color: var(--color-primary);">WhatsApp: ${escapeHtml(whatsappNum)}</a></p>
    <p><a href="tel:${callNum.replace(/\D/g, '')}" style="color: var(--color-gray-400);">Call: ${escapeHtml(callNum)}</a></p>
    <p><a href="mailto:${email}" style="color: var(--color-gray-400);">${escapeHtml(email)}</a></p>
    <p>${escapeHtml(hours)}</p>
  `;
}

function renderStructuredData() {
  const { siteSettings, contactInfo } = siteData;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": siteSettings.site_name || "G & T Core",
    "description": siteSettings.meta_description || "G&T Core provides custom software development, web applications, IT consultancy and technology education in Nairobi, Kenya.",
    "url": "https://gandtcore.example.com/",
    "telephone": contactInfo.call_number || "+254734994754",
    "email": contactInfo.email || "hello@gandtcore.com",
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
    "serviceType": "Software Development, Web Development, IT Consultancy, Technology Education"
  };
  $('#structured-data').textContent = JSON.stringify(structuredData, null, 2);
}

function renderYear() {
  $('#year').textContent = new Date().getFullYear();
}

// ========================================
// FORM HANDLING
// ========================================
function initForms() {
  // Business Inquiry Form
  const businessForm = $('#business-inquiry-form');
  if (businessForm) {
    initFormValidation(businessForm, submitBusinessInquiry);
  }

  // Academy Inquiry Form
  const academyForm = $('#academy-inquiry-form');
  if (academyForm) {
    initFormValidation(academyForm, submitAcademyInquiry);
  }

  // General Contact Form (if exists)
  const contactForm = $('#contact-form');
  if (contactForm) {
    initFormValidation(contactForm, submitGeneralInquiry);
  }
}

function initFormValidation(form, submitFn) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const formStatus = form.querySelector('.form-status') || form.querySelector('[id*="status"]');
  const honeypot = form.querySelector('.honeypot');

  const validators = {
    name: (value) => value.trim().length >= 2,
    company: (value) => !value || value.trim().length >= 2,
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
    phone: (value) => /^[\+]?[0-9\s\-\(\)]{10,}$/.test(value.trim()),
    service: (value) => value !== '',
    area_of_interest: (value) => value !== '',
    skill_level: (value) => value !== '',
    mentorship_type: (value) => value !== '',
    message: (value) => value.trim().length >= 20,
    project_description: (value) => value.trim().length >= 20,
    additional_info: (value) => !value || value.trim().length >= 10
  };

  const errorMessages = {
    name: 'Please enter your name (at least 2 characters)',
    company: 'Please enter a valid company name',
    email: 'Please enter a valid email address',
    phone: 'Please enter a valid phone number',
    service: 'Please select a service',
    area_of_interest: 'Please select an area of interest',
    skill_level: 'Please select your current skill level',
    mentorship_type: 'Please select mentorship type',
    message: 'Please describe your inquiry (at least 20 characters)',
    project_description: 'Please describe your project (at least 20 characters)',
    additional_info: 'Please provide more details (at least 10 characters)'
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
    return fields.every(field => validateField(field));
  }

  function updateSubmitState() {
    const isValid = validateForm();
    const isHoneypotFilled = honeypot && honeypot.value !== '';
    if (submitBtn) {
      submitBtn.disabled = !isValid || isHoneypotFilled;
    }
  }

  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => { validateField(field); updateSubmitState(); });
    field.addEventListener('blur', () => validateField(field));
  });

  updateSubmitState();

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

async function submitBusinessInquiry(form, submitBtn, statusEl) {
  submitBtn.classList.add('btn-loading');
  submitBtn.disabled = true;
  if (statusEl) { statusEl.hidden = true; statusEl.className = 'form-status'; statusEl.textContent = ''; }

  try {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;

    const payload = {
      division_slug: 'solutions',
      form_type: 'business',
      full_name: data.name,
      company_organization: data.company || '',
      email: data.email,
      phone: data.phone,
      service_required: data.service || '',
      project_description: data.project_description || data.message || '',
      estimated_budget: data.budget || '',
      preferred_contact: data.contact_method || 'email',
      source_page: window.location.pathname,
      user_agent: navigator.userAgent
    };

    const { error } = await supabase.from('inquiry_submissions').insert(payload);
    if (error) throw error;

    if (statusEl) {
      statusEl.className = 'form-status success';
      statusEl.textContent = 'Thank you! Your project inquiry has been submitted. We\'ll contact you within 24 hours.';
      statusEl.hidden = false;
    }
    showToast('Inquiry submitted successfully!', 'success');
    form.reset();
  } catch (error) {
    if (statusEl) {
      statusEl.className = 'form-status error';
      statusEl.textContent = 'Something went wrong. Please try again or contact us directly via WhatsApp.';
      statusEl.hidden = false;
    }
    showToast('Submission failed. Please try again.', 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
    const validators = { name: true, email: true, phone: true, service: true, project_description: true };
    submitBtn.disabled = Object.keys(validators).some(k => !validators[k]);
  }
}

async function submitAcademyInquiry(form, submitBtn, statusEl) {
  submitBtn.classList.add('btn-loading');
  submitBtn.disabled = true;
  if (statusEl) { statusEl.hidden = true; statusEl.className = 'form-status'; statusEl.textContent = ''; }

  try {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;

    const payload = {
      division_slug: 'academy',
      form_type: 'academy',
      full_name: data.name,
      email: data.email,
      phone: data.phone,
      area_of_interest: data.area_of_interest || '',
      current_skill_level: data.skill_level || '',
      mentorship_type: data.mentorship_type || '',
      additional_info: data.additional_info || data.message || '',
      source_page: window.location.pathname,
      user_agent: navigator.userAgent
    };

    const { error } = await supabase.from('inquiry_submissions').insert(payload);
    if (error) throw error;

    if (statusEl) {
      statusEl.className = 'form-status success';
      statusEl.textContent = 'Thank you! Your academy inquiry has been submitted. We\'ll contact you within 24 hours.';
      statusEl.hidden = false;
    }
    showToast('Inquiry submitted successfully!', 'success');
    form.reset();
  } catch (error) {
    if (statusEl) {
      statusEl.className = 'form-status error';
      statusEl.textContent = 'Something went wrong. Please try again or contact us directly via WhatsApp.';
      statusEl.hidden = false;
    }
    showToast('Submission failed. Please try again.', 'error');
  } finally {
    submitBtn.classList.remove('btn-loading');
  }
}

async function submitGeneralInquiry(form, submitBtn, statusEl) {
  // Fallback to Web3Forms if configured
  const accessKey = form.querySelector('input[name="access_key"]')?.value;
  if (accessKey && accessKey !== 'YOUR_WEB3FORMS_ACCESS_KEY') {
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    if (statusEl) { statusEl.hidden = true; statusEl.className = 'form-status'; statusEl.textContent = ''; }

    try {
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      delete data.bot_check;

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (result.success) {
        if (statusEl) { statusEl.className = 'form-status success'; statusEl.textContent = "Thanks! Your inquiry has been sent."; statusEl.hidden = false; }
        showToast('Inquiry sent successfully!', 'success');
        form.reset();
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (error) {
      if (statusEl) { statusEl.className = 'form-status error'; statusEl.textContent = 'Something went wrong. Please try again.'; statusEl.hidden = false; }
      showToast('Submission failed.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
    }
  } else {
    // Use WhatsApp fallback
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check; delete data.access_key; delete data.subject;
    const messageParts = ['Hi G & T Core,', '', `Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone}`, `Service: ${data.service}`, data.deadline ? `Deadline: ${data.deadline}` : '', '', 'Project Description:', data.message].filter(Boolean);
    window.open(whatsappUrl(messageParts.join('\n')), '_blank', 'noopener,noreferrer');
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
  let lastScrollY = window.scrollY;
  const handleNavScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > 20) {
      nav.style.background = 'rgba(255, 255, 255, 0.95)';
      nav.style.borderBottomColor = 'var(--color-gray-200)';
      nav.style.boxShadow = 'var(--shadow-md)';
    } else {
      nav.style.background = 'var(--color-white)';
      nav.style.borderBottomColor = 'transparent';
      nav.style.boxShadow = 'none';
    }
    lastScrollY = currentScrollY;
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
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  $$('.reveal').forEach(el => revealObserver.observe(el));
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
// FORM AUTO-SAVE
// ========================================
function initFormAutosave() {
  const form = $('#contact-form');
  if (!form) return;

  const STORAGE_KEY = 'gandtcore_form_draft';

  function saveFormDraft() {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check; delete data.access_key; delete data.subject;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadFormDraft() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        Object.entries(data).forEach(([name, value]) => {
          const field = form.elements[name];
          if (field && field.type !== 'hidden') field.value = value;
        });
        $$('input, select, textarea', form).forEach(f => f.dispatchEvent(new Event('input')));
      } catch (e) { console.warn('Failed to parse form draft', e); }
    }
  }

  function clearFormDraft() { localStorage.removeItem(STORAGE_KEY); }

  loadFormDraft();
  $$('input, select, textarea', form).forEach(field => {
    field.addEventListener('input', () => setTimeout(saveFormDraft, 1000));
  });
  form.addEventListener('submit', () => setTimeout(() => {
    const status = $('#form-status')?.textContent;
    if (status && status.includes('Thanks')) clearFormDraft();
  }, 1000));
}

// ========================================
// DIVISION CARD INTERACTIONS
// ========================================
function initDivisionCards() {
  $$('.division-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' || e.target.closest('a')) return;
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
  });
}

// ========================================
// MAIN INITIALIZATION
// ========================================
async function init() {
  const loaded = await fetchAllData();
  if (!loaded) return;

  renderHero();
  renderDivisionSelector();
  renderServicesPreview();
  renderPortfolioPreview();
  renderProcessPreview();
  renderContactInfo();
  renderStructuredData();
  renderYear();

  initNavigation();
  initForms();
  initScrollReveal();
  initFab();
  initFormAutosave();
  initDivisionCards();
}

init();
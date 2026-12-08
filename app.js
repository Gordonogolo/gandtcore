// ========================================
// G & T Core - Dynamic Frontend (Supabase)
// ========================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ========================================
// CONFIGURATION - REPLACE WITH YOUR VALUES
// ========================================
const SUPABASE_URL = 'https://uhejuoltkljshgqdbwsf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_EgfQQg39ld-FnLB4m6hWCA_zcUkLRFh';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

// ========================================
// DATA FETCHING
// ========================================
async function fetchData() {
  try {
    const [services, projects, technologies, faqs, processSteps, contactInfo, siteSettings] = await Promise.all([
      supabase.from('services').select('*').eq('is_active', true).order('display_order'),
      supabase.from('projects').select('*').eq('is_active', true).order('display_order'),
      supabase.from('technologies').select('*').eq('is_active', true).order('display_order'),
      supabase.from('faqs').select('*').eq('is_active', true).order('display_order'),
      supabase.from('process_steps').select('*').eq('is_active', true).order('display_order'),
      supabase.from('contact_info').select('*').single(),
      supabase.from('site_settings').select('*').single()
    ]);

    return {
      services: services.data || [],
      projects: projects.data || [],
      technologies: technologies.data || [],
      faqs: faqs.data || [],
      processSteps: processSteps.data || [],
      contactInfo: contactInfo.data || {},
      siteSettings: siteSettings.data || {}
    };
  } catch (error) {
    console.error('Failed to fetch data:', error);
    showErrorState();
    return null;
  }
}

function showErrorState() {
  $$('.section-subheadline').forEach(el => {
    el.textContent = 'Unable to load content. Please try again later.';
    el.style.color = '#EF4444';
  });
}

// ========================================
// RENDER FUNCTIONS
// ========================================
function renderHero(data) {
  const { siteSettings, contactInfo } = data;
  const defaultMsg = contactInfo.whatsapp_default_message || "Hi G & T Core, I'd like to inquire about building a system or website.";
  const whatsappNum = contactInfo.whatsapp_number || '+254794843896';
  const cleanNum = whatsappNum.replace(/\D/g, '');

  $('#hero-title').textContent = siteSettings.hero_headline || 'Turn Your Final-Year Project or Business Idea Into a Working System.';
  $('#hero-subheadline').textContent = siteSettings.hero_subheadline || 'We build web applications, databases, M-Pesa platforms, and provide IT support for businesses, and mentor final-year students from proposal to defense.';
  $('#hero-whatsapp').href = whatsappUrl(defaultMsg);
  $('#nav-cta').href = whatsappUrl(defaultMsg);
  $('#fab').href = whatsappUrl(defaultMsg);

  // Trust badges (static for now, could be dynamic)
  $('#trust-badges').innerHTML = `
    <span class="badge">Fast Turnaround</span>
    <span class="badge">Full Documentation &amp; Walkthroughs</span>
    <span class="badge">M-Pesa API Ready</span>
  `;

  // Update page title and meta
  document.title = `${siteSettings.site_name || 'G & T Core'} | ${siteSettings.tagline || 'Custom Software Systems & Web Applications'}`;
  $('#page-title').textContent = document.title;
  $('#og-title').setAttribute('content', document.title);
  $('#og-description').setAttribute('content', siteSettings.hero_subheadline || '');
}

function renderServices(data) {
  const { services, siteSettings } = data;
  $('#services-subheadline').textContent = `${services.length} focused services for students and businesses in Kenya`;

  const iconMap = {
    'graduation-cap': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    'shopping-bag': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    'code': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    'database': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    'monitor': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'server': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>',
    'cpu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6M9 12h6M9 15h6"/></svg>',
    'globe': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>'
  };

  $('#services-grid').innerHTML = services.map(s => `
    <article class="service-card">
      <div class="service-icon" aria-hidden="true">
        ${iconMap[s.icon_name] || iconMap['code']}
      </div>
      <h3>${escapeHtml(s.title)}</h3>
      <ul class="service-features">
        ${(s.features || []).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
      </ul>
      <button type="button" class="btn btn-primary service-cta" data-service="${escapeHtml(s.form_value)}" aria-label="Get a quote for ${escapeHtml(s.title)}">Get a Quote</button>
    </article>
  `).join('');

  // Re-attach service CTA listeners
  $$('.service-cta').forEach(btn => {
    btn.addEventListener('click', () => {
      const service = btn.dataset.service;
      const select = $('#service');
      if (select) {
        select.value = service;
        const contactSection = $('#contact');
        if (contactSection) {
          const navHeight = 64;
          const targetPosition = contactSection.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({ top: targetPosition, behavior: 'smooth' });
          setTimeout(() => select.focus(), 500);
        }
      }
    });
  });
}

function renderPortfolio(data) {
  const { projects } = data;

  // Filters
  const categories = [...new Set(projects.map(p => p.category))];
  const filterLabels = { all: 'All', student: 'Student Systems', ecommerce: 'E-Commerce &amp; Web', both: 'Both' };
  $('#portfolio-subheadline').textContent = `${projects.length} real systems built for students and businesses in Nairobi`;

  $('#portfolio-filters').innerHTML = `
    <button role="tab" class="filter-btn active" data-filter="all" aria-selected="true" aria-controls="portfolio-grid">All</button>
    ${categories.includes('student') ? `<button role="tab" class="filter-btn" data-filter="student" aria-selected="false" aria-controls="portfolio-grid">Student Systems</button>` : ''}
    ${categories.includes('ecommerce') ? `<button role="tab" class="filter-btn" data-filter="ecommerce" aria-selected="false" aria-controls="portfolio-grid">E-Commerce &amp; Web</button>` : ''}
  `.trim();

  // Projects
  $('#portfolio-grid').innerHTML = projects.map(p => {
    const catLabels = { student: 'Student Systems', ecommerce: 'E-Commerce &amp; Web', both: 'Student Systems • E-Commerce &amp; Web' };
    const demoMsg = p.demo_message || `Hi G & T Core, I'd like a live demo of the ${p.title}.`;
    return `
      <article class="project-card" data-category="${p.category}" data-project="${escapeHtml(p.title)}">
        <div class="project-visual" aria-hidden="true">
          ${p.svg_illustration || '<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#0F172A"/></svg>'}
        </div>
        <div class="project-info">
          <span class="project-category">${catLabels[p.category] || p.category}</span>
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="project-tags">
            ${(p.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <button type="button" class="btn btn-secondary demo-btn" data-project="${escapeHtml(p.title)}" data-demo-msg="${escapeHtml(demoMsg)}" aria-label="Request live demo of ${escapeHtml(p.title)}">Request Live Demo</button>
        </div>
      </article>
    `;
  }).join('');

  // Re-attach filter listeners
  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      $$('.filter-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      $$('.project-card').forEach(card => {
        const category = card.dataset.category;
        const shouldShow = filter === 'all' ||
                          category === filter ||
                          (filter === 'student' && category === 'both') ||
                          (filter === 'ecommerce' && category === 'both');
        card.style.display = shouldShow ? '' : 'none';
        card.hidden = !shouldShow;
      });
    });
  });

  // Re-attach demo button listeners
  $$('.demo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.demoMsg || `Hi G & T Core, I'd like a live demo of the ${btn.dataset.project}.`;
      window.open(whatsappUrl(msg), '_blank', 'noopener,noreferrer');
    });
  });
}

function renderProcess(data) {
  const { processSteps } = data;
  $('#process-subheadline').textContent = `${processSteps.length} steps from conversation to deployed system`;

  $('#process-steps').innerHTML = processSteps.map(p => `
    <li class="process-step">
      <div class="step-number" aria-hidden="true">${p.step_number}</div>
      <div class="step-content">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.description)}</p>
      </div>
    </li>
  `).join('');
}

function renderFAQs(data) {
  const { faqs } = data;
  $('#faq-subheadline').textContent = `${faqs.length} common questions answered`;

  $('#faq-list').innerHTML = faqs.map(f => `
    <details class="faq-item">
      <summary class="faq-question">${escapeHtml(f.question)}</summary>
      <div class="faq-answer"><p>${escapeHtml(f.answer)}</p></div>
    </details>
  `).join('');
}

function renderContact(data) {
  const { contactInfo, services, siteSettings } = data;
  const whatsappNum = contactInfo.whatsapp_number || '+254794843896';
  const callNum = contactInfo.call_number || '+254734994754';
  const cleanWhatsapp = whatsappNum.replace(/\D/g, '');
  const cleanCall = callNum.replace(/\D/g, '');
  const defaultMsg = contactInfo.whatsapp_default_message || "Hi G & T Core, I'd like to inquire about building a system or website.";

  $('#contact-subheadline').textContent = 'WhatsApp is fastest. The form works too.';

  $('#contact-info').innerHTML = `
    <h3>Get in Touch</h3>
    <div class="contact-item">
      <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
      </svg>
      <div>
        <p>WhatsApp: <a href="${whatsappUrl(defaultMsg)}" target="_blank" rel="noopener noreferrer">${escapeHtml(whatsappNum)}</a></p>
        <p>Calls: <a href="tel:${cleanCall}">${escapeHtml(callNum)}</a></p>
      </div>
    </div>
    <div class="contact-item">
      <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
      <div><p>${escapeHtml(contactInfo.location || 'Nairobi, Kenya')}</p></div>
    </div>
    <div class="contact-item">
      <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
      <div><p>${escapeHtml(contactInfo.hours || 'Mon–Sat, 8:00 AM – 6:00 PM (EAT)')}</p></div>
    </div>
    <div class="contact-buttons">
      <a href="${whatsappUrl(defaultMsg)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
        <svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.466-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.672z"/></svg>
        Chat on WhatsApp
      </a>
      <a href="tel:${cleanCall}" class="btn btn-secondary">Call Us</a>
    </div>
  `;

  // Populate service select
  const serviceSelect = $('#service');
  serviceSelect.innerHTML = `
    <option value="">Select a service</option>
    ${services.map(s => `<option value="${escapeHtml(s.form_value)}">${escapeHtml(s.title)}</option>`).join('')}
  `;

  // Footer contact
  $('#footer-contact').innerHTML = `
    <h4>Contact</h4>
    <p>${escapeHtml(contactInfo.location || 'Nairobi, Kenya')}</p>
    <p><a href="${whatsappUrl(defaultMsg)}" target="_blank" rel="noopener noreferrer">WhatsApp: ${escapeHtml(whatsappNum)}</a></p>
    <p><a href="tel:${cleanCall}">Call: ${escapeHtml(callNum)}</a></p>
  `;

  // Footer brand
  $('#footer-brand').textContent = siteSettings.site_name || 'G & T Core';
  $('#footer-tagline').textContent = siteSettings.tagline || 'Custom Software Systems & Web Applications for Final-Year Projects & Growing Businesses';
  $('#nav-brand').textContent = siteSettings.site_name || 'G & T Core';
}

function renderStructuredData(data) {
  const { siteSettings, contactInfo } = data;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": siteSettings.site_name || "G & T Core",
    "description": siteSettings.tagline || "Custom Software Systems & Web Applications for Final-Year Projects & Growing Businesses",
    "url": "https://gandtcore.example.com/",
    "telephone": contactInfo.call_number || "+254734994754",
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
    "serviceType": "Software Development, Web Development, M-Pesa Integration, Project Mentorship, IT Support"
  };
  $('#structured-data').textContent = JSON.stringify(structuredData, null, 2);
}

// ========================================
// FORM HANDLING (from original script.js)
// ========================================
function initForm() {
  const form = $('#contact-form');
  const submitBtn = $('.btn-submit', form);
  const whatsappFormBtn = $('#whatsapp-form-btn');
  const formStatus = $('#form-status');
  const honeypot = $('.honeypot', form);

  const validators = {
    name: (value) => value.trim().length >= 2,
    phone: (value) => /^[\+]?[0-9\s\-\(\)]{10,}$/.test(value.trim()),
    service: (value) => value !== '',
    message: (value) => value.trim().length >= 20
  };

  const errorMessages = {
    name: 'Please enter your name (at least 2 characters)',
    phone: 'Please enter a valid phone number',
    service: 'Please select a service type',
    message: 'Please describe your project (at least 20 characters)'
  };

  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;
    const isValid = validator(field.value);
    const errorEl = $(`#${field.name}-error`);
    field.setAttribute('aria-invalid', !isValid);
    if (errorEl) errorEl.textContent = isValid ? '' : errorMessages[field.name];
    return isValid;
  }

  function validateForm() {
    const fields = ['name', 'phone', 'service', 'message'];
    return fields.every(fieldName => validateField(form.elements[fieldName]));
  }

  function updateSubmitState() {
    const isValid = validateForm();
    const isHoneypotFilled = honeypot && honeypot.value !== '';
    submitBtn.disabled = !isValid || isHoneypotFilled;
  }

  $$('input, select, textarea', form).forEach(field => {
    field.addEventListener('input', () => { validateField(field); updateSubmitState(); });
    field.addEventListener('blur', () => validateField(field));
  });

  updateSubmitState();

  async function submitForm(formData) {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    formStatus.hidden = true;
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        formStatus.className = 'form-status success';
        formStatus.textContent = "Thanks! Your inquiry has been sent. We'll get back to you soon.";
        formStatus.hidden = false;
        form.reset();
        updateSubmitState();
      } else {
        throw new Error(data.message || 'Submission failed');
      }
    } catch (error) {
      formStatus.className = 'form-status error';
      formStatus.textContent = 'Something went wrong. Please try again or use WhatsApp.';
      formStatus.hidden = false;
    } finally {
      submitBtn.classList.remove('loading');
      updateSubmitState();
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (honeypot && honeypot.value !== '') return;
    if (!validateForm()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;
    await submitForm(data);
  });

  whatsappFormBtn.addEventListener('click', () => {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;
    delete data.access_key;
    delete data.subject;
    const messageParts = [
      'Hi G & T Core,',
      '',
      `Name: ${data.name}`,
      `Phone/WhatsApp: ${data.phone}`,
      `Service: ${data.service}`,
      data.deadline ? `Deadline: ${data.deadline}` : '',
      '',
      'Project Description:',
      data.message
    ].filter(Boolean);
    const message = messageParts.join('\n');
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
  });
}

// ========================================
// NAVIGATION & UI (from original script.js)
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

  // Smooth scroll offset
  const navHeight = 64;
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  // Nav background on scroll
  const nav = $('.nav');
  let lastScrollY = window.scrollY;
  const handleNavScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > 20) {
      nav.style.background = 'rgba(15, 23, 42, 0.95)';
      nav.style.borderBottomColor = 'rgba(255, 255, 255, 0.12)';
    } else {
      nav.style.background = 'rgba(15, 23, 42, 0.85)';
      nav.style.borderBottomColor = 'rgba(255, 255, 255, 0.08)';
    }
    lastScrollY = currentScrollY;
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });
}

// ========================================
// SCROLL REVEAL ANIMATIONS
// ========================================
function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  $$('.service-card, .project-card, .process-step, .faq-item, .contact-info, .contact-form').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    revealObserver.observe(el);
  });

  const style = document.createElement('style');
  style.textContent = `.is-visible { opacity: 1 !important; transform: translateY(0) !important; }`;
  document.head.appendChild(style);
}

// ========================================
// FAB TOOLTIP ON MOBILE
// ========================================
function initFab() {
  const fab = $('.fab');
  if (fab) {
    let touchTimer;
    fab.addEventListener('touchstart', () => {
      clearTimeout(touchTimer);
      fab.classList.add('show-tooltip');
    }, { passive: true });
    fab.addEventListener('touchend', () => {
      touchTimer = setTimeout(() => fab.classList.remove('show-tooltip'), 2000);
    }, { passive: true });
  }
}

// ========================================
// FORM AUTO-SAVE TO LOCALSTORAGE
// ========================================
function initFormAutosave() {
  const form = $('#contact-form');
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
        // Trigger validation update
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
    const status = $('#form-status').textContent;
    if (status && status.includes('Thanks')) clearFormDraft();
  }, 1000));
}

// ========================================
// YEAR IN FOOTER
// ========================================
$('#year').textContent = new Date().getFullYear();

// ========================================
// MAIN INITIALIZATION
// ========================================
async function init() {
  const data = await fetchData();
  if (!data) return;

  renderHero(data);
  renderServices(data);
  renderPortfolio(data);
  renderProcess(data);
  renderFAQs(data);
  renderContact(data);
  renderStructuredData(data);

  initNavigation();
  initForm();
  initScrollReveal();
  initFab();
  initFormAutosave();
}

init();
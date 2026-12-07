// ========================================
// G & T Core - Main JavaScript
// ========================================

(function() {
  'use strict';

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(null, args), delay);
    };
  };

  const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // ========================================
  // MOBILE NAVIGATION
  // ========================================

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

    // Close menu when a link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });
  }

  // ========================================
  // SMOOTH SCROLL OFFSET FOR STICKY NAV
  // ========================================

  const navHeight = 64; // matches CSS --nav-height

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        // Focus for accessibility
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  // ========================================
  // PORTFOLIO FILTERS
  // ========================================

  const filterButtons = $$('.filter-btn');
  const projectCards = $$('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Filter projects
      projectCards.forEach(card => {
        const category = card.dataset.category;
        const shouldShow = filter === 'all' ||
                          category === filter ||
                          (filter === 'student' && category === 'both') ||
                          (filter === 'ecommerce' && category === 'both');

        if (shouldShow) {
          card.style.display = '';
          card.hidden = false;
          // Trigger reflow for animation
          card.offsetHeight;
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
            card.hidden = true;
          }, 300);
        }
      });
    });
  });

  // ========================================
  // SERVICE CTA BUTTONS - PRESELECT FORM
  // ========================================

  const serviceButtons = $$('.service-cta');
  const serviceSelect = $('#service');

  serviceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const service = btn.dataset.service;
      if (serviceSelect && service) {
        serviceSelect.value = service;
        // Scroll to contact form
        const contactSection = $('#contact');
        if (contactSection) {
          const targetPosition = contactSection.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          // Focus the select after scroll
          setTimeout(() => serviceSelect.focus(), 500);
        }
      }
    });
  });

  // ========================================
  // DEMO BUTTONS - WHATSAPP WITH PROJECT NAME
  // ========================================

  const demoButtons = $$('.demo-btn');
  const WHATSAPP_BASE = 'https://wa.me/254794843896?text=';

  demoButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const projectName = btn.dataset.project;
      const message = `Hi G & T Core, I'd like a live demo of the ${projectName}.`;
      const url = WHATSAPP_BASE + encodeURIComponent(message);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  });

  // ========================================
  // FORM HANDLING
  // ========================================

  const form = $('#contact-form');
  const submitBtn = $('.btn-submit', form);
  const whatsappFormBtn = $('#whatsapp-form-btn');
  const formStatus = $('#form-status');
  const honeypot = $('.honeypot', form);

  // Validation patterns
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

  // Validate single field
  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;

    const isValid = validator(field.value);
    const errorEl = $(`#${field.name}-error`);

    field.setAttribute('aria-invalid', !isValid);
    if (errorEl) {
      errorEl.textContent = isValid ? '' : errorMessages[field.name];
    }

    return isValid;
  }

  // Validate entire form
  function validateForm() {
    const fields = ['name', 'phone', 'service', 'message'];
    return fields.every(fieldName => {
      const field = form.elements[fieldName];
      return validateField(field);
    });
  }

  // Update submit button state
  function updateSubmitState() {
    const isValid = validateForm();
    const isHoneypotFilled = honeypot && honeypot.value !== '';
    submitBtn.disabled = !isValid || isHoneypotFilled;
  }

  // Real-time validation
  $$('input, select, textarea', form).forEach(field => {
    field.addEventListener('input', () => {
      validateField(field);
      updateSubmitState();
    });
    field.addEventListener('blur', () => validateField(field));
  });

  // Initial state
  updateSubmitState();

  // Form submission via Web3Forms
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
        formStatus.textContent = 'Thanks! Your inquiry has been sent. We\'ll get back to you soon.';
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
      // Keep user's input
    } finally {
      submitBtn.classList.remove('loading');
      updateSubmitState();
    }
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Check honeypot
      if (honeypot && honeypot.value !== '') {
        return; // Silently ignore spam
      }

      if (!validateForm()) {
        // Focus first invalid field
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      // Don't send honeypot
      delete data.bot_check;

      await submitForm(data);
    });
  }

  // WhatsApp form submission
  if (whatsappFormBtn) {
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
      const url = WHATSAPP_BASE + encodeURIComponent(message);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // ========================================
  // CURRENT YEAR IN FOOTER
  // ========================================

  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ========================================
  // SCROLL REVEAL ANIMATIONS
  // ========================================

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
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

    // Elements to reveal
    $$('.service-card, .project-card, .process-step, .faq-item, .contact-info, .contact-form').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      revealObserver.observe(el);
    });

    // Add visible class styles
    const style = document.createElement('style');
    style.textContent = `
      .is-visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ========================================
  // NAV BACKGROUND ON SCROLL
  // ========================================

  const nav = $('.nav');
  let lastScrollY = window.scrollY;

  const handleNavScroll = throttle(() => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 20) {
      nav.style.background = 'rgba(15, 23, 42, 0.95)';
      nav.style.borderBottomColor = 'rgba(255, 255, 255, 0.12)';
    } else {
      nav.style.background = 'rgba(15, 23, 42, 0.85)';
      nav.style.borderBottomColor = 'rgba(255, 255, 255, 0.08)';
    }

    lastScrollY = currentScrollY;
  }, 50);

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ========================================
  // FAB TOOLTIP ON MOBILE (touch)
  // ========================================

  const fab = $('.fab');
  if (fab) {
    let touchTimer;

    fab.addEventListener('touchstart', () => {
      clearTimeout(touchTimer);
      fab.classList.add('show-tooltip');
    }, { passive: true });

    fab.addEventListener('touchend', () => {
      touchTimer = setTimeout(() => {
        fab.classList.remove('show-tooltip');
      }, 2000);
    }, { passive: true });
  }

  // ========================================
  // FORM AUTO-SAVE TO LOCALSTORAGE
  // ========================================

  const STORAGE_KEY = 'gandtcore_form_draft';

  function saveFormDraft() {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    delete data.bot_check;
    delete data.access_key;
    delete data.subject;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadFormDraft() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        Object.entries(data).forEach(([name, value]) => {
          const field = form.elements[name];
          if (field && field.type !== 'hidden') {
            field.value = value;
          }
        });
        updateSubmitState();
      } catch (e) {
        console.warn('Failed to parse form draft', e);
      }
    }
  }

  function clearFormDraft() {
    localStorage.removeItem(STORAGE_KEY);
  }

  if (form) {
    // Load draft on page load
    loadFormDraft();

    // Save on input
    $$('input, select, textarea', form).forEach(field => {
      field.addEventListener('input', debounce(saveFormDraft, 1000));
    });

    // Clear on successful submit
    form.addEventListener('submit', () => {
      // We'll clear after checking success in submitForm
      setTimeout(() => {
        const status = formStatus.textContent;
        if (status && status.includes('Thanks')) {
          clearFormDraft();
        }
      }, 1000);
    });
  }

  // ========================================
  // PERFORMANCE: LAZY LOAD NON-CRITICAL
  // ========================================

  // Defer non-critical work until idle
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      // Any non-critical initialization can go here
    });
  } else {
    setTimeout(() => {
      // Fallback
    }, 2000);
  }

})();
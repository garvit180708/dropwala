/* ==========================================================================
   Dropwala Landing Page — Vanilla JS
   ========================================================================== */

/**
 * Backend integration config for the Waitlist Form.
 * Switch `provider` from "demo" to "formspree" or "google-sheets" once ready.
 */
const WAITLIST_CONFIG = {
  // Options: "demo" | "formspree" | "google-sheets"
  provider: 'demo',

  // 1) Formspree: create a free form at https://formspree.io and paste endpoint
  formspreeUrl: 'https://formspree.io/f/YOUR_FORMSPREE_ID',

  // 2) Google Sheets: deploy a Google Apps Script Web App and paste its /exec URL
  googleSheetsUrl: 'https://script.google.com/macros/s/YOUR_APPS_SCRIPT_ID/exec',
};

document.addEventListener('DOMContentLoaded', () => {
  initCopyrightYear();
  initMobileNav();
  initScrollReveal();
  initPhoneMockup();
  initHeroButtons();
  initFaqAccordion();
  initWaitlistForm();
});

function initCopyrightYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* Mobile Menu Toggle */
function initMobileNav() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!menuBtn || !mobileMenu) return;

  const closeMenu = () => {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenu.classList.toggle('hidden', isExpanded);
    menuBtn.setAttribute('aria-expanded', String(!isExpanded));
  });

  mobileMenu.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

/* Subtle Fade-In on Scroll */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* Interactive Phone Mockup Slot Selector */
function initPhoneMockup() {
  const slotButtons = document.querySelectorAll('.slot-option');
  const confirmBtn = document.getElementById('mockup-confirm-btn');
  const feedbackEl = document.getElementById('mockup-feedback');
  if (!slotButtons.length || !confirmBtn) return;

  let selectedSlot = '6–6:30 PM';

  const checkIconMarkup = `
    <svg class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fill-rule="evenodd" d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.2 7.25a1 1 0 0 1-1.42-.004l-3.4-3.45a1 1 0 1 1 1.424-1.404l2.69 2.73 6.49-6.53a1 1 0 0 1 1.41-.006Z" clip-rule="evenodd" />
    </svg>
  `;

  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = btn.dataset.slot || '6–6:30 PM';

      slotButtons.forEach((other) => {
        const isCurrent = other === btn;
        other.setAttribute('aria-checked', String(isCurrent));

        other.classList.toggle('border-orange-500', isCurrent);
        other.classList.toggle('bg-orange-500/15', isCurrent);
        other.classList.toggle('border-zinc-800', !isCurrent);
        other.classList.toggle('bg-zinc-900/70', !isCurrent);

        const title = other.querySelector('span:first-child');
        const subtitle = other.querySelector('span:last-child');
        const dot = other.querySelector('.slot-dot');

        if (title) {
          title.classList.toggle('font-bold', isCurrent);
          title.classList.toggle('text-white', isCurrent);
          title.classList.toggle('font-semibold', !isCurrent);
          title.classList.toggle('text-zinc-200', !isCurrent);
        }
        if (subtitle) {
          subtitle.classList.toggle('text-orange-300', isCurrent);
          subtitle.classList.toggle('text-zinc-400', !isCurrent);
        }
        if (dot) {
          if (isCurrent) {
            dot.className =
              'slot-dot flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-zinc-950';
            dot.innerHTML = checkIconMarkup;
          } else {
            dot.className = 'slot-dot h-5 w-5 rounded-full border border-zinc-700';
            dot.innerHTML = '';
          }
        }
      });

      confirmBtn.textContent = `Confirm ${selectedSlot} slot`;
      if (feedbackEl) feedbackEl.textContent = '';
    });
  });

  confirmBtn.addEventListener('click', () => {
    if (feedbackEl) {
      feedbackEl.textContent = `Locked in for ${selectedSlot} today!`;
    }
  });
}

/* Pre-fill role when clicking "Get your society on board" */
function initHeroButtons() {
  const societyBtn = document.getElementById('cta-society-btn');
  const waitlistBtn = document.getElementById('cta-waitlist-btn');
  const roleSelect = document.getElementById('role');
  const nameInput = document.getElementById('name');

  if (societyBtn && roleSelect) {
    societyBtn.addEventListener('click', () => {
      roleSelect.value = 'society-committee';
    });
  }

  if (waitlistBtn && nameInput) {
    waitlistBtn.addEventListener('click', () => {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 400);
    });
  }
}

/* FAQ Accordion */
function initFaqAccordion() {
  const buttons = document.querySelectorAll('.faq-btn');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Collapse other items for a clean mobile experience
      buttons.forEach((otherBtn) => {
        const otherId = otherBtn.getAttribute('aria-controls');
        const otherPanel = otherId ? document.getElementById(otherId) : null;
        otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.classList.add('hidden');
      });

      if (!isOpen && panel) {
        btn.setAttribute('aria-expanded', 'true');
        panel.classList.remove('hidden');
      }
    });
  });
}

/* Waitlist Form Validation & Submission */
function initWaitlistForm() {
  const form = document.getElementById('waitlist-form');
  const successBox = document.getElementById('waitlist-success');
  const successHeading = document.getElementById('success-heading');
  const successMsg = document.getElementById('success-message');
  const resetBtn = document.getElementById('reset-form-btn');
  const submitBtn = document.getElementById('submit-btn');
  const errorBanner = document.getElementById('form-error-banner');

  if (!form || !successBox) return;

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('name-error'),
      validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
    },
    phone: {
      input: document.getElementById('phone'),
      error: document.getElementById('phone-error'),
      validate: (v) => {
        const digits = v.replace(/[\s\-()]/g, '').replace(/^\+?91/, '');
        return /^[6-9]\d{9}$/.test(digits)
          ? ''
          : 'Enter a valid 10-digit Indian mobile number.';
      },
    },
    society: {
      input: document.getElementById('society'),
      error: document.getElementById('society-error'),
      validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your society or apartment name.'),
    },
    city: {
      input: document.getElementById('city'),
      error: document.getElementById('city-error'),
      validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your city.'),
    },
    role: {
      input: document.getElementById('role'),
      error: document.getElementById('role-error'),
      validate: (v) => (v ? '' : 'Please select your role.'),
    },
  };

  const setFieldError = (key, message) => {
    const { input, error } = fields[key];
    if (!input || !error) return;
    if (message) {
      error.textContent = message;
      error.classList.remove('hidden');
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('border-red-500');
    } else {
      error.textContent = '';
      error.classList.add('hidden');
      input.removeAttribute('aria-invalid');
      input.classList.remove('border-red-500');
    }
  };

  Object.keys(fields).forEach((key) => {
    const { input, validate } = fields[key];
    if (!input) return;
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        setFieldError(key, validate(input.value));
      }
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (errorBanner) errorBanner.classList.add('hidden');

    let firstInvalidInput = null;
    let isValid = true;

    Object.keys(fields).forEach((key) => {
      const { input, validate } = fields[key];
      const msg = validate(input ? input.value : '');
      setFieldError(key, msg);
      if (msg && isValid) {
        isValid = false;
        firstInvalidInput = input;
      }
    });

    if (!isValid) {
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    const payload = {
      name: fields.name.input.value.trim(),
      phone: fields.phone.input.value.trim(),
      society: fields.society.input.value.trim(),
      city: fields.city.input.value.trim(),
      role: fields.role.input.value,
      submittedAt: new Date().toISOString(),
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    try {
      await submitWaitlistPayload(payload);

      form.classList.add('hidden');
      successBox.classList.remove('hidden');
      if (successHeading) {
        successHeading.textContent = `You're on the list, ${payload.name}!`;
      }
      if (successMsg) {
        successMsg.textContent = `We've noted ${payload.society} (${payload.city}). Our team will reach out on WhatsApp (${payload.phone}) when Dropwala opens near you.`;
      }
    } catch (err) {
      if (errorBanner) {
        errorBanner.textContent =
          'Something went wrong while saving your details. Please try again in a moment.';
        errorBanner.classList.remove('hidden');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Join the waitlist';
      }
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      Object.keys(fields).forEach((key) => setFieldError(key, ''));
      successBox.classList.add('hidden');
      form.classList.remove('hidden');
      fields.name.input?.focus();
    });
  }
}

async function submitWaitlistPayload(payload) {
  if (WAITLIST_CONFIG.provider === 'formspree') {
    const res = await fetch(WAITLIST_CONFIG.formspreeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Formspree submission failed');
    return res.json();
  }

  if (WAITLIST_CONFIG.provider === 'google-sheets') {
    // Google Apps Script Web App accepts FormData without triggering CORS preflight issues
    const body = new FormData();
    Object.entries(payload).forEach(([k, v]) => body.append(k, v));

    await fetch(WAITLIST_CONFIG.googleSheetsUrl, {
      method: 'POST',
      mode: 'no-cors',
      body,
    });
    return { ok: true };
  }

  // Demo mode: simulate a fast network round-trip
  await new Promise((resolve) => setTimeout(resolve, 450));
  return { ok: true, mode: 'demo' };
}

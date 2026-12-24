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
  initWaitlistForm();
  initSocietyLinks();
});

/* Society buttons pre-select the committee role in the form */
function initSocietyLinks() {
  document.querySelectorAll('[data-role]').forEach((link) => {
    link.addEventListener('click', () => {
      document.getElementById('role').value = link.dataset.role;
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
      input.setAttribute('aria-invalid', 'true');
    } else {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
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
    if (errorBanner) errorBanner.hidden = true;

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

      form.hidden = true;
      successBox.hidden = false;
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
        errorBanner.hidden = false;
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
      successBox.hidden = true;
      form.hidden = false;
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

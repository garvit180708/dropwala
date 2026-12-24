/* waitlist.js: checks the waitlist form and sends it */

/**
 * Where the form sends its data.
 *   'demo'          saves in this browser only, nothing is sent
 *   'formspree'     emails you each entry (https://formspree.io)
 *   'google-sheets' adds a row through a Google Apps Script web app
 */
const WAITLIST_CONFIG = {
  provider: 'demo',
  formspreeUrl: 'https://formspree.io/f/YOUR_FORMSPREE_ID',
  googleSheetsUrl: 'https://script.google.com/macros/s/YOUR_APPS_SCRIPT_ID/exec',
};

(function () {
  const STORAGE_KEY = 'dropwala.waitlist';
  const form = document.getElementById('waitlist-form');
  const success = document.getElementById('waitlist-success');
  const submitButton = document.getElementById('submit-btn');
  const banner = document.getElementById('form-error-banner');

  // "+91 98765-43210", "098765 43210" and "9876543210" all become "9876543210"
  function cleanPhone(value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  }

  // One rule per field. Each returns an error message, or '' when the value is fine.
  const rules = {
    name: (value) => (value.length >= 2 ? '' : 'Enter your full name'),
    phone: (value) =>
      /^[6-9]\d{9}$/.test(cleanPhone(value)) ? '' : 'Enter a 10-digit Indian mobile number',
    society: (value) => (value.length >= 2 ? '' : 'Enter your society or apartment name'),
    city: (value) => (value.length >= 2 ? '' : 'Enter your city'),
    role: (value) => (value ? '' : 'Choose your role'),
  };

  function checkField(name) {
    const input = form.elements[name];
    const message = rules[name](input.value.trim());
    document.getElementById(`${name}-error`).textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !message;
  }

  async function send(entry) {
    if (WAITLIST_CONFIG.provider === 'formspree') {
      const response = await fetch(WAITLIST_CONFIG.formspreeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(entry),
      });
      if (!response.ok) throw new Error('Formspree refused the entry');
      return;
    }

    if (WAITLIST_CONFIG.provider === 'google-sheets') {
      const body = new FormData();
      Object.entries(entry).forEach(([key, value]) => body.append(key, value));
      // With no-cors the browser hides the reply, so only network failures are caught
      await fetch(WAITLIST_CONFIG.googleSheetsUrl, { method: 'POST', mode: 'no-cors', body });
      return;
    }

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    saved.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }

  function showSuccess(entry) {
    // textContent (not innerHTML) keeps anything typed in the form as plain text
    document.getElementById('success-heading').textContent = `You're on the list, ${entry.name}`;
    document.getElementById('success-message').textContent =
      WAITLIST_CONFIG.provider === 'demo'
        ? `This is a demo, so ${entry.society} was saved in this browser only and nobody will contact you.`
        : `We've noted ${entry.society}, ${entry.city}. We'll message ${entry.phone} on WhatsApp when Dropwala opens near you.`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  // Once a field shows an error, re-check it on every keystroke
  form.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true') checkField(event.target.name);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    banner.hidden = true;

    const invalid = Object.keys(rules).filter((name) => !checkField(name));
    if (invalid.length) {
      form.elements[invalid[0]].focus();
      return;
    }

    const entry = { submittedAt: new Date().toISOString() };
    Object.keys(rules).forEach((name) => {
      entry[name] = form.elements[name].value.trim();
    });
    entry.phone = cleanPhone(entry.phone);

    submitButton.disabled = true;
    submitButton.textContent = 'Sending';
    try {
      await send(entry);
      showSuccess(entry);
    } catch (error) {
      console.error(error);
      banner.textContent = "Your details weren't saved. Check your connection and try again.";
      banner.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Join the waitlist';
    }
  });

  document.getElementById('reset-form-btn').addEventListener('click', () => {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  // Buttons elsewhere on the page can pre-select a role
  document.querySelectorAll('[data-role]').forEach((link) => {
    link.addEventListener('click', () => {
      form.elements.role.value = link.dataset.role;
    });
  });
})();

# dropwala Landing Page

Single-page responsive landing website for **dropwala** — *Parcels, on your time*. Secure parcel-receiving and evening slot delivery for Indian residential societies.

## Project Structure

- `index.html` — Semantic HTML, SEO/OG tags, Tailwind CSS, Dropwala brand logo, and all 8 sections
- `styles.css` — Scroll-reveal transitions, dark amber-orange glow, and accessible focus styles
- `app.js` — Mobile nav, scroll animations, interactive phone slot picker, FAQ accordion, and waitlist form validation
- `logo.svg` — Vector Dropwala brand lockup (teardrop parcel mark + `dropwala` wordmark)
- `favicon.svg` — Vector squircle app icon matching the Dropwala brand sheet

## Connect the Waitlist Form

Open `app.js` and update `WAITLIST_CONFIG.provider`:

- **Formspree**: Set `provider: 'formspree'` and paste your Formspree endpoint in `formspreeUrl`.
- **Google Sheets**: Deploy a Google Apps Script Web App (`doPost(e)` appending `e.parameter.name`, `phone`, `society`, `city`, `role`), set `provider: 'google-sheets'`, and paste your `/exec` URL in `googleSheetsUrl`.

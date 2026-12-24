# dropwala

*Parcels, on your time.* A website for a parcel-receiving service in Indian residential societies, built with plain HTML, CSS and JavaScript. No framework, no build step.

**This is a student project, not a real service.** The prices, society and parcels are examples.

![The dropwala share image: an apartment tower at dusk with flat 804 lit up](og-preview.png)

## Run it

Open `index.html` in a browser. That's all.

## What it does

- **Evening scene:** pick a slot in the phone and the sky and windows change. Confirm it and a parcel rides up to flat 804.
- **Plan calculator:** compares pay-per-slot with the society plan as you move two sliders.
- **Resident app demo** (`demo.html`): choose parcels, book a drop and hand over with an OTP. It remembers your data after a reload.
- **Waitlist form:** checks every field and can send entries to Formspree or Google Sheets.
- Works on phones, with a keyboard, and with reduced motion turned on.

## Files

| File | Job |
| --- | --- |
| `index.html` | Landing page |
| `demo.html` | Resident app demo |
| `css/base.css` | Colours, buttons, form fields, header and footer for both pages |
| `css/home.css`, `css/demo.css` | Styles for one page each |
| `js/site.js` | Mobile menu and nav highlighting |
| `js/scene.js` | Draws the tower and animates the parcel |
| `js/hero.js` | Slot picker, which controls the scene |
| `js/calculator.js` | Plan calculator |
| `js/waitlist.js` | Form checks and sending |
| `js/demo.js` | The app demo |

New to the code? Read [docs/GUIDE.md](docs/GUIDE.md), which explains how each part works.

## Connect the waitlist form

The form starts in demo mode: entries are saved in the visitor's own browser and **not sent to you**. The page also tells visitors this, so to collect real entries, update the demo wording in the waitlist section of `index.html` and edit `WAITLIST_CONFIG` at the top of `js/waitlist.js`:

- **Formspree:** set `provider: 'formspree'` and paste your endpoint in `formspreeUrl`.
- **Google Sheets:** deploy an Apps Script web app whose `doPost(e)` appends `e.parameter.name`, `phone`, `society`, `city`, `role` and `submittedAt`. Set `provider: 'google-sheets'` and paste its `/exec` URL in `googleSheetsUrl`.

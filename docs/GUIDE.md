# How the website works

Read this with the code open beside it. Each section ends with something to try.

## 1. Three languages, three jobs

- **HTML** says what is on the page: headings, buttons, form fields.
- **CSS** says how it looks: colour, size, position.
- **JavaScript** says what happens when someone does something.

`index.html` loads the CSS in `<head>` and the scripts at the end. The `defer` word on each script means "run this after the page has been read", so the scripts can find the elements they need.

## 2. HTML that does work for free

Choosing the right tag saves JavaScript:

- The FAQ uses `<details>` and `<summary>`. The browser opens and closes them, and the shared `name="faq"` keeps only one open.
- The slot picker uses `<input type="radio">`, so arrow keys already work.
- Every form field has a `<label for="...">`, so tapping the label focuses the field and screen readers can announce it.

**Try it:** add a sixth question by copying one `<details>` block.

## 3. CSS: tokens, grid and media queries

**Tokens.** The top of `css/base.css` lists values such as `--amber: #f7a61c`. The rest of the CSS says `var(--amber)`, so one edit changes the colour in every rule that uses it.

**Grid.** Side-by-side layouts use CSS grid. `grid-template-columns: 5fr 6fr` means two columns that share the space in a 5 to 6 ratio.

**Media queries.** `@media (max-width: 860px) { ... }` only applies on narrow screens. That is where two columns become one.

**Try it:** change `--amber` to another colour and reload.

## 4. The evening scene (`js/hero.js` and `js/scene.js`)

The tower is an SVG, a picture made of shapes. JavaScript adds the windows with two loops: one for floors, one for columns.

1. You pick 8 PM. `hero.js` hears the `change` event and calls `Scene.setHour(8)`.
2. `scene.js` sets `data-hour="8"` on the hero. CSS sees that attribute and fades the sunset.
3. Each window has a `litFrom` hour. If the hour is late enough, the window gets the `is-lit` class.
4. Confirm runs `Scene.deliver()`. It animates the parcel along four points, waits for it to finish, then lights flat 804.

The pattern to remember: **JavaScript changes a class or attribute, and CSS decides how that looks.**

**Try it:** change the animation's `duration` from 1800 to 5000.

## 5. The calculator (`js/calculator.js`)

Every move of a slider fires an `input` event, which runs `update()`. That function reads both sliders, does the sums and writes the results:

- Pay per slot = drops × ₹15 to drops × ₹19
- Society plan = ₹29 for each flat

So the society plan is cheaper from 2 drops a month (₹30 is more than ₹29).

**Try it:** change `PLAN_PER_FLAT` to 49 and see where the verdict flips. The "₹29" text in `index.html` needs changing too.

## 6. The waitlist form (`js/waitlist.js`)

1. `event.preventDefault()` stops the browser from reloading the page.
2. The `rules` object has one small function per field. It returns an error message, or an empty string if the value is fine.
3. If something is wrong, the first bad field gets the focus.
4. Otherwise `send()` delivers the entry. `await` waits for it, and `try / catch` handles a failure.

**A bug worth knowing about.** The first version removed "91" from the start of any number, because 91 is India's country code. But `9123456789` is a normal mobile number that happens to start with 91, so it was rejected. Now 91 is only removed when there are 12 digits.

## 7. The app demo (`js/demo.js`)

This is the most important file to understand, because React and similar tools use the same idea.

1. `state` is one object holding every parcel and every booked drop.
2. A click changes `state`.
3. `save()` stores it, and `render()` redraws the page from it.

Each parcel has a `status` that moves from `desk` to `booked` to `delivered`. The three lists on the page show the same parcels, filtered by status.

`localStorage` keeps text in the browser between visits. It only stores text, so `JSON.stringify` turns the object into text and `JSON.parse` turns it back.

**What a real version would need:** a server and a database. Here the OTP is made in the browser, where anyone could read it. A real service would create and check it on the server.

**Try it:** add a courier to `SAMPLE_PARCELS`, then press "Simulate a courier" until it appears.

## Questions you may be asked about this project

- **Why no framework?** Two pages don't need one, and plain code shows the basics.
- **Why `textContent` and not `innerHTML`?** `innerHTML` would run HTML that a visitor types into the form. `textContent` always shows it as plain text.
- **What is event delegation?** Putting one listener on a parent instead of one on every child. The menu in `js/site.js` does this.
- **How is it accessible?** Labels on fields, visible keyboard focus, a skip link, messages announced to screen readers, and no animation for people who turn motion off.
- **What would you add next?** A server for real parcels and logins, and a screen for the desk staff.

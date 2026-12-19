# FixVerse website

Static site, no build step: plain HTML, CSS and JavaScript. Open `index.html` or upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).

## Pages
- `index.html`: home with services explorer, symptom checker, FAQ
- `about.html`: story, promises, service area
- `booking.html`: four-step appointment request with calendar

## Things to replace before launch
- Phone `(555) 123-4567` / `tel:+15551234567` and email `hello@fixverse.example` (all three HTML files)
- Business hours (footer, about page, and `HOURS` in `js/booking.js`)
- Sample story text on `about.html`
- Service area wording on `about.html`

## Receiving bookings
Set `FORM_ENDPOINT` at the top of `js/booking.js` to a form service URL that accepts JSON POSTs (for example Formspree). Until then the form shows a "preview mode" confirmation and sends nothing.

## Editing services
Appliance names, descriptions, symptoms and illustrations live in `js/appliances.js`.

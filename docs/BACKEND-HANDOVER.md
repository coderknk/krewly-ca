# Backend handover

This frontend is a set of static HTML pages, CSS and plain JavaScript. It works with any backend
(Laravel, Django, Rails, Express, .NET, PHP, …) and does not assume any existing routes.

## 1. Integration checklist

1. **Config** – in `assets/js/config.js` set `API_CONFIG.BASE_URL`, `USE_MOCK_DATA: false`, and the
   public `SITE_CONFIG.PHONE / EMAIL / LOCATION / SOCIAL`. Empty values show a visible placeholder.
2. **Endpoints** – implement or map the 7 calls in [API-INTEGRATION.md](API-INTEGRATION.md).
   If your routes or field names differ, change only the matching function in `assets/js/api.js`
   (for example, rename fields there so the UI still receives the documented shape).
3. **Remove mock data** – delete `assets/js/mock-data.js` and its `<script>` tag from each page.
4. **Partials** – render `partials/header.html` and `partials/footer.html` server-side (section 3).
5. **Routes** – optionally serve pretty URLs (section 4).
6. **Security** – see section 6. In particular, `verified` must only ever be set by the backend.
7. **Legal** – replace the placeholder text in `privacy.html` and `terms.html`, then remove their `noindex`.
8. **Verify** – open `/tests/` (self-check) and click through the pages with the console open.

## 2. Every form submission

| Page | Form | JS entry point | API call | Method / content type | Success UI |
|---|---|---|---|---|---|
| `contact.html` | `#krContactForm` | `initContactForm()` in `forms.js` | `KrApi.submitContactForm(data)` | `POST /contact` · JSON | “Message sent” panel with reference `data.id` |
| `add-business.html` | `#krAddBusinessForm` | `initAddBusinessForm()` in `forms.js` | `KrApi.submitBusiness(formData)` | `POST /business-submissions` · multipart | “Submitted for review” panel |
| `business-details.html` | `.kr-booking-form` (generated) | `mountBookingForm()` in `forms.js` | `KrApi.submitBooking(data)` | `POST /bookings` · JSON | “Request sent” panel |
| Search bars | `.kr-search` | none (native GET) | – | `GET businesses.html?q=&location=` | Listing page |

All three POST forms run client-side validation first, show a loading button, display
`message` from errors, and map `422` `errors` onto fields by `name`. Client-side validation is
for usability only – **validate everything again on the server.**

## 3. Shared header and footer

For the standalone preview, `common.js` replaces every `<div data-kr-include="header|footer">`
with the matching file from `partials/` using `fetch()`. In production, render them on the server
instead – the JS skips the fetch automatically when no `data-kr-include` placeholder exists.

| Stack | Replace `<div data-kr-include="header"></div>` with |
|---|---|
| Laravel Blade | `@include('partials.header')` |
| Django / Jinja | `{% include "partials/header.html" %}` |
| Rails ERB | `<%= render "partials/header" %>` |
| Express (EJS) | `<%- include('partials/header') %>` |
| PHP | `<?php include __DIR__ . '/partials/header.php'; ?>` |

Server-side rendering also lets you output the categories menu, the footer’s popular
categories and the contact details directly. When you do, JS still fills only the empty slots:

- `[data-kr-slot="nav-categories"]` / `[data-kr-slot="footer-categories"]` are overwritten by
  `GET /categories` – remove the `data-kr-slot` attribute if you render them yourself.
- `[data-kr-config]` elements are filled from `SITE_CONFIG` – remove the attribute if you render the values yourself.
- The active nav item comes from `<body data-kr-page="…">`.

## 4. Routes and URLs

| Page | Preview file | Suggested production route |
|---|---|---|
| Home | `index.html` | `/` |
| Listing | `businesses.html?category=photographer&city=Toronto&sort=rating` | `/businesses?category=photographer&city=Toronto&sort=rating` |
| Profile | `business-details.html?slug=premium-event-photography` | `/businesses/premium-event-photography` |
| Contact | `contact.html` (`?subject=advertising` preselects a subject) | `/contact` |
| About | `about.html` | `/about` |
| Add business | `add-business.html` | `/add-business` |
| Legal | `privacy.html`, `terms.html` | `/privacy`, `/terms` |

To switch to pretty URLs:

1. Update `SITE_CONFIG.PAGES` and the two builders in `Kr.url` (`common.js`). For example:
   `details: slug => "/businesses/" + encodeURIComponent(slug)`.
2. `business.js` reads the slug with `Kr.params().slug`. With path-based URLs, either have the
   server pass it (`<body data-slug="…">`) or read it from `location.pathname`.
3. Update the static `href`s in the partials and pages (search for `.html`).
4. Update `<link rel="canonical">` and `og:url` (they assume `https://krewly.ca/`).

## 5. SEO recommendations

- Every page has a unique `<title>`, meta description, canonical URL, Open Graph tags and one `<h1>`.
- The profile page adds `LocalBusiness` JSON-LD in the browser. For best results, render the
  listing and profile pages **server-side** (title, description, JSON-LD, first page of results)
  and let the existing JS take over for filtering and forms.
- Pagination uses real `<a href>` links, so result pages are crawlable.
- Add a `sitemap.xml` with every business profile URL and a `robots.txt` once routes are final.

## 6. Security notes

- **Escaping:** every API value is passed through `Kr.esc()` before reaching `innerHTML`. Keep
  this rule in any new renderer. Your API should still store raw text, not HTML.
- **Verification:** the frontend shows “Verified” only when `verified === true` comes from the API
  and never sends a `verified` field. Ignore any such field in submissions.
- **Uploads:** re-check file type (by content, not extension), size (≤ 5 MB) and count (≤ 8) on the
  server. Strip EXIF metadata, store outside the web root or in object storage, and serve resized copies.
- **External links:** business websites open with `rel="noopener nofollow ugc"`. Only accept
  `http(s)` URLs on the server.
- **Abuse:** rate-limit and CAPTCHA-protect the three POST endpoints. Send a CSRF token through
  `API_CONFIG.HEADERS` (e.g. from a `<meta>` tag rendered by your template).
- **CSP:** external origins in use are `cdn.jsdelivr.net` (Bootstrap + icons, with SRI hashes),
  `fonts.googleapis.com` / `fonts.gstatic.com` and `images.unsplash.com` (mock photos only). The
  homepage hero sets its background image through an inline `style` attribute.
- **Privacy (PIPEDA):** booking requests include an explicit consent checkbox (`consent: true`)
  before customer details are shared with a business. Keep a record of that consent.

## 7. Not implemented on purpose

- Authentication / Business Login (shown as “Coming soon” in the footer)
- Payments – booking requests are requests only; the UI says no payment is taken
- Review submission (needs authenticated customers and moderation)
- Server-side search ranking – the mock does simple substring matching only

## 8. Assets

- `assets/images/logo.svg` – full logo lockup (recreated as SVG from the supplied logo)
- `assets/images/logo-mark.svg` – pin mark and favicon
- `assets/images/maple-leaf.svg`, `placeholder.svg`, `og-krewly.jpg` (social share image, 1200×630)
- Mock photos are hot-linked from Unsplash. Real business images come from your API/storage.

# Krewly.ca – frontend

Canadian local business discovery and booking-request platform. Static, backend-independent
frontend built with **HTML5, CSS3, Bootstrap 5.3, Bootstrap Icons and vanilla JavaScript** –
no build step, no framework, no npm dependencies.

It runs on mock data out of the box. Switching `USE_MOCK_DATA` to `false` connects it to a
real API without changing any page.

## Run locally

The pages load shared partials with `fetch()`, so open them through a local web server, not
by double-clicking the file:

```bash
# from this folder – any static server works
python -m http.server 8080
# or
npx serve .
```

Then open <http://localhost:8080/>.

| URL | What it is |
|---|---|
| `/` | Homepage |
| `/businesses.html?category=photographer&city=Toronto&sort=rating` | Listing with filters from the URL |
| `/business-details.html?slug=premium-event-photography` | Business profile + booking form |
| `/contact.html`, `/about.html`, `/add-business.html` | Other pages |
| `/tests/` | Automated self-check (35 assertions, runs in the browser) |

QA helpers while on mock data: add `?kr_mock=error` to any page to see error states, or
`?kr_mock=invalid` to see server-side (422) field errors on forms. Every form submission is
logged to the browser console with its exact payload.

## Pages

| File | Page |
|---|---|
| `index.html` | Home – hero carousel + search, categories, popular & recent businesses, testimonials, why Krewly, blogs |
| `businesses.html` | Directory – search, filters (category, subcategory, province, city, rating), sorting, pagination, loading/empty/error states |
| `business-details.html` | Universal business profile – gallery, services & packages (CAD), reviews, hours, contact, category-specific booking form, similar businesses |
| `contact.html` | Contact form with validation |
| `about.html` | Company introduction |
| `add-business.html` | Business submission with image upload |
| `privacy.html`, `terms.html` | Placeholders (`noindex`) – replace with real legal text |

## Structure

```
assets/
  css/       style.css (tokens, base, layout) · components.css · responsive.css
  js/        config.js · mock-data.js · api.js · common.js · forms.js · home.js · listings.js · business.js
  images/    logo.svg · logo-mark.svg · maple-leaf.svg · placeholder.svg · og-krewly.jpg
partials/    header.html · footer.html
docs/        API-INTEGRATION.md · COMPONENTS.md · BACKEND-HANDOVER.md
tests/       index.html (self-check)
```

## Configuration

Everything deploy-specific is in `assets/js/config.js`:

- `API_CONFIG` – `BASE_URL`, `API_PREFIX`, `USE_MOCK_DATA`, timeout, extra headers, credentials
- `SITE_CONFIG` – public phone, email, location, social links, page routes, locale (`en-CA`), currency (`CAD`), page size
- `CANADA_PROVINCES`, `CANADA_CITIES` – province/territory list and city suggestions

Contact details are intentionally empty – the site shows `+1 (XXX) XXX-XXXX`-style placeholders until real values are set.

## Connecting a backend

Read [docs/BACKEND-HANDOVER.md](docs/BACKEND-HANDOVER.md) first, then
[docs/API-INTEGRATION.md](docs/API-INTEGRATION.md) for the proposed request/response contracts
and [docs/COMPONENTS.md](docs/COMPONENTS.md) for the design system and reusable components.

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). Uses modern JS (`?.`, `??=`) and CSS (`:is()`, `aspect-ratio`, `clamp()`).

## Notes

- All businesses, reviews and testimonials in `mock-data.js` are fictional. Phone numbers use the reserved 555-01XX range. Photos are from Unsplash.
- The logo is recreated as SVG from the supplied artwork. Replace `assets/images/logo*.svg` if you have official vector files.

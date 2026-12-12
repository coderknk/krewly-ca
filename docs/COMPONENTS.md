# Components & design system

All custom classes use the `kr-` prefix. Bootstrap 5.3 classes are used as-is and themed
through Bootstrap's own CSS variables scoped to `body.kr-page`. No Bootstrap class is
overridden globally, so Krewly styles can live next to other stylesheets in a backend app.

## CSS files

| File | Contents |
|---|---|
| `assets/css/style.css` | Design tokens (`:root`), base typography, utilities, sections, page heroes, home hero, about/CTA blocks |
| `assets/css/components.css` | Every reusable component below |
| `assets/css/responsive.css` | Breakpoint rules (Bootstrap breakpoints: 576 / 768 / 992 / 1200) and reduced-motion |

## Design tokens

Change the look of the whole site from `:root` in `style.css`.

| Group | Tokens |
|---|---|
| Brand | `--kr-primary` (Canadian red, actions) · `--kr-secondary` (logo navy, headings) · `--kr-navy-deep` · gradients |
| Surfaces / text | `--kr-bg`, `--kr-bg-alt`, `--kr-surface`, `--kr-text`, `--kr-text-muted`, `--kr-text-subtle`, `--kr-border`, `--kr-border-strong` |
| Feedback | `--kr-success`, `--kr-danger`, `--kr-info`, `--kr-star` (+ `-soft` variants) |
| Category tints | `--kr-tint-pink/lavender/blue/cream/mint/lilac/peach` → classes `.kr-tint-*` |
| Typography | `--kr-font-sans` (Plus Jakarta Sans), `--kr-font-logo`, `--kr-fs-*`, `--kr-lh-*` |
| Spacing | `--kr-space-1` … `--kr-space-8`, `--kr-section-y` |
| Shape / depth | `--kr-radius-sm/-/lg/xl/pill`, `--kr-shadow-sm/-/lg`, `--kr-focus-ring`, `--kr-transition` |

## JavaScript modules

Plain scripts loaded with `defer` in this order. Each exposes one global.

| File | Global | Responsibility |
|---|---|---|
| `config.js` | `API_CONFIG`, `SITE_CONFIG`, `CANADA_PROVINCES`, `CANADA_CITIES` | All configuration |
| `mock-data.js` | `MOCK_DATA` | Preview data (delete when the API is live) |
| `api.js` | `KrApi` | The only network layer (real `fetch()` or mock) |
| `common.js` | `Kr` | Partials, formatters, component renderers, modal |
| `forms.js` | `KrForms` | Validation, contact form, add-business form, booking forms |
| `home.js` / `listings.js` / `business.js` | – | Page controllers |

Renderers return HTML strings and **escape all data with `Kr.esc()`**. Keep that rule when adding components.

## Component reference

### Header & footer — `partials/header.html`, `partials/footer.html`
`.kr-header` › `.kr-navbar` (Bootstrap navbar, collapses below 992px). Active link is set from
`<body data-kr-page="home|businesses|about|contact|add-business">` matching `[data-kr-nav]`.
Dynamic slots: `[data-kr-slot="nav-categories"]`, `[data-kr-slot="footer-categories"]`.
Config slots: `[data-kr-config="phone|email|location"]`, `[data-kr-social="facebook|…"]`, `[data-kr-year]`.

### Logo — `.kr-logo`
```html
<a class="kr-logo" href="/"><img class="kr-logo__mark" src="assets/images/logo-mark.svg" alt="" width="34" height="41">
  <span class="kr-logo__text">Krewly<span class="kr-logo__tld">.ca</span></span></a>
```
Modifiers: `.kr-logo--light` (on dark backgrounds), `.kr-logo--lg`. Optional `.kr-logo__tagline`.
Standalone files: `logo.svg` (full lockup), `logo-mark.svg` (pin, also the favicon).

### Buttons — `.btn.kr-btn` + variant
`kr-btn-primary` (red) · `kr-btn-secondary` (navy) · `kr-btn-outline` · `kr-btn-light` · `kr-btn-ghost-light`.
Sizes: `kr-btn-sm`, `kr-btn-lg`. Text link with arrow: `.kr-link-arrow`.

### Search form — `.kr-search`
```html
<form class="kr-search" action="businesses.html" method="get" role="search">
  <div class="kr-search__field"><i class="bi bi-search"></i><label class="visually-hidden" for="q">…</label>
    <input class="kr-search__input" id="q" name="q"></div>
  <div class="kr-search__field">…<input class="kr-search__input" name="location"></div>
  <button class="btn kr-btn kr-btn-primary kr-search__submit">Search</button>
</form>
```
Works without JavaScript (plain GET to the listing page). Stacks vertically below 768px.

### Business card — `Kr.ui.businessCard(business, { layout, badge })`
`layout: "grid"` (default, vertical) or `"row"` (horizontal from 768px, used on the listing).
`badge` adds a label such as `"New"`. Shows the verified badge only when `verified === true`, the
Call button only when a valid phone exists, and “From $X” when `price_from` is set.

### Category components
- `Kr.ui.categoryCard(category)` → `.kr-category-card` (image, tinted icon, name, listing count)
- `Kr.ui.quickCategory(category)` → `.kr-quick-cat` (icon tile used in the hero band)

### Rating — `Kr.ui.rating(rating, count, { stars })`, `Kr.ui.stars(rating)`
Green score chip + optional star row + review count, with a screen-reader sentence.

### Breadcrumbs — `Kr.ui.breadcrumbs([{ label, href }, …])`
Bootstrap breadcrumb with `.kr-breadcrumb`. The last item becomes `aria-current="page"`.

### Pagination — `Kr.ui.pagination(meta, page => href)`
Real links (crawlable). `listings.js` intercepts clicks on `[data-kr-goto]` for client-side paging.

### Filters — `.kr-filters` (listing page)
`offcanvas-lg`: a sticky sidebar on desktop and an off-canvas panel on mobile. Rating uses
`.btn-check` + `.kr-rating-option`. Active filters render as removable `.kr-chip` buttons.

### Testimonials — `Kr.ui.testimonialCard(t)` · Blog cards — `Kr.ui.blogCard(post)`

### States
- `Kr.ui.state({ type: "empty" | "error" | "notfound", title, text, actionHtml })`
- `Kr.ui.skeletonCard()` (loading)
- `Kr.ui.alert("success" | "danger" | "warning" | "info", message)`

Containers that are loading get `aria-busy="true"`.

### Modal — `Kr.modal({ title, bodyHtml, size })`
One shared Bootstrap modal (`#krModal`, `.kr-modal`). Escape data before building `bodyHtml`.

### Forms
Field markup (static forms follow the same pattern as generated ones):
```html
<div class="kr-field col-sm-6">
  <label class="form-label" for="x">Email<span class="kr-required" aria-hidden="true">*</span></label>
  <input class="form-control" id="x" name="email" type="email" required aria-describedby="x-error">
  <div class="invalid-feedback" id="x-error"></div>
</div>
```
- Optional label suffix: `<span class="kr-optional">(optional)</span>`
- Extra validators: `data-kr-validate="phone|postal|url"` (Canadian formats)
- Conditional fields: `data-kr-show-if="fieldName=value"` (hidden fields are disabled and skipped)
- Status area: `<div data-kr-form-status></div>`; submit button loading text: `data-kr-loading-text`
- `KrForms.handle(form, submitFn, onSuccess)` wires validation, loading, errors (incl. 422 mapping) and success.

### Booking forms — `KrForms.mountBookingForm(container, business)`
Generated from `KrForms.BOOKING_TYPES[business.booking_type]`. Each entry declares a title, intro,
`request_type`, submit label and a list of fields:

```js
{ name: "guest_count", label: "Number of guests", type: "number", required: true,
  min: 1, max: b => b.capacity, half: true, help: b => `Capacity up to ${b.capacity} guests`,
  showIf: { field: "booking_mode", value: "hourly" },
  options: b => b.services.map(s => s.name) }
```

Types: `text`, `email`, `tel`, `number`, `date`, `select`, `textarea`, `radio`, `checkbox`.
`min: "today"` blocks past dates. A `select` with no options falls back to a text input.
Customer fields (name, phone, email), message and consent are appended automatically.

**Adding a new category type:** add an entry to `BOOKING_TYPES` and return that key as the
business’s `booking_type`. No page or CSS changes are needed.

### Image upload — `.kr-upload`
Drag-and-drop or click. Previews, removal and limits (8 files, 5 MB, JPEG/PNG/WebP). Files are
appended to the request as `images[]`.

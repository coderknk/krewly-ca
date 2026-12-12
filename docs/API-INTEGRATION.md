# API Integration – proposed contracts

> **These are proposed contracts, not existing endpoints.** They describe what the frontend
> expects. If your backend already has different routes or field names, map them in
> `assets/js/api.js` (one function per call) – the pages never call `fetch()` themselves.

## Conventions

| Item | Value |
|---|---|
| Base URL | `API_CONFIG.BASE_URL + API_CONFIG.API_PREFIX` (default prefix `/api/v1`) – see `assets/js/config.js` |
| Format | JSON (`Accept: application/json`), except business submissions (multipart) |
| Encoding | UTF-8. Text such as `Montréal` must round-trip unchanged |
| Dates | `YYYY-MM-DD` for dates, ISO 8601 for timestamps |
| Money | Numbers in **CAD dollars** (e.g. `7.5`, `1200`) – the frontend formats them |
| Phones | E.164, e.g. `+14165550101` |
| Provinces | Two-letter code in `province_code` (`ON`, `BC`, …) and full name in `province` |
| Extra headers | `API_CONFIG.HEADERS` is merged into every request (CSRF token, API key, …) |
| Cookies | `API_CONFIG.CREDENTIALS` is passed to `fetch()` (`same-origin` by default; `include` for cross-origin cookie auth) |

### Success envelope

```json
{ "data": { }, "meta": { }, "message": "optional human-readable text" }
```

`meta` is only required for paginated lists.

### Error envelope

```json
{
  "message": "Please correct the highlighted fields.",
  "errors": { "email": ["This email address is not valid."] }
}
```

| Status | Frontend behaviour |
|---|---|
| `2xx` | Success. `204` is treated as `{}` |
| `404` | Business page shows the “Business not found” state |
| `422` | `errors` keys are matched to form field `name`s and shown under each field; `message` is shown at the top of the form |
| other `4xx`/`5xx` | `message` is shown in the error state / form alert, with a retry button where it makes sense |
| network error / timeout | Generic “couldn't reach the server” message. Timeout: `API_CONFIG.TIMEOUT_MS` |

### Authentication

None of these endpoints need an authenticated user – browsing and submitting enquiries are
public. Protect the POST endpoints with your usual measures: CSRF token (via `API_CONFIG.HEADERS`
or a cookie), rate limiting, CAPTCHA if needed, and server-side validation of every field.
Business Login is not implemented and is shown as “Coming soon”.

---

## Business object

Used by every list and the profile page. Fields marked *list* are needed by business cards;
the rest are only needed by `GET /businesses/:slug`.

```json
{
  "id": "business_003",
  "slug": "premium-event-photography",
  "name": "Premium Event Photography",
  "category": "Photographer",
  "category_slug": "photographer",
  "subcategory": "Event Photography",
  "subcategory_slug": "event-photography",
  "city": "Toronto",
  "province": "Ontario",
  "province_code": "ON",
  "postal_code": "M5V 2T6",
  "address": null,
  "service_area": "Toronto and surrounding areas",
  "short_description": "Professional event photography services.",
  "description": "Professional event photography for weddings, galas …",
  "rating": 4.8,
  "review_count": 120,
  "phone": "+14165550103",
  "email": null,
  "website": "https://example.com",
  "logo": null,
  "cover_image": "https://…/cover.jpg",
  "images": ["https://…/1.jpg", "https://…/2.jpg"],
  "price_from": 250,
  "hourly_rate": 250,
  "services": [
    { "name": "Event coverage", "description": "Minimum 2 hours.", "price": 250, "price_unit": "hour" }
  ],
  "packages": [
    { "name": "Essential", "price": 1200, "includes": ["4 hours coverage", "Online gallery"] }
  ],
  "opening_hours": [
    { "day": "Monday", "open": "09:00", "close": "18:00", "closed": false },
    { "day": "Sunday", "closed": true }
  ],
  "reviews": [
    { "author": "Liam O.", "rating": 5, "date": "2026-11-02", "text": "Great value …" }
  ],
  "booking_type": "hourly",
  "verified": false,
  "created_at": "2025-11-03"
}
```

| Field | Req. | Notes |
|---|---|---|
| `id`, `slug`, `name` | list | `slug` is used in profile URLs |
| `category`, `category_slug` | list | Display name and filter key |
| `subcategory`, `subcategory_slug` | – | Optional |
| `city`, `province`, `province_code`, `postal_code` | list | Postal code may be the FSA only (`M5V`) |
| `address` | – | `null` hides the street. City/province/postal are shown instead |
| `short_description` | list | ~1 sentence for cards; falls back to `description` |
| `rating`, `review_count` | list | `rating: null` shows “No reviews yet” |
| `phone` | list | Shows the **Call** button when it parses as a Canadian number |
| `cover_image`, `logo` | list | Missing cover → placeholder image; missing logo → initials |
| `price_from` | list | Optional “From $X” on cards |
| `verified` | list | **Only `true` shows the badge.** Must come from the backend; never set by the client |
| `booking_type` | profile | Chooses the booking form – see below. Unknown/missing → enquiry form |
| `services[]`, `packages[]` | profile | `price: null` shows “Price on request” |
| `menus[]` | profile | Optional, caterers: `{ name, price, price_unit }`. Falls back to `services` |
| `rental_items[]` | profile | Optional, rentals: `{ name }`. Falls back to `services` |
| `time_slots[]` | profile | Optional, appointments: strings. Default: morning / afternoon / evening |
| `hourly_rate` | profile | Optional, `hourly` type: shown as help text |
| `capacity`, `max_guests` | profile | Optional caps for venue/catering guest counts |
| `opening_hours` | profile | `null` shows “Hours not listed” |
| `reviews[]` | profile | Most recent first. Can be paginated later via a separate endpoint |

### `booking_type` values

| Value | Example category | Form fields (in `details`) | `request_type` |
|---|---|---|---|
| `appointment` | Makeup artist | `service`, `appointment_date`, `time_slot` | `booking` |
| `hourly` | Photographer | `event_date`, `booking_mode` (`hourly`\|`package`), `duration_hours` *or* `package` | `booking` |
| `event` | DJ | `event_date`, `event_duration_hours`, `event_location`, `event_type` | `booking` |
| `catering` | Caterer | `event_date`, `guest_count`, `menu`, `dietary_requirements` | `quote` |
| `quotation` | Decorator | `event_type`, `event_date`, `budget`, `requirements` | `quote` |
| `venue` | Banquet hall | `event_date`, `guest_count`, `event_type`, `flexible_dates` | `availability` |
| `rental` | Rental provider | `rental_item`, `quantity`, `rental_duration_days`, `rental_start_date` | `booking` |
| `contact` | Any business without direct booking | *(none – message is required)* | `enquiry` |

Optional fields the customer leaves blank are sent as `""` (text) or `null` (numbers).

---

## Endpoints

### `GET /categories`

Used by the header menu, footer, listing filters and add-business form.

```json
{
  "data": [
    {
      "id": "cat_photographer",
      "slug": "photographer",
      "name": "Photographers",
      "singular": "Photographer",
      "icon": "bi-camera",
      "tint": "lavender",
      "image": "https://…/photographers.jpg",
      "popular": true,
      "business_count": 3,
      "subcategories": [{ "slug": "wedding-photography", "name": "Wedding Photography" }]
    }
  ]
}
```

`icon` is a [Bootstrap Icons](https://icons.getbootstrap.com/) class. `tint` is one of
`pink | lavender | blue | cream | mint | lilac | peach`. `popular: false` hides the category from the
footer’s “Popular Categories”.

### `GET /homepage`

```json
{
  "data": {
    "hero_slides": [
      { "type": "collage", "title": "Event services across Canada",
        "images": [{ "src": "https://…", "alt": "Photographer holding a camera", "href": "/businesses?category=photographer" }] },
      { "type": "promo", "title": "Planning a wedding?", "text": "Compare photographers …",
        "image": "https://…", "cta": { "label": "Explore wedding services", "href": "/businesses?q=wedding" } }
    ],
    "categories": [ /* category objects, 6 recommended */ ],
    "popular_businesses": [ /* 4 business objects */ ],
    "recent_businesses": [ /* 4 business objects, newest first */ ],
    "testimonials": [ { "id": "t1", "name": "Priya S.", "city": "Brampton, ON", "rating": 5, "avatar": null, "text": "…" } ],
    "blogs": [ { "id": "post_001", "slug": "…", "title": "…", "excerpt": "…", "image": "https://…",
                 "published_at": "2026-11-20", "url": "/blog/…", "body": "optional full text" } ]
  }
}
```

Blog `url` links to your blog page. If `url` is `null`, “Read more” opens `body` in a modal.
Any empty array shows a friendly empty state for that section.

### `GET /businesses`

| Query param | Example | Meaning |
|---|---|---|
| `q` | `wedding photographer` | Free text: name, category, services, description |
| `location` | `Toronto` / `M5V 2T6` / `ON` | City, province or postal code (FSA match recommended) |
| `category` | `photographer` | `category_slug` |
| `subcategory` | `wedding-photography` | `subcategory_slug` |
| `province` | `ON` | Province code |
| `city` | `Toronto` | Exact city |
| `rating` | `4` | Minimum rating |
| `sort` | `rating` | `rating` \| `reviews` \| `newest` \| `name`. Empty = relevance |
| `page` | `2` | 1-based |
| `per_page` | `9` | Default `SITE_CONFIG.PAGE_SIZE` |
| `exclude` | `premium-event-photography` | Slug to leave out (similar businesses) |

```json
{
  "data": [ /* business objects (list fields are enough) */ ],
  "meta": { "total": 16, "page": 1, "per_page": 9, "total_pages": 2 }
}
```

### `GET /businesses/:slug`

`200` → `{ "data": { /* full business object */ } }` · `404` → `{ "message": "Business not found." }`

### `POST /contact`

Content-Type `application/json`.

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+14165550123",
  "subject": "advertising",
  "message": "Hello …"
}
```

`phone` is `""` when left blank. `subject` is one of `general | listing | advertising | partnership | support | feedback`.

Response: `201` → `{ "data": { "id": "msg_123", "status": "received" } }`

### `POST /business-submissions`

Content-Type `multipart/form-data` (sent by the browser with `FormData`).

| Field | Notes |
|---|---|
| `business_name` | required |
| `category` | category slug, or `other` |
| `category_other` | required when `category=other` |
| `subcategory` | optional subcategory slug |
| `description` | required, 50–2000 chars |
| `services[]` | repeated, one per service (split from the textarea on commas/new lines) |
| `contact_name`, `email`, `phone` | required; phone in E.164 |
| `province` | province code |
| `city` | required |
| `address` | optional |
| `postal_code` | normalised `A1A 1A1` |
| `website` | optional; `https://` is added if missing |
| `terms_accepted` | `true` |
| `images[]` | 0–8 files, JPEG/PNG/WebP, ≤ 5 MB each (re-validate on the server) |

The client **never** sends `verified`. New submissions must be stored as unverified and pending
review regardless of what the request contains.

Response: `201` → `{ "data": { "id": "sub_123", "status": "pending_review" } }`

### `POST /bookings`

Content-Type `application/json`. One endpoint for bookings, quotes, availability checks and enquiries.

```json
{
  "business_id": "business_003",
  "business_slug": "premium-event-photography",
  "booking_type": "hourly",
  "request_type": "booking",
  "details": { "event_date": "2027-01-15", "booking_mode": "package", "package": "Signature" },
  "customer": { "full_name": "Jane Doe", "email": "jane@example.com", "phone": "+14165550123" },
  "message": "",
  "consent": true
}
```

Response: `201` → `{ "data": { "id": "req_123", "status": "pending", "request_type": "booking" } }`

This is a **request**, not a confirmed booking. No payment is taken by the frontend.

---

## Testing the integration

1. Set `USE_MOCK_DATA: false` and `BASE_URL` in `assets/js/config.js`.
2. Open the browser console – in mock mode every POST is logged as `[Krewly mock] POST …`
   with the exact payload, which is a handy reference when building the endpoints.
3. With mock data on, add `?kr_mock=error` to any URL to see error states, or
   `?kr_mock=invalid` to see 422 field errors on any form.
4. Open `/tests/` for the automated self-check.

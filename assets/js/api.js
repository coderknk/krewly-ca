/* ==========================================================================
   Krewly.ca – API adapter
   Pages call only these functions; nothing else in the frontend talks to the
   network. With API_CONFIG.USE_MOCK_DATA = true the same functions resolve
   with MOCK_DATA in the exact response shapes documented in
   docs/API-INTEGRATION.md, so switching to the real API needs no page changes.

   QA helpers (mock mode only): add ?kr_mock=error to any URL to simulate a
   server error, or ?kr_mock=invalid to make form submissions return 422.
   ========================================================================== */

const KrApi = (() => {
  "use strict";

  const ENDPOINTS = {
    categories: "/categories",
    homepage: "/homepage",
    businesses: "/businesses",
    business: slug => `/businesses/${encodeURIComponent(slug)}`,
    contact: "/contact",
    businessSubmissions: "/business-submissions",
    bookings: "/bookings"
  };

  class ApiError extends Error {
    constructor(message, status = 0, errors = null) {
      super(message);
      this.name = "ApiError";
      this.status = status;   // HTTP status (0 = network/timeout)
      this.errors = errors;   // { field_name: ["message", …] } for 422 responses
    }
  }

  /* ---------- Real HTTP transport ---------- */
  async function request(path, { method = "GET", params, body } = {}) {
    const url = new URL(API_CONFIG.BASE_URL.replace(/\/+$/, "") + API_CONFIG.API_PREFIX + path, window.location.href);
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
    });

    const isForm = body instanceof FormData;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT_MS);
    let res;
    try {
      res = await fetch(url, {
        method,
        signal: controller.signal,
        credentials: API_CONFIG.CREDENTIALS,
        headers: {
          Accept: "application/json",
          ...(body && !isForm ? { "Content-Type": "application/json" } : {}), // FormData sets its own multipart boundary
          ...API_CONFIG.HEADERS
        },
        body: body ? (isForm ? body : JSON.stringify(body)) : undefined
      });
    } catch (err) {
      throw new ApiError(err.name === "AbortError"
        ? "The request timed out. Please try again."
        : "We couldn't reach the server. Check your connection and try again.");
    } finally {
      clearTimeout(timer);
    }

    const payload = res.status === 204 ? {} : await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(payload?.message || `Request failed (${res.status}).`, res.status, payload?.errors || null);
    if (!payload) throw new ApiError("Unexpected response from the server.", res.status);
    return payload;
  }

  /* ---------- Mock backend (mirrors the proposed API) ---------- */
  const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const mockId = prefix => `${prefix}_${Date.now().toString(36)}`;

  function categoriesWithCounts() {
    return MOCK_DATA.categories.map(c => ({
      ...c,
      business_count: MOCK_DATA.businesses.filter(b => b.category_slug === c.slug).length
    }));
  }

  function queryBusinesses(p = {}) {
    // shortcut: naive substring search with a plural strip; real relevance ranking is the backend's job.
    const words = norm(p.q).split(/\s+/).filter(Boolean).map(w => w.replace(/s$/, ""));
    const loc = norm(String(p.location || "").split(",")[0]).replace(/\s+/g, "");
    const city = norm(p.city);
    const province = norm(p.province);
    const minRating = Number(p.rating) || 0;

    const list = MOCK_DATA.businesses.filter(b => {
      const haystack = norm([b.name, b.category, b.subcategory, b.short_description, b.description, ...(b.services || []).map(s => s.name)].join(" "));
      const postal = norm(b.postal_code).replace(/\s+/g, "");
      return (!words.length || words.every(w => haystack.includes(w)))
        && (!loc || norm(b.city).replace(/\s+/g, "").includes(loc) || norm(b.province).replace(/\s+/g, "").includes(loc)
          || norm(b.province_code) === loc || (loc.length >= 3 && postal.startsWith(loc.slice(0, 3))))
        && (!p.category || b.category_slug === p.category)
        && (!p.subcategory || b.subcategory_slug === p.subcategory)
        && (!province || norm(b.province_code) === province || norm(b.province) === province)
        && (!city || norm(b.city) === city)
        && (b.rating ?? 0) >= minRating
        && (!p.exclude || b.slug !== p.exclude);
    });

    const sorters = {
      rating: (a, b) => (b.rating - a.rating) || (b.review_count - a.review_count),
      reviews: (a, b) => b.review_count - a.review_count,
      newest: (a, b) => b.created_at.localeCompare(a.created_at),
      name: (a, b) => a.name.localeCompare(b.name)
    };
    if (sorters[p.sort]) list.sort(sorters[p.sort]); // "relevance" (default) keeps the API order

    const perPage = Math.min(Number(p.per_page) || SITE_CONFIG.PAGE_SIZE, 50);
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const page = Math.min(Math.max(1, parseInt(p.page, 10) || 1), totalPages);
    return { data: list.slice((page - 1) * perPage, page * perPage), meta: { total, page, per_page: perPage, total_pages: totalPages } };
  }

  const logSubmission = (endpoint, payload) =>
    console.info(`[Krewly mock] POST ${API_CONFIG.API_PREFIX}${endpoint}`, payload instanceof FormData ? [...payload.entries()] : payload);

  const mock = {
    getCategories: () => ({ data: categoriesWithCounts() }),
    getHomepageData: () => ({
      data: {
        hero_slides: MOCK_DATA.hero_slides,
        categories: categoriesWithCounts().filter(c => c.popular),
        popular_businesses: queryBusinesses({ sort: "rating", per_page: 4 }).data,
        recent_businesses: queryBusinesses({ sort: "newest", per_page: 4 }).data,
        testimonials: MOCK_DATA.testimonials,
        blogs: MOCK_DATA.blogs
      }
    }),
    getBusinesses: params => queryBusinesses(params),
    getBusinessBySlug: slug => {
      const business = MOCK_DATA.businesses.find(b => b.slug === slug);
      if (!business) throw new ApiError("Business not found.", 404);
      return { data: business };
    },
    submitContactForm: data => {
      logSubmission(ENDPOINTS.contact, data);
      return { data: { id: mockId("msg"), status: "received" }, message: "Thanks – your message has been received." };
    },
    submitBusiness: formData => {
      logSubmission(ENDPOINTS.businessSubmissions, formData);
      return { data: { id: mockId("sub"), status: "pending_review" }, message: "Your business has been submitted for review." };
    },
    submitBooking: data => {
      logSubmission(ENDPOINTS.bookings, data);
      return { data: { id: mockId("req"), status: "pending", request_type: data.request_type }, message: "Your request has been sent." };
    }
  };

  // Wraps a real API call so mock mode can stand in for it with identical signatures.
  const call = (name, real) => async (...args) => {
    if (!API_CONFIG.USE_MOCK_DATA) return real(...args);
    await new Promise(resolve => setTimeout(resolve, API_CONFIG.MOCK_DELAY_MS));
    const qa = new URLSearchParams(window.location.search).get("kr_mock");
    if (qa === "error") throw new ApiError("Simulated server error (kr_mock=error).", 500);
    if (qa === "invalid" && name.startsWith("submit")) {
      throw new ApiError("Please correct the highlighted fields.", 422, { email: ["The server rejected this email address (simulated)."] });
    }
    return mock[name](...args);
  };

  let categoriesPromise = null;

  return {
    ApiError,
    ENDPOINTS,
    request,
    /** GET /categories – cached for the page lifetime (header, footer and filters share it). */
    getCategories: () => (categoriesPromise ??= call("getCategories", () => request(ENDPOINTS.categories))()
      .catch(err => { categoriesPromise = null; throw err; })),
    /** GET /homepage */
    getHomepageData: call("getHomepageData", () => request(ENDPOINTS.homepage)),
    /** GET /businesses?q=&location=&category=&subcategory=&province=&city=&rating=&sort=&page=&per_page=&exclude= */
    getBusinesses: call("getBusinesses", params => request(ENDPOINTS.businesses, { params })),
    /** GET /businesses/:slug */
    getBusinessBySlug: call("getBusinessBySlug", slug => request(ENDPOINTS.business(slug))),
    /** POST /contact (JSON) */
    submitContactForm: call("submitContactForm", data => request(ENDPOINTS.contact, { method: "POST", body: data })),
    /** POST /business-submissions (multipart/form-data, includes images[]) */
    submitBusiness: call("submitBusiness", formData => request(ENDPOINTS.businessSubmissions, { method: "POST", body: formData })),
    /** POST /bookings (JSON) */
    submitBooking: call("submitBooking", data => request(ENDPOINTS.bookings, { method: "POST", body: data }))
  };
})();

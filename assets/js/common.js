/* ==========================================================================
   Krewly.ca – shared UI
   - Loads the header/footer partials (standalone preview only; in production
     the backend renders them server-side – see docs/BACKEND-HANDOVER.md)
   - Formatting helpers (CAD currency, Canadian phone numbers, dates)
   - Reusable component renderers that return HTML strings. Every value from
     the API goes through esc() before it reaches innerHTML.
   ========================================================================== */

const Kr = (() => {
  "use strict";
  const C = SITE_CONFIG;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  const params = () => Object.fromEntries(new URLSearchParams(window.location.search));

  /* ---------- Formatting ---------- */
  const digits = raw => String(raw ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const fmt = {
    currency: (amount, opts = {}) => new Intl.NumberFormat(C.LOCALE, {
      style: "currency", currency: C.CURRENCY, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2, ...opts
    }).format(amount),
    phone: raw => { const d = digits(raw); return d.length === 10 ? `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : String(raw ?? ""); },
    tel: raw => { const d = digits(raw); return d.length === 10 ? `tel:+1${d}` : ""; },
    // Date-only ISO strings are parsed as local dates to avoid a UTC off-by-one in Canadian time zones.
    date: iso => new Intl.DateTimeFormat(C.LOCALE, { year: "numeric", month: "short", day: "numeric" })
      .format(new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso)),
    time: hhmm => new Intl.DateTimeFormat(C.LOCALE, { hour: "numeric", minute: "2-digit" }).format(new Date(`2000-01-01T${hhmm}:00`)),
    location: b => [b.city, b.province_code || b.province].filter(Boolean).join(", "),
    initials: name => String(name ?? "").split(/\s+/).filter(w => /^[\p{L}\d]/u.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase(),
    plural: (n, one, many = `${one}s`) => `${n.toLocaleString(C.LOCALE)} ${n === 1 ? one : many}`,
    priceUnit: unit => (unit ? ` <small>/ ${esc(unit)}</small>` : "")
  };

  /* ---------- URLs (change here when the backend uses pretty URLs) ---------- */
  const url = {
    listing: (query = {}) => {
      const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString();
      return C.PAGES.listing + (qs ? `?${qs}` : "");
    },
    details: slug => `${C.PAGES.details}?slug=${encodeURIComponent(slug)}`
  };

  const TINTS = ["pink", "lavender", "blue", "cream", "mint", "lilac", "peach"];
  const tintFor = name => TINTS[[...String(name)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];
  const PLACEHOLDER_IMG = "assets/images/placeholder.svg";

  /* ---------- Components ---------- */
  const ui = {
    stars(rating) {
      let html = "";
      for (let i = 1; i <= 5; i++) html += `<i class="bi bi-star${rating >= i ? "-fill" : rating >= i - 0.5 ? "-half" : ""}"></i>`;
      return `<span class="kr-stars" aria-hidden="true">${html}</span>`;
    },

    rating(rating, count, { stars = false } = {}) {
      if (rating === null || rating === undefined) return `<span class="kr-rating">No reviews yet</span>`;
      const r = Number(rating).toFixed(1);
      const label = `Rated ${r} out of 5${count != null ? ` from ${fmt.plural(count, "review")}` : ""}`;
      return `<span class="kr-rating"><span class="visually-hidden">${label}</span>`
        + `<span class="kr-rating__score" aria-hidden="true">${r} <i class="bi bi-star-fill"></i></span>`
        + (stars ? ui.stars(rating) : "")
        + (count != null ? `<span class="kr-rating__count" aria-hidden="true">${fmt.plural(count, "review")}</span>` : "")
        + `</span>`;
    },

    // Shown only when the backend explicitly says the business is verified.
    verifiedBadge: b => (b.verified === true
      ? `<span class="kr-badge kr-badge--verified"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> Verified</span>`
      : ""),

    avatar(name, src, extraClass = "") {
      return src
        ? `<img class="kr-avatar ${extraClass}" src="${esc(src)}" alt="" loading="lazy">`
        : `<span class="kr-avatar kr-avatar--initials kr-tint-${tintFor(name)} ${extraClass}" aria-hidden="true">${esc(fmt.initials(name))}</span>`;
    },

    businessCard(b, { layout = "grid", badge = "" } = {}) {
      const href = esc(url.details(b.slug));
      const tel = fmt.tel(b.phone);
      return `<article class="kr-business-card kr-business-card--${layout}">
        <a class="kr-business-card__media" href="${href}" tabindex="-1" aria-hidden="true">
          <img src="${esc(b.cover_image || PLACEHOLDER_IMG)}" alt="" loading="lazy" width="640" height="400">
          ${badge ? `<span class="kr-badge kr-badge--new kr-business-card__flag">${esc(badge)}</span>` : ""}
        </a>
        <div class="kr-business-card__body">
          <div class="kr-business-card__head">
            ${ui.avatar(b.name, b.logo, "kr-business-card__logo")}
            <div class="kr-business-card__heading">
              <h3 class="kr-business-card__title"><a href="${href}">${esc(b.name)}</a></h3>
              <p class="kr-business-card__meta">${esc(b.category)} · <i class="bi bi-geo-alt" aria-hidden="true"></i> ${esc(fmt.location(b))}</p>
            </div>
          </div>
          <div class="kr-business-card__rating">${ui.rating(b.rating, b.review_count)}${ui.verifiedBadge(b)}</div>
          <p class="kr-business-card__desc">${esc(b.short_description || b.description)}</p>
          <div class="kr-business-card__actions">
            ${b.price_from != null ? `<span class="kr-business-card__price">From <strong>${fmt.currency(b.price_from)}</strong></span>` : ""}
            ${tel ? `<a class="btn kr-btn kr-btn-outline kr-btn-sm" href="${tel}" aria-label="Call ${esc(b.name)}"><i class="bi bi-telephone" aria-hidden="true"></i> Call</a>` : ""}
            <a class="btn kr-btn kr-btn-primary kr-btn-sm" href="${href}" aria-label="View profile: ${esc(b.name)}">View Profile</a>
          </div>
        </div>
      </article>`;
    },

    categoryCard(c) {
      return `<a class="kr-category-card" href="${esc(url.listing({ category: c.slug }))}">
        <div class="kr-category-card__media"><img src="${esc(c.image || PLACEHOLDER_IMG)}" alt="" loading="lazy" width="400" height="400"></div>
        <div class="kr-category-card__body">
          <span class="kr-category-card__icon kr-tint-${esc(c.tint)}" aria-hidden="true"><i class="bi ${esc(c.icon)}"></i></span>
          <h3 class="kr-category-card__title">${esc(c.name)}</h3>
          ${c.business_count != null ? `<span class="kr-category-card__meta">${fmt.plural(c.business_count, "listing")}</span>` : ""}
        </div>
      </a>`;
    },

    quickCategory(c) {
      return `<li><a class="kr-quick-cat" href="${esc(url.listing({ category: c.slug }))}">
        <span class="kr-quick-cat__icon kr-tint-${esc(c.tint)}" aria-hidden="true"><i class="bi ${esc(c.icon)}"></i></span>
        <span>${esc(c.name)}</span></a></li>`;
    },

    testimonialCard(t) {
      return `<figure class="kr-testimonial">
        <div>${ui.stars(t.rating)}<span class="visually-hidden">Rated ${esc(t.rating)} out of 5</span></div>
        <blockquote class="kr-testimonial__quote"><p>${esc(t.text)}</p></blockquote>
        <figcaption class="kr-testimonial__author">${ui.avatar(t.name, t.avatar)}
          <span><span class="kr-testimonial__name">${esc(t.name)}</span><span class="kr-testimonial__place">${esc(t.city)}</span></span>
        </figcaption>
      </figure>`;
    },

    // Blog posts link to `url` when the backend provides one; otherwise "Read more" opens the post in a modal.
    blogCard(p) {
      const more = p.url
        ? `<a class="kr-link-arrow stretched-link" href="${esc(p.url)}">Read more<span class="visually-hidden">: ${esc(p.title)}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></a>`
        : `<button type="button" class="kr-link-arrow stretched-link" data-kr-blog="${esc(p.id)}">Read more<span class="visually-hidden">: ${esc(p.title)}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></button>`;
      return `<article class="kr-blog-card">
        <div class="kr-blog-card__media"><img src="${esc(p.image || PLACEHOLDER_IMG)}" alt="" loading="lazy" width="800" height="450"></div>
        <div class="kr-blog-card__body">
          <time class="kr-blog-card__date" datetime="${esc(p.published_at)}">${esc(fmt.date(p.published_at))}</time>
          <h3 class="kr-blog-card__title">${esc(p.title)}</h3>
          <p class="kr-blog-card__excerpt">${esc(p.excerpt)}</p>
          ${more}
        </div>
      </article>`;
    },

    breadcrumbs(items) {
      const li = (item, last) => (last
        ? `<li class="breadcrumb-item active" aria-current="page">${esc(item.label)}</li>`
        : `<li class="breadcrumb-item"><a href="${esc(item.href)}">${esc(item.label)}</a></li>`);
      return `<nav aria-label="Breadcrumb"><ol class="breadcrumb kr-breadcrumb">${items.map((it, i) => li(it, i === items.length - 1)).join("")}</ol></nav>`;
    },

    pagination({ page, total_pages: totalPages }, hrefFor) {
      if (totalPages <= 1) return "";
      const item = (p, label, { disabled = false, active = false, aria = "" } = {}) => `<li class="page-item${disabled ? " disabled" : ""}${active ? " active" : ""}">${
        disabled || active
          ? `<span class="page-link"${active ? ' aria-current="page"' : ""}${aria ? ` aria-label="${aria}"` : ""}>${label}</span>`
          : `<a class="page-link" href="${esc(hrefFor(p))}" data-kr-goto="${p}"${aria ? ` aria-label="${aria}"` : ""}>${label}</a>`}</li>`;
      const pages = [...new Set([1, page - 1, page, page + 1, totalPages])].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b);
      let html = item(page - 1, '<i class="bi bi-chevron-left" aria-hidden="true"></i>', { disabled: page === 1, aria: "Previous page" });
      let prev = 0;
      for (const p of pages) {
        if (p - prev > 1) html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
        html += item(p, p, { active: p === page, aria: `Page ${p}` });
        prev = p;
      }
      html += item(page + 1, '<i class="bi bi-chevron-right" aria-hidden="true"></i>', { disabled: page === totalPages, aria: "Next page" });
      return `<nav aria-label="Search results pages"><ul class="pagination kr-pagination">${html}</ul></nav>`;
    },

    // type: "empty" | "error" | "notfound"; actionHtml is trusted markup built by the caller.
    state({ type = "empty", title, text = "", actionHtml = "" }) {
      const icon = { empty: "bi-search", error: "bi-exclamation-triangle", notfound: "bi-signpost-split" }[type];
      return `<div class="kr-state kr-state--${type}" role="${type === "error" ? "alert" : "status"}">
        <span class="kr-state__icon" aria-hidden="true"><i class="bi ${icon}"></i></span>
        <h2 class="kr-state__title">${esc(title)}</h2>
        ${text ? `<p class="kr-state__text">${esc(text)}</p>` : ""}${actionHtml}
      </div>`;
    },

    skeletonCard() {
      return `<div class="kr-skeleton-card" aria-hidden="true"><div class="kr-skeleton kr-skeleton--media"></div>
        <div class="kr-skeleton-card__body"><div class="kr-skeleton kr-skeleton--line w-75"></div>
        <div class="kr-skeleton kr-skeleton--line w-50"></div><div class="kr-skeleton kr-skeleton--line"></div></div></div>`;
    },

    // type: Bootstrap alert colour – "success" | "danger" | "warning" | "info"
    alert(type, message) {
      const icon = { success: "bi-check-circle-fill", danger: "bi-exclamation-circle-fill", warning: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" }[type];
      return `<div class="alert alert-${type} kr-alert" role="${type === "danger" ? "alert" : "status"}"><i class="bi ${icon}" aria-hidden="true"></i><div>${esc(message)}</div></div>`;
    }
  };

  /* ---------- Modal (single reusable Bootstrap modal) ---------- */
  function modal({ title, bodyHtml, size = "" }) {
    let el = document.getElementById("krModal");
    if (!el) {
      document.body.insertAdjacentHTML("beforeend", `<div class="modal fade kr-modal" id="krModal" tabindex="-1" aria-labelledby="krModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content">
          <div class="modal-header"><h2 class="modal-title h5" id="krModalTitle"></h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
          <div class="modal-body"></div></div></div></div>`);
      el = document.getElementById("krModal");
    }
    el.querySelector(".modal-dialog").className = `modal-dialog modal-dialog-centered modal-dialog-scrollable ${size}`;
    el.querySelector(".modal-title").textContent = title;
    el.querySelector(".modal-body").innerHTML = bodyHtml; // callers escape API data before passing it in
    bootstrap.Modal.getOrCreateInstance(el).show();
  }

  /* ---------- Page chrome ---------- */
  const provinceOptions = (selected = "") => CANADA_PROVINCES
    .map(p => `<option value="${p.code}"${p.code === selected ? " selected" : ""}>${esc(p.name)}</option>`).join("");

  function fillConfig(root) {
    const values = { phone: C.PHONE, email: C.EMAIL, location: C.LOCATION };
    root.querySelectorAll("[data-kr-config]").forEach(el => {
      const key = el.dataset.krConfig;
      const value = values[key];
      const target = el.querySelector("[data-kr-config-text]") || el;
      if (!value) {
        target.textContent = C.PLACEHOLDERS[key];
        el.removeAttribute("href");
        el.classList.add("kr-placeholder");
        el.title = `Set SITE_CONFIG.${key.toUpperCase()} in assets/js/config.js`;
        return;
      }
      target.textContent = key === "phone" ? fmt.phone(value) : value;
      if (key === "phone") el.href = fmt.tel(value);
      if (key === "email") el.href = `mailto:${value}`;
    });
    root.querySelectorAll("[data-kr-social]").forEach(el => {
      const href = C.SOCIAL[el.dataset.krSocial];
      if (href) { el.href = href; return; }
      el.removeAttribute("href");
      el.classList.add("kr-placeholder");
      el.title = `Set SITE_CONFIG.SOCIAL.${el.dataset.krSocial} in assets/js/config.js`;
    });
    root.querySelectorAll("[data-kr-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  async function fillCategoryMenus() {
    const navSlot = document.querySelector('[data-kr-slot="nav-categories"]');
    const footerSlot = document.querySelector('[data-kr-slot="footer-categories"]');
    if (!navSlot && !footerSlot) return;
    try {
      const { data } = await KrApi.getCategories();
      if (navSlot) {
        navSlot.innerHTML = data.map(c => `<li><a class="dropdown-item" href="${esc(url.listing({ category: c.slug }))}">
          <i class="bi ${esc(c.icon)} kr-tint-${esc(c.tint)}" aria-hidden="true"></i>${esc(c.name)}</a></li>`).join("")
          + `<li><hr class="dropdown-divider"></li><li><a class="dropdown-item" href="${esc(C.PAGES.listing)}"><i class="bi bi-grid kr-bg-alt" aria-hidden="true"></i>All businesses</a></li>`;
      }
      if (footerSlot) {
        footerSlot.innerHTML = data.filter(c => c.popular !== false).slice(0, 6)
          .map(c => `<li><a href="${esc(url.listing({ category: c.slug }))}">${esc(c.name)}</a></li>`).join("");
      }
    } catch {
      const fallback = `<li><a class="dropdown-item" href="${esc(C.PAGES.listing)}">Browse all businesses</a></li>`;
      if (navSlot) navSlot.innerHTML = fallback;
      if (footerSlot) footerSlot.innerHTML = fallback.replace(' class="dropdown-item"', "");
    }
  }

  function markActiveNav() {
    const page = document.body.dataset.krPage;
    document.querySelectorAll(`[data-kr-nav="${page}"]`).forEach(link => {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    });
  }

  async function loadPartials() {
    await Promise.all([...document.querySelectorAll("[data-kr-include]")].map(async slot => {
      const name = slot.dataset.krInclude;
      try {
        const res = await fetch(`${C.PARTIALS_PATH}${name}.html`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        slot.outerHTML = await res.text();
      } catch (err) {
        console.error(`[Krewly] Could not load partial "${name}". Serve the site over HTTP (see README.md).`, err);
      }
    }));
    fillConfig(document);
    markActiveNav();
    fillCategoryMenus();
  }

  const ready = loadPartials();

  return { esc, params, fmt, url, ui, modal, provinceOptions, fillConfig, ready };
})();

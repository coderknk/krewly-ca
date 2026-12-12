/* ==========================================================================
   Krewly.ca – business profile (business-details.html?slug=…)
   One universal template for every category. The booking/enquiry form is
   chosen by business.booking_type (see BOOKING_TYPES in forms.js).
   ========================================================================== */

(() => {
  "use strict";
  const { esc, fmt, ui, url } = Kr;
  const root = document.getElementById("krBusiness");
  const P = SITE_CONFIG.PAGES;

  const price = (amount, unit) => (amount != null
    ? `<span class="kr-price">${fmt.currency(amount)}${fmt.priceUnit(unit)}</span>`
    : `<span class="kr-price kr-price--request">Price on request</span>`);

  function galleryHtml(b) {
    const images = b.images?.length ? b.images : [b.cover_image || "assets/images/placeholder.svg"];
    const controls = images.length > 1 ? `
      <button class="carousel-control-prev" type="button" data-bs-target="#krGallery" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Previous photo</span></button>
      <button class="carousel-control-next" type="button" data-bs-target="#krGallery" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Next photo</span></button>` : "";
    const thumbs = images.length > 1 ? `<div class="kr-gallery__thumbs">${images.map((src, i) =>
      `<button type="button" class="kr-gallery__thumb${i ? "" : " active"}" data-bs-target="#krGallery" data-bs-slide-to="${i}" aria-label="Show photo ${i + 1}"${i ? "" : ' aria-current="true"'}><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>` : "";
    return `<div id="krGallery" class="carousel slide kr-gallery" aria-label="Photos of ${esc(b.name)}">
        <div class="carousel-inner">${images.map((src, i) => `<div class="carousel-item${i ? "" : " active"}">
          <img class="kr-gallery__img" src="${esc(src)}" alt="${esc(b.name)} – photo ${i + 1} of ${images.length}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>`).join("")}</div>${controls}
      </div>${thumbs}`;
  }

  function servicesHtml(b) {
    const services = b.services || [];
    const packages = b.packages || [];
    if (!services.length && !packages.length) {
      return `<p class="kr-text-muted mb-0">Services and pricing haven't been listed yet. Send an enquiry to ask ${esc(b.name)} directly.</p>`;
    }
    return `${services.length ? `<ul class="kr-service-list">${services.map(s => `<li class="kr-service">
        <div><p class="kr-service__name">${esc(s.name)}</p>${s.description ? `<p class="kr-service__desc">${esc(s.description)}</p>` : ""}</div>
        ${price(s.price, s.price_unit)}</li>`).join("")}</ul>` : ""}
      ${packages.length ? `<h3 class="h5 mt-4 mb-3">Packages</h3><div class="row g-3">${packages.map(p => `<div class="col-md-6 col-xl-4"><div class="kr-package">
        <h4 class="kr-package__name">${esc(p.name)}</h4><div class="kr-package__price">${p.price != null ? fmt.currency(p.price) : "On request"}</div>
        <ul class="kr-package__list">${(p.includes || []).map(i => `<li><i class="bi bi-check2" aria-hidden="true"></i>${esc(i)}</li>`).join("")}</ul></div></div>`).join("")}</div>` : ""}
      <p class="kr-profile-section__note">Prices are in Canadian dollars (CAD), set by the business and may change. Taxes may apply.</p>`;
  }

  function reviewsHtml(b) {
    const reviews = b.reviews || [];
    const summary = b.review_count ? `<div class="kr-review-summary"><span class="kr-review-summary__score">${Number(b.rating).toFixed(1)}</span>
      <div>${ui.stars(b.rating)}<div class="small kr-text-muted">Based on ${fmt.plural(b.review_count, "review")}</div></div></div>` : "";
    if (!reviews.length) return `${summary}<p class="kr-text-muted mb-0">No reviews yet.</p>`;
    return `${summary}<ul class="kr-reviews">${reviews.map(r => `<li class="kr-review">
        <div class="kr-review__head">${ui.avatar(r.author)}
          <div><span class="kr-review__author">${esc(r.author)}</span><time class="kr-review__date" datetime="${esc(r.date)}">${esc(fmt.date(r.date))}</time></div>
          ${ui.stars(r.rating)}<span class="visually-hidden">Rated ${esc(r.rating)} out of 5</span>
        </div><p class="kr-review__text">${esc(r.text)}</p></li>`).join("")}</ul>`;
  }

  function hoursHtml(b) {
    if (!b.opening_hours?.length) return `<p class="kr-text-muted small mb-0">Hours not listed – contact the business for availability.</p>`;
    const today = new Date().toLocaleDateString("en-CA", { weekday: "long" });
    return `<table class="kr-hours"><caption class="visually-hidden">Opening hours</caption><tbody>${b.opening_hours.map(h => `<tr${h.day === today ? ' class="is-today"' : ""}>
      <th scope="row">${esc(h.day)}${h.day === today ? ' <span class="visually-hidden">(today)</span>' : ""}</th>
      <td>${h.closed ? "Closed" : `${fmt.time(h.open)} – ${fmt.time(h.close)}`}</td></tr>`).join("")}</tbody></table>`;
  }

  function contactHtml(b) {
    const tel = fmt.tel(b.phone);
    const address = b.address || [b.city, b.province, b.postal_code].filter(Boolean).join(", ");
    const mapQuery = encodeURIComponent([b.name, b.address, b.city, b.province_code, "Canada"].filter(Boolean).join(", "));
    const row = (icon, label, value) => `<li><i class="bi ${icon}" aria-hidden="true"></i><div><span class="kr-info-list__label">${label}</span>${value}</div></li>`;
    return `<ul class="kr-info-list">
      ${row("bi-geo-alt", "Address", `${esc(address)}<br><a class="small" href="https://www.google.com/maps/search/?api=1&query=${mapQuery}" target="_blank" rel="noopener">Get directions <span class="visually-hidden">(opens in a new tab)</span></a>`)}
      ${b.service_area ? row("bi-signpost-2", "Service area", esc(b.service_area)) : ""}
      ${tel ? row("bi-telephone", "Phone", `<a href="${tel}">${esc(fmt.phone(b.phone))}</a>`) : ""}
      ${b.email ? row("bi-envelope", "Email", `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`) : ""}
      ${b.website ? row("bi-globe2", "Website", `<a href="${esc(b.website)}" target="_blank" rel="noopener nofollow ugc">${esc(b.website.replace(/^https?:\/\//, ""))} <span class="visually-hidden">(opens in a new tab)</span></a>`) : ""}
    </ul>`;
  }

  function render(b) {
    const tel = fmt.tel(b.phone);
    const listingCat = url.listing({ category: b.category_slug });
    root.innerHTML = `<div class="container kr-profile">
      <div class="pt-3">${ui.breadcrumbs([
        { label: "Home", href: P.home },
        { label: "Businesses", href: P.listing },
        { label: b.category, href: listingCat },
        { label: b.name }
      ])}</div>

      <header class="kr-profile-head">
        <div class="kr-profile-head__main">
          ${ui.avatar(b.name, b.logo, "kr-profile-head__logo")}
          <div>
            <div class="kr-profile-head__tags">
              <a class="kr-chip" href="${esc(listingCat)}">${esc(b.category)}</a>
              ${b.subcategory ? `<a class="kr-chip" href="${esc(url.listing({ category: b.category_slug, subcategory: b.subcategory_slug }))}">${esc(b.subcategory)}</a>` : ""}
              ${ui.verifiedBadge(b)}
            </div>
            <h1 class="kr-profile-head__title">${esc(b.name)}</h1>
            <div class="kr-profile-head__meta">
              ${ui.rating(b.rating, b.review_count, { stars: true })}
              <span><i class="bi bi-geo-alt" aria-hidden="true"></i> ${esc(fmt.location(b))}</span>
              ${b.price_from != null ? `<span><i class="bi bi-tag" aria-hidden="true"></i> From ${fmt.currency(b.price_from)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="kr-profile-head__actions">
          ${tel ? `<a class="btn kr-btn kr-btn-outline" href="${tel}"><i class="bi bi-telephone" aria-hidden="true"></i> Call</a>` : ""}
          ${b.website ? `<a class="btn kr-btn kr-btn-outline" href="${esc(b.website)}" target="_blank" rel="noopener nofollow ugc"><i class="bi bi-globe2" aria-hidden="true"></i> Website<span class="visually-hidden"> (opens in a new tab)</span></a>` : ""}
          <a class="btn kr-btn kr-btn-primary" href="#krBookingCard"><i class="bi bi-send" aria-hidden="true"></i> ${b.booking_type === "contact" ? "Send enquiry" : "Request booking"}</a>
        </div>
      </header>

      <div class="row g-4 g-xl-5">
        <div class="col-lg-8">
          ${galleryHtml(b)}
          <section class="kr-profile-section" id="about" aria-labelledby="krAboutTitle">
            <h2 class="kr-profile-section__title" id="krAboutTitle">About ${esc(b.name)}</h2>
            <p class="mb-0">${esc(b.description || b.short_description)}</p>
          </section>
          <section class="kr-profile-section" id="services" aria-labelledby="krServicesTitle">
            <h2 class="kr-profile-section__title" id="krServicesTitle">Services &amp; pricing</h2>
            ${servicesHtml(b)}
          </section>
          <section class="kr-profile-section" id="reviews" aria-labelledby="krReviewsTitle">
            <h2 class="kr-profile-section__title" id="krReviewsTitle">Customer reviews</h2>
            ${reviewsHtml(b)}
          </section>
        </div>
        <aside class="col-lg-4" aria-label="Contact and booking">
          <div class="kr-profile-aside">
            <div class="kr-card kr-booking-card" id="krBookingCard"></div>
            <div class="kr-card"><h2 class="kr-card__title">Contact &amp; location</h2>${contactHtml(b)}</div>
            <div class="kr-card"><h2 class="kr-card__title">Opening hours</h2>${hoursHtml(b)}</div>
          </div>
        </aside>
      </div>
    </div>`;
    root.removeAttribute("aria-busy");
    KrForms.mountBookingForm(document.getElementById("krBookingCard"), b);

    // Bootstrap only syncs indicators inside the carousel; keep the external thumbnails in step.
    document.getElementById("krGallery").addEventListener("slide.bs.carousel", e => {
      root.querySelectorAll(".kr-gallery__thumb").forEach((t, i) => {
        t.classList.toggle("active", i === e.to);
        if (i === e.to) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
      });
    });
  }

  function setMeta(b) {
    const title = `${b.name} – ${b.category} in ${b.city} | ${SITE_CONFIG.NAME}`;
    const description = b.short_description || b.description || "";
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: b.name,
      description,
      image: b.images?.length ? b.images : undefined,
      telephone: b.phone || undefined,
      url: b.website || undefined,
      areaServed: b.service_area || undefined,
      address: { "@type": "PostalAddress", addressLocality: b.city, addressRegion: b.province_code, postalCode: b.postal_code, addressCountry: "CA" },
      aggregateRating: b.review_count ? { "@type": "AggregateRating", ratingValue: b.rating, reviewCount: b.review_count } : undefined
    });
    document.head.append(ld);
  }

  async function loadSimilar(b) {
    const section = document.getElementById("krSimilarSection");
    try {
      const { data } = await KrApi.getBusinesses({ category: b.category_slug, exclude: b.slug, sort: "rating", per_page: 3 });
      if (!data.length) return;
      document.getElementById("krSimilar").innerHTML = data.map(x => `<div class="col-md-6 col-lg-4">${ui.businessCard(x)}</div>`).join("");
      document.getElementById("krSimilarMore").href = url.listing({ category: b.category_slug });
      section.hidden = false;
    } catch {
      // Similar businesses are optional; leave the section hidden.
    }
  }

  function renderState(type, title, text, actionHtml) {
    root.removeAttribute("aria-busy");
    root.innerHTML = `<div class="container kr-section--tight"><div class="pt-3">${ui.breadcrumbs([{ label: "Home", href: P.home }, { label: "Businesses", href: P.listing }, { label: title }])}</div>
      <h1 class="visually-hidden">${esc(title)}</h1>${ui.state({ type, title, text, actionHtml })}</div>`;
  }

  async function init() {
    const slug = Kr.params().slug;
    const browse = `<a class="btn kr-btn kr-btn-primary" href="${esc(P.listing)}">Browse businesses</a>`;
    if (!slug) return renderState("notfound", "Business not found", "No business was specified. Browse the directory to find one.", browse);
    try {
      const { data } = await KrApi.getBusinessBySlug(slug);
      setMeta(data);
      render(data);
      loadSimilar(data);
    } catch (err) {
      if (err.status === 404) {
        renderState("notfound", "Business not found", "This listing may have moved or is no longer available.", browse);
      } else {
        renderState("error", "We couldn't load this business", err.message, `<button type="button" class="btn kr-btn kr-btn-primary" data-kr-retry>Try again</button>`);
        root.querySelector("[data-kr-retry]").addEventListener("click", () => { root.setAttribute("aria-busy", "true"); init(); });
      }
    }
  }

  init();
})();

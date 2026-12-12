/* ==========================================================================
   Krewly.ca – business listing (businesses.html)
   The URL query string is the single source of truth for search state:
   ?q=&location=&category=&subcategory=&province=&city=&rating=&sort=&page=
   Every filter change updates the URL (shareable, back/forward-safe) and
   reloads results through KrApi.getBusinesses().
   ========================================================================== */

(() => {
  "use strict";
  const { esc, fmt, ui, url } = Kr;
  const FILTER_KEYS = ["q", "location", "category", "subcategory", "province", "city", "rating", "sort", "page"];
  const form = document.getElementById("krFilterForm");
  const results = document.getElementById("krResults");
  const countEl = document.getElementById("krResultCount");
  const pagerEl = document.getElementById("krPagination");
  const chipsEl = document.getElementById("krActiveFilters");
  let categories = [];
  let requestId = 0;

  const readParams = () => {
    const qs = new URLSearchParams(window.location.search);
    return Object.fromEntries(FILTER_KEYS.filter(k => qs.get(k)).map(k => [k, qs.get(k).trim()]));
  };
  const formParams = () => Object.fromEntries([...new FormData(form)]
    .map(([k, v]) => [k, String(v).trim()]).filter(([k, v]) => v !== "" && k !== "page"));
  const categoryBySlug = slug => categories.find(c => c.slug === slug);
  const provinceName = code => CANADA_PROVINCES.find(p => p.code === code)?.name || code;

  function syncSubcategories(selected = "") {
    const cat = categoryBySlug(form.elements.category.value);
    const sub = form.elements.subcategory;
    const subs = cat?.subcategories || [];
    sub.innerHTML = `<option value="">All subcategories</option>${subs.map(s => `<option value="${esc(s.slug)}">${esc(s.name)}</option>`).join("")}`;
    sub.disabled = !subs.length;
    sub.value = subs.some(s => s.slug === selected) ? selected : "";
  }

  function fillForm(p) {
    FILTER_KEYS.forEach(key => { if (form.elements[key]) form.elements[key].value = p[key] || ""; });
    syncSubcategories(p.subcategory);
  }

  function navigate(p) {
    p = Object.fromEntries(Object.entries(p).filter(([, v]) => v));
    const qs = new URLSearchParams(p).toString();
    if (`?${qs}` === window.location.search || (!qs && !window.location.search)) return;
    history.pushState(null, "", qs ? `?${qs}` : window.location.pathname);
    load(p);
  }

  function renderHeading(p) {
    const cat = categoryBySlug(p.category);
    const sub = cat?.subcategories?.find(s => s.slug === p.subcategory);
    const place = p.city || p.location || (p.province && provinceName(p.province));
    const what = sub?.name || cat?.name || (p.q ? `Results for “${p.q}”` : "Explore Businesses");
    const title = place ? `${what} in ${place}` : what;
    document.getElementById("krListingTitle").textContent = title;
    document.title = `${title} | ${SITE_CONFIG.NAME}`;

    const crumbs = [{ label: "Home", href: SITE_CONFIG.PAGES.home }, { label: "Explore Businesses", href: SITE_CONFIG.PAGES.listing }];
    if (cat) crumbs.push({ label: cat.name, href: url.listing({ category: cat.slug }) });
    if (sub) crumbs.push({ label: sub.name, href: "" });
    if (crumbs.length === 2) crumbs[1].href = "";
    document.getElementById("krBreadcrumbs").innerHTML = ui.breadcrumbs(crumbs);
  }

  function renderChips(p) {
    const labels = {
      q: v => `“${v}”`,
      location: v => `Near ${v}`,
      category: v => categoryBySlug(v)?.name || v,
      subcategory: v => categoryBySlug(p.category)?.subcategories?.find(s => s.slug === v)?.name || v,
      province: provinceName,
      city: v => v,
      rating: v => `${v}+ stars`
    };
    chipsEl.innerHTML = Object.keys(labels).filter(k => p[k]).map(k =>
      `<button type="button" class="kr-chip" data-kr-remove="${k}">${esc(labels[k](p[k]))} <i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">(remove filter)</span></button>`).join("");
  }

  async function load(p) {
    const id = ++requestId;
    renderHeading(p);
    renderChips(p);
    results.setAttribute("aria-busy", "true");
    results.innerHTML = ui.skeletonCard().repeat(3);
    countEl.textContent = "Searching…";
    pagerEl.innerHTML = "";
    try {
      const { data, meta } = await KrApi.getBusinesses({ ...p, per_page: SITE_CONFIG.PAGE_SIZE });
      if (id !== requestId) return; // a newer search has started
      if (!data.length) {
        countEl.textContent = "No businesses found";
        results.innerHTML = ui.state({
          type: "empty",
          title: "No businesses match your search",
          text: "Try a different keyword or location, or remove some filters.",
          actionHtml: `<a class="btn kr-btn kr-btn-outline" href="${esc(SITE_CONFIG.PAGES.listing)}">Clear all filters</a>`
        });
        return;
      }
      const from = (meta.page - 1) * meta.per_page + 1;
      countEl.textContent = `Showing ${from}–${from + data.length - 1} of ${fmt.plural(meta.total, "business", "businesses")}`;
      results.innerHTML = data.map(b => ui.businessCard(b, { layout: "row" })).join("");
      pagerEl.innerHTML = ui.pagination(meta, page => url.listing({ ...p, page: page > 1 ? page : "" }));
    } catch (err) {
      if (id !== requestId) return;
      countEl.textContent = "";
      results.innerHTML = ui.state({
        type: "error",
        title: "We couldn't load businesses",
        text: err.message,
        actionHtml: `<button type="button" class="btn kr-btn kr-btn-primary" data-kr-retry>Try again</button>`
      });
    } finally {
      if (id === requestId) results.removeAttribute("aria-busy");
    }
  }

  /* ---------- Events ---------- */
  form.addEventListener("submit", e => {
    e.preventDefault();
    navigate(formParams());
    bootstrap.Offcanvas.getInstance(document.getElementById("krFilterPanel"))?.hide();
  });
  form.addEventListener("change", e => {
    if (e.target.name === "category") syncSubcategories();
    if (["q", "location"].includes(e.target.name)) return; // text search applies on submit
    navigate(formParams());
  });
  form.addEventListener("reset", () => setTimeout(() => { syncSubcategories(); navigate({}); }));

  chipsEl.addEventListener("click", e => {
    const key = e.target.closest("[data-kr-remove]")?.dataset.krRemove;
    if (!key) return;
    const p = readParams();
    delete p[key];
    delete p.page;
    if (key === "category") delete p.subcategory;
    fillForm(p);
    navigate(p);
  });

  pagerEl.addEventListener("click", e => {
    const link = e.target.closest("[data-kr-goto]");
    if (!link) return;
    e.preventDefault();
    const page = Number(link.dataset.krGoto);
    navigate({ ...readParams(), page: page > 1 ? String(page) : "" });
    document.getElementById("krResultsTop").scrollIntoView({ behavior: "smooth" });
  });

  results.addEventListener("click", e => { if (e.target.closest("[data-kr-retry]")) load(readParams()); });
  window.addEventListener("popstate", () => { const p = readParams(); fillForm(p); load(p); });

  /* ---------- Init ---------- */
  (async () => {
    form.elements.province.insertAdjacentHTML("beforeend", Kr.provinceOptions());
    document.getElementById("krCityOptions").innerHTML = Object.values(CANADA_CITIES).flat().sort()
      .map(c => `<option value="${esc(c)}"></option>`).join("");
    try {
      categories = (await KrApi.getCategories()).data;
      form.elements.category.insertAdjacentHTML("beforeend",
        categories.map(c => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join(""));
    } catch {
      // Category list unavailable: URL-driven filtering still works; load() shows the error state if the API is down.
    }
    const p = readParams();
    fillForm(p);
    load(p);
  })();
})();

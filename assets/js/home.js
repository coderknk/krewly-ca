/* ==========================================================================
   Krewly.ca – homepage (index.html)
   Renders everything returned by KrApi.getHomepageData() into the
   [data-kr-home] slots. Section headings and static copy live in the HTML.
   ========================================================================== */

(() => {
  "use strict";
  const { esc, ui } = Kr;
  const slot = name => document.querySelector(`[data-kr-home="${name}"]`);
  const SLOTS = {
    categories: { col: "col-6 col-md-4 col-xl-2", render: ui.categoryCard, empty: "Categories will appear here soon." },
    popular_businesses: { col: "col-sm-6 col-lg-3", render: b => ui.businessCard(b), empty: "Popular businesses will appear here soon." },
    recent_businesses: { col: "col-sm-6 col-lg-3", render: b => ui.businessCard(b, { badge: "New" }), empty: "No new businesses this week." },
    testimonials: { col: "col-md-6 col-lg-4", render: ui.testimonialCard, empty: "Reviews from customers will appear here." },
    blogs: { col: "col-md-6 col-lg-4", render: ui.blogCard, empty: "New articles are on the way." }
  };
  let blogs = [];

  const wrap = (col, html) => `<div class="${col}">${html}</div>`;

  function showLoading() {
    Object.entries(SLOTS).forEach(([name, cfg]) => {
      const el = slot(name);
      el.setAttribute("aria-busy", "true");
      el.innerHTML = Array.from({ length: name === "categories" ? 6 : name.endsWith("businesses") ? 4 : 3 }, () => wrap(cfg.col, ui.skeletonCard())).join("");
    });
  }

  function renderHero(slides) {
    const carousel = document.getElementById("krHeroCarousel");
    if (!slides?.length) { carousel.hidden = true; return; }
    const collage = s => `<div class="kr-collage" role="group" aria-label="${esc(s.title)}">${s.images.map((im, i) =>
      `<a class="kr-collage__tile" href="${esc(im.href)}"><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="320" height="400"${i > 2 ? ' loading="lazy"' : ""}></a>`).join("")}</div>`;
    const promo = s => `<div class="kr-promo"><img class="kr-promo__img" src="${esc(s.image)}" alt="" loading="lazy">
      <div class="kr-promo__body"><p class="kr-promo__title">${esc(s.title)}</p><p class="kr-promo__text">${esc(s.text)}</p>
      <a class="btn kr-btn kr-btn-primary" href="${esc(s.cta.href)}">${esc(s.cta.label)} <i class="bi bi-arrow-right" aria-hidden="true"></i></a></div></div>`;

    carousel.querySelector(".carousel-inner").innerHTML = slides.map((s, i) =>
      `<div class="carousel-item${i ? "" : " active"}">${s.type === "collage" ? collage(s) : promo(s)}</div>`).join("");
    carousel.querySelector(".carousel-indicators").innerHTML = slides.map((s, i) =>
      `<button type="button" data-bs-target="#krHeroCarousel" data-bs-slide-to="${i}" aria-label="Slide ${i + 1}: ${esc(s.title)}"${i ? "" : ' class="active" aria-current="true"'}></button>`).join("");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const instance = bootstrap.Carousel.getOrCreateInstance(carousel, { interval: 6500, ride: reduceMotion ? false : "carousel", pause: "hover" });
    const pause = carousel.querySelector(".kr-hero-carousel__pause");
    let paused = reduceMotion;
    const syncPause = () => {
      pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      pause.innerHTML = `<i class="bi ${paused ? "bi-play-fill" : "bi-pause-fill"}" aria-hidden="true"></i>`;
    };
    pause.addEventListener("click", () => { paused = !paused; paused ? instance.pause() : instance.cycle(); syncPause(); });
    syncPause();
  }

  async function load() {
    showLoading();
    try {
      const { data } = await KrApi.getHomepageData();
      renderHero(data.hero_slides);
      slot("quick").innerHTML = (data.categories || []).map(ui.quickCategory).join("");
      blogs = data.blogs || [];
      Object.entries(SLOTS).forEach(([name, cfg]) => {
        const items = data[name] || [];
        slot(name).innerHTML = items.length
          ? items.map(item => wrap(cfg.col, cfg.render(item))).join("")
          : wrap("col-12", ui.state({ type: "empty", title: cfg.empty }));
      });
    } catch (err) {
      document.getElementById("krHeroCarousel").hidden = true;
      const retry = `<button type="button" class="btn kr-btn kr-btn-primary" data-kr-retry>Try again</button>`;
      Object.keys(SLOTS).forEach(name => {
        slot(name).innerHTML = wrap("col-12", ui.state({ type: "error", title: "This section couldn't be loaded", text: err.message, actionHtml: retry }));
      });
    } finally {
      Object.keys(SLOTS).forEach(name => slot(name).removeAttribute("aria-busy"));
    }
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-kr-retry]")) { document.getElementById("krHeroCarousel").hidden = false; load(); return; }
    const blogBtn = e.target.closest("[data-kr-blog]");
    const post = blogBtn && blogs.find(p => p.id === blogBtn.dataset.krBlog);
    if (!post) return;
    Kr.modal({
      title: post.title,
      size: "modal-lg",
      bodyHtml: `<img class="kr-modal__img" src="${esc(post.image)}" alt="">
        <p class="small text-body-secondary"><time datetime="${esc(post.published_at)}">${esc(Kr.fmt.date(post.published_at))}</time></p>
        ${String(post.body || post.excerpt).split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join("")}`
    });
  });

  load();
})();

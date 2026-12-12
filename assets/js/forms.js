/* ==========================================================================
   Krewly.ca – forms
   - Validation (HTML5 constraints + Canadian phone / postal code / URL)
   - Contact form            #krContactForm      → KrApi.submitContactForm()
   - Add business form       #krAddBusinessForm  → KrApi.submitBusiness()
   - Category booking forms  mountBookingForm()  → KrApi.submitBooking()
   Booking forms are generated from BOOKING_TYPES, keyed by business.booking_type.
   ========================================================================== */

const KrForms = (() => {
  "use strict";
  const { esc, fmt, ui } = Kr;

  /* ---------- Validation ---------- */
  const VALIDATORS = {
    phone: v => /^(?:\+?1[\s.-]?)?\(?[2-9]\d{2}\)?[\s.-]?[2-9]\d{2}[\s.-]?\d{4}$/.test(v.trim()),
    postal: v => /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(v.trim()),
    url: v => { try { return ["http:", "https:"].includes(new URL(v.trim()).protocol); } catch { return false; } }
  };
  const MESSAGES = {
    phone: "Enter a valid Canadian phone number, e.g. (416) 555-0123.",
    postal: "Enter a valid Canadian postal code, e.g. M5V 2T6.",
    url: "Enter a valid website address, e.g. https://yourbusiness.ca"
  };

  const fieldWrap = el => el.closest(".kr-field");

  function checkField(el) {
    if (!el.name || el.disabled || !el.willValidate) return true;
    const rule = el.dataset.krValidate;
    if (rule === "url" && el.value.trim() && !/^https?:\/\//i.test(el.value.trim())) el.value = `https://${el.value.trim()}`;
    el.setCustomValidity(rule && el.value.trim() && !VALIDATORS[rule](el.value) ? MESSAGES[rule] : "");
    const valid = el.checkValidity();
    const group = el.type === "radio" ? [...el.form.querySelectorAll(`[name="${el.name}"]`)] : [el];
    group.forEach(g => { g.classList.toggle("is-invalid", !valid); g.setAttribute("aria-invalid", String(!valid)); });
    const wrap = fieldWrap(el);
    if (wrap) {
      wrap.classList.toggle("is-invalid", !valid);
      const feedback = wrap.querySelector(".invalid-feedback");
      if (feedback) feedback.textContent = valid ? "" : el.validationMessage;
    }
    return valid;
  }

  function validate(form) {
    const results = [...form.elements].map(checkField);
    const firstInvalid = [...form.elements].find(el => el.getAttribute("aria-invalid") === "true");
    firstInvalid?.focus();
    return results.every(Boolean);
  }

  function clearValidation(form) {
    form.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
    form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
    form.querySelectorAll(".invalid-feedback").forEach(el => { el.textContent = ""; });
    delete form.dataset.krTouched;
  }

  // Maps a 422 response { errors: { field: ["msg"] } } onto the matching inputs.
  function applyServerErrors(form, errors) {
    Object.entries(errors || {}).forEach(([name, messages]) => {
      const el = form.elements[name];
      const input = el instanceof RadioNodeList ? el[0] : el;
      if (!input) return;
      input.setCustomValidity([].concat(messages).join(" "));
      input.dataset.krServerError = "1";
      const wrap = fieldWrap(input);
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      if (wrap) { wrap.classList.add("is-invalid"); wrap.querySelector(".invalid-feedback").textContent = input.validationMessage; }
    });
  }

  const toE164 = v => `+1${v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")}`;
  const normalisePostal = v => v.toUpperCase().replace(/[\s-]/g, "").replace(/^(.{3})(.{3})$/, "$1 $2");

  // Plain object of enabled fields; numbers as numbers, checkboxes as booleans, phones as E.164.
  function serialize(form) {
    const out = {};
    for (const el of form.elements) {
      if (!el.name || el.disabled || ["file", "submit", "button"].includes(el.type)) continue;
      if (el.type === "radio" && !el.checked) continue;
      let value = el.type === "checkbox" ? el.checked
        : el.type === "number" ? (el.value === "" ? null : Number(el.value))
          : el.value.trim();
      if (el.dataset.krValidate === "phone" && value) value = toE164(value);
      if (el.dataset.krValidate === "postal" && value) value = normalisePostal(value);
      out[el.name] = value;
    }
    return out;
  }

  function setLoading(button, loading) {
    button.disabled = loading;
    button.setAttribute("aria-busy", String(loading));
    if (loading) {
      button.dataset.krLabel = button.innerHTML;
      button.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span><span>${esc(button.dataset.krLoadingText || "Sending…")}</span>`;
    } else if (button.dataset.krLabel) {
      button.innerHTML = button.dataset.krLabel;
    }
  }

  // Shows/hides fields declared with data-kr-show-if="field=value"; hidden fields are disabled so they skip validation.
  function syncConditional(form) {
    form.querySelectorAll("[data-kr-show-if]").forEach(wrap => {
      const [name, value] = wrap.dataset.krShowIf.split("=");
      const show = form.elements[name]?.value === value;
      wrap.hidden = !show;
      wrap.querySelectorAll("input, select, textarea").forEach(el => { el.disabled = !show; });
    });
  }

  function showSuccess(form, { title, text, reference }) {
    form.hidden = true;
    const panel = document.createElement("div");
    panel.className = "kr-form-success";
    panel.tabIndex = -1;
    panel.setAttribute("role", "status");
    panel.innerHTML = `<span class="kr-form-success__icon" aria-hidden="true"><i class="bi bi-check2-circle"></i></span>
      <h3 class="kr-form-success__title">${esc(title)}</h3><p>${esc(text)}</p>
      ${reference ? `<p class="small">Reference: <strong>${esc(reference)}</strong></p>` : ""}
      <button type="button" class="btn kr-btn kr-btn-outline">Send another request</button>`;
    panel.querySelector("button").addEventListener("click", () => {
      panel.remove();
      form.reset();
      clearValidation(form);
      form.dispatchEvent(new Event("kr:reset"));
      form.hidden = false;
      form.querySelector("input, select, textarea")?.focus();
    });
    form.after(panel);
    panel.focus();
  }

  /**
   * Wires a form: live validation after first submit, loading state, API call, success/error UI.
   * submit(form) must return a Promise of the API response.
   */
  function handle(form, submit, onSuccess) {
    const button = form.querySelector('[type="submit"]');
    const status = form.querySelector("[data-kr-form-status]");
    const recheck = e => {
      if (e.target.dataset.krServerError) { e.target.setCustomValidity(""); delete e.target.dataset.krServerError; }
      if (form.dataset.krTouched) checkField(e.target);
    };
    form.addEventListener("input", recheck);
    form.addEventListener("change", e => { syncConditional(form); recheck(e); });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      status.innerHTML = "";
      form.dataset.krTouched = "1";
      if (!validate(form)) {
        status.innerHTML = ui.alert("danger", "Please correct the highlighted fields.");
        return;
      }
      setLoading(button, true);
      try {
        onSuccess(await submit(form));
      } catch (err) {
        if (err.errors) applyServerErrors(form, err.errors);
        status.innerHTML = ui.alert("danger", err.message || "Something went wrong. Please try again.");
      } finally {
        setLoading(button, false);
      }
    });
    syncConditional(form);
  }

  /* ---------- Field renderer (used by booking forms) ---------- */
  let uid = 0;
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  function renderField(f, business) {
    const resolve = v => (typeof v === "function" ? v(business) : v);
    const options = (resolve(f.options) || []).map(o => (typeof o === "object" ? o : { value: o, label: o }));
    const type = f.type === "select" && !options.length ? "text" : f.type; // no options supplied → free text
    const id = `kr-f-${f.name}-${++uid}`;
    const help = resolve(f.help);
    const max = resolve(f.max);
    const describedBy = `${help ? `${id}-help ` : ""}${id}-error`;
    const req = f.required ? " required" : "";
    const marker = f.required ? '<span class="kr-required" aria-hidden="true">*</span>' : ' <span class="kr-optional">(optional)</span>';
    const attrs = `id="${id}" name="${f.name}"${req} aria-describedby="${describedBy}"`
      + (f.min != null ? ` min="${f.min === "today" ? today() : f.min}"` : "")
      + (max != null ? ` max="${esc(max)}"` : "")
      + (f.minlength ? ` minlength="${f.minlength}"` : "")
      + (f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : "")
      + (f.autocomplete ? ` autocomplete="${f.autocomplete}"` : "")
      + (f.validate ? ` data-kr-validate="${f.validate}"` : "");
    const col = f.half ? "col-sm-6" : "col-12";
    const showIf = f.showIf ? ` data-kr-show-if="${f.showIf.field}=${f.showIf.value}" hidden` : "";
    const feedback = `<div class="invalid-feedback" id="${id}-error"></div>`;
    const helpHtml = help ? `<div class="form-text" id="${id}-help">${esc(help)}</div>` : "";

    if (type === "radio") {
      return `<fieldset class="kr-field ${col}"${showIf}><legend class="form-label">${esc(f.label)}${marker}</legend>
        <div class="kr-segmented">${options.map((o, i) => `<input type="radio" class="btn-check" id="${id}-${i}" name="${f.name}" value="${esc(o.value)}"${req}${i === 0 ? " checked" : ""}>
          <label class="btn kr-btn-segment" for="${id}-${i}">${esc(o.label)}</label>`).join("")}</div>${helpHtml}${feedback}</fieldset>`;
    }
    if (type === "checkbox") {
      return `<div class="kr-field ${col}"${showIf}><div class="form-check">
        <input class="form-check-input" type="checkbox" value="1" ${attrs}>
        <label class="form-check-label" for="${id}">${esc(f.label)}</label>${feedback}</div></div>`;
    }
    const control = type === "select"
      ? `<select class="form-select" ${attrs}><option value="">${esc(f.placeholder || "Select…")}</option>${options.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("")}</select>`
      : type === "textarea"
        ? `<textarea class="form-control" rows="${f.rows || 3}" ${attrs}></textarea>`
        : `<input class="form-control" type="${type}" ${attrs}>`;
    return `<div class="kr-field ${col}"${showIf}><label class="form-label" for="${id}">${esc(f.label)}${marker}</label>${control}${helpHtml}${feedback}</div>`;
  }

  /* ---------- Category-specific booking forms ---------- */
  const names = list => (list || []).map(item => item.name);
  const TIME_SLOTS = ["Morning (8 am – 12 pm)", "Afternoon (12 – 4 pm)", "Evening (4 – 8 pm)"];
  const EVENT_TYPES = ["Wedding", "Engagement", "Birthday", "Corporate event", "Religious or cultural event", "Other"];
  const BUDGETS = ["Under $500", "$500 – $1,000", "$1,000 – $2,500", "$2,500 – $5,000", "$5,000 – $10,000", "Over $10,000"];

  /**
   * One entry per business.booking_type. To support a new category, add an entry here –
   * no page changes are needed. request_type tells the backend what the customer is asking for.
   */
  const BOOKING_TYPES = {
    appointment: { // e.g. makeup artists
      title: "Book an appointment",
      intro: "Pick a service, date and time. The business will confirm availability.",
      request_type: "booking",
      submit: "Request appointment",
      fields: [
        { name: "service", label: "Service", type: "select", required: true, options: b => names(b.services) },
        { name: "appointment_date", label: "Date", type: "date", required: true, min: "today", half: true },
        { name: "time_slot", label: "Preferred time", type: "select", required: true, half: true, options: b => b.time_slots || TIME_SLOTS }
      ]
    },
    hourly: { // e.g. photographers
      title: "Book by the hour or package",
      intro: "Tell us when and how long. The business will confirm availability and final price.",
      request_type: "booking",
      submit: "Send booking request",
      fields: [
        { name: "event_date", label: "Event date", type: "date", required: true, min: "today" },
        { name: "booking_mode", label: "Booking option", type: "radio", required: true, options: [{ value: "hourly", label: "Hourly" }, { value: "package", label: "Package" }] },
        { name: "duration_hours", label: "Duration (hours)", type: "number", required: true, min: 1, max: 16, showIf: { field: "booking_mode", value: "hourly" },
          help: b => (b.hourly_rate ? `${fmt.currency(b.hourly_rate)} per hour` : "") },
        { name: "package", label: "Package", type: "select", required: true, showIf: { field: "booking_mode", value: "package" },
          options: b => (b.packages || []).map(p => ({ value: p.name, label: p.price != null ? `${p.name} – ${fmt.currency(p.price)}` : p.name })) }
      ]
    },
    event: { // e.g. DJs
      title: "Check availability",
      intro: "Share your event details and the business will confirm if they're free.",
      request_type: "booking",
      submit: "Request booking",
      fields: [
        { name: "event_date", label: "Event date", type: "date", required: true, min: "today", half: true },
        { name: "event_duration_hours", label: "Duration (hours)", type: "number", required: true, min: 1, max: 12, half: true },
        { name: "event_location", label: "Event location", type: "text", required: true, placeholder: "Venue name or city" },
        { name: "event_type", label: "Event type", type: "select", options: EVENT_TYPES }
      ]
    },
    catering: { // e.g. caterers
      title: "Request a catering quote",
      intro: "Quotes depend on guest count and menu. You'll receive a quote before anything is booked.",
      request_type: "quote",
      submit: "Request quote",
      fields: [
        { name: "event_date", label: "Event date", type: "date", required: true, min: "today", half: true },
        { name: "guest_count", label: "Number of guests", type: "number", required: true, min: 1, max: b => b.max_guests, half: true },
        { name: "menu", label: "Menu", type: "select", required: true,
          options: b => (b.menus || b.services || []).map(m => ({ value: m.name, label: m.price != null ? `${m.name} – ${fmt.currency(m.price)}${m.price_unit ? ` / ${m.price_unit}` : ""}` : m.name })) },
        { name: "dietary_requirements", label: "Dietary requirements", type: "text", placeholder: "e.g. vegetarian, halal, nut-free" }
      ]
    },
    quotation: { // e.g. decorators
      title: "Request a quote",
      intro: "Describe what you have in mind and the business will send a custom quote.",
      request_type: "quote",
      submit: "Request quote",
      fields: [
        { name: "event_type", label: "Event type", type: "select", required: true, options: EVENT_TYPES, half: true },
        { name: "event_date", label: "Event date", type: "date", min: "today", half: true },
        { name: "budget", label: "Budget (CAD)", type: "select", required: true, options: BUDGETS },
        { name: "requirements", label: "Your requirements", type: "textarea", required: true, minlength: 20, rows: 4,
          placeholder: "Theme, colours, venue, items you need…" }
      ]
    },
    venue: { // e.g. banquet halls
      title: "Check venue availability",
      intro: "Ask whether your date is available. The venue will reply with options and pricing.",
      request_type: "availability",
      submit: "Check availability",
      fields: [
        { name: "event_date", label: "Event date", type: "date", required: true, min: "today", half: true },
        { name: "guest_count", label: "Number of guests", type: "number", required: true, min: 1, max: b => b.capacity, half: true,
          help: b => (b.capacity ? `Capacity up to ${b.capacity} guests` : "") },
        { name: "event_type", label: "Event type", type: "select", options: EVENT_TYPES },
        { name: "flexible_dates", label: "My dates are flexible", type: "checkbox" }
      ]
    },
    rental: { // e.g. rental providers
      title: "Request a rental",
      intro: "Choose an item, quantity and dates. The business will confirm stock and delivery.",
      request_type: "booking",
      submit: "Request rental",
      fields: [
        { name: "rental_item", label: "Rental item", type: "select", required: true, options: b => names(b.rental_items || b.services) },
        { name: "quantity", label: "Quantity", type: "number", required: true, min: 1, half: true },
        { name: "rental_duration_days", label: "Duration (days)", type: "number", required: true, min: 1, max: 60, half: true },
        { name: "rental_start_date", label: "Start date", type: "date", required: true, min: "today" }
      ]
    },
    contact: { // businesses that only accept enquiries
      title: "Send an enquiry",
      intro: "This business handles requests directly. Share your details and they'll get back to you.",
      request_type: "enquiry",
      submit: "Send enquiry",
      messageRequired: true,
      fields: []
    }
  };

  const CUSTOMER_FIELDS = [
    { name: "full_name", label: "Full name", type: "text", required: true, autocomplete: "name", half: true },
    { name: "phone", label: "Phone", type: "tel", required: true, autocomplete: "tel", validate: "phone", half: true, placeholder: "(416) 555-0123" },
    { name: "email", label: "Email", type: "email", required: true, autocomplete: "email" }
  ];

  function mountBookingForm(container, business) {
    const type = BOOKING_TYPES[business.booking_type] ? business.booking_type : "contact";
    const cfg = BOOKING_TYPES[type];
    const titleId = `kr-booking-title-${++uid}`;
    const extraFields = [
      { name: "message", label: cfg.messageRequired ? "Message" : "Additional details", type: "textarea", required: !!cfg.messageRequired, minlength: cfg.messageRequired ? 10 : null },
      { name: "consent", label: `I agree to share my details with ${business.name} so they can respond to this request.`, type: "checkbox", required: true }
    ];

    container.innerHTML = `<h2 class="kr-booking-card__title" id="${titleId}">${esc(cfg.title)}</h2>
      <p class="kr-booking-card__intro">${esc(cfg.intro)}</p>
      <form class="kr-form kr-booking-form row g-3" data-booking-type="${type}" aria-labelledby="${titleId}" novalidate>
        ${cfg.fields.map(f => renderField(f, business)).join("")}
        ${cfg.fields.length ? '<p class="kr-booking-form__divider col-12">Your details</p>' : ""}
        ${CUSTOMER_FIELDS.map(f => renderField(f, business)).join("")}
        ${extraFields.map(f => renderField(f, business)).join("")}
        <div class="col-12" data-kr-form-status></div>
        <div class="col-12">
          <button class="btn kr-btn kr-btn-primary w-100" type="submit">${esc(cfg.submit)}</button>
          <p class="kr-form-note">No payment is taken. ${esc(business.name)} will contact you to confirm.</p>
        </div>
      </form>`;

    const form = container.querySelector("form");
    const detailNames = cfg.fields.map(f => f.name);
    form.addEventListener("kr:reset", () => syncConditional(form));
    handle(form, f => {
      const data = serialize(f);
      return KrApi.submitBooking({
        business_id: business.id,
        business_slug: business.slug,
        booking_type: type,
        request_type: cfg.request_type,
        details: Object.fromEntries(detailNames.filter(n => n in data).map(n => [n, data[n]])),
        customer: { full_name: data.full_name, email: data.email, phone: data.phone },
        message: data.message || "",
        consent: data.consent
      });
    }, res => showSuccess(form, {
      title: cfg.request_type === "quote" ? "Quote request sent" : cfg.request_type === "enquiry" ? "Enquiry sent" : "Request sent",
      text: `${business.name} will contact you using the details you provided. This is a request, not a confirmed booking.`,
      reference: res.data?.id
    }));
  }

  /* ---------- Contact page ---------- */
  function initContactForm() {
    const form = document.getElementById("krContactForm");
    if (!form) return;
    const subject = Kr.params().subject;
    if (subject && [...form.elements.subject.options].some(o => o.value === subject)) form.elements.subject.value = subject;
    handle(form, f => KrApi.submitContactForm(serialize(f)), res => showSuccess(form, {
      title: "Message sent",
      text: "Thanks for contacting Krewly. We'll reply to the email address you provided.",
      reference: res.data?.id
    }));
  }

  /* ---------- Add business page ---------- */
  function initUploader(root, { max = 8, maxBytes = 5 * 1024 * 1024 } = {}) {
    const input = root.querySelector('input[type="file"]');
    const list = root.querySelector(".kr-upload__list");
    const error = root.querySelector(".kr-upload__error");
    const count = root.querySelector("[data-kr-upload-count]");
    const items = [];
    const TYPES = ["image/jpeg", "image/png", "image/webp"];

    const render = () => {
      list.innerHTML = items.map((it, i) => `<li class="kr-upload__item"><img src="${it.url}" alt="Preview of ${esc(it.file.name)}">
        <button type="button" class="kr-upload__remove" data-index="${i}" aria-label="Remove ${esc(it.file.name)}"><i class="bi bi-x-lg" aria-hidden="true"></i></button></li>`).join("");
      count.textContent = `${items.length} of ${max} images selected`;
    };
    const add = files => {
      const problems = [];
      for (const file of files) {
        if (items.length >= max) { problems.push(`You can upload up to ${max} images.`); break; }
        if (!TYPES.includes(file.type)) problems.push(`${file.name}: use JPG, PNG or WebP.`);
        else if (file.size > maxBytes) problems.push(`${file.name}: larger than 5 MB.`);
        else items.push({ file, url: URL.createObjectURL(file) });
      }
      error.textContent = problems.join(" ");
      render();
    };

    input.addEventListener("change", () => { add(input.files); input.value = ""; });
    list.addEventListener("click", e => {
      const btn = e.target.closest("[data-index]");
      if (!btn) return;
      const [removed] = items.splice(Number(btn.dataset.index), 1);
      URL.revokeObjectURL(removed.url);
      error.textContent = "";
      render();
      input.focus();
    });
    ["dragenter", "dragover"].forEach(t => root.addEventListener(t, e => { e.preventDefault(); root.classList.add("is-dragover"); }));
    ["dragleave", "drop"].forEach(t => root.addEventListener(t, e => { e.preventDefault(); root.classList.remove("is-dragover"); }));
    root.addEventListener("drop", e => add(e.dataTransfer.files));
    render();

    return {
      files: () => items.map(it => it.file),
      clear: () => { items.splice(0).forEach(it => URL.revokeObjectURL(it.url)); error.textContent = ""; render(); }
    };
  }

  async function initAddBusinessForm() {
    const form = document.getElementById("krAddBusinessForm");
    if (!form) return;
    const { category, subcategory, province } = form.elements;
    const cityList = document.getElementById("krCityList");
    const uploader = initUploader(form.querySelector(".kr-upload"));
    let categories = [];

    province.insertAdjacentHTML("beforeend", Kr.provinceOptions());
    province.addEventListener("change", () => {
      cityList.innerHTML = (CANADA_CITIES[province.value] || []).map(c => `<option value="${esc(c)}"></option>`).join("");
    });

    const syncSubcategories = () => {
      const subs = categories.find(c => c.slug === category.value)?.subcategories || [];
      subcategory.innerHTML = `<option value="">${subs.length ? "Select a subcategory" : category.value ? "Not applicable" : "Select a category first"}</option>`
        + subs.map(s => `<option value="${esc(s.slug)}">${esc(s.name)}</option>`).join("");
      subcategory.disabled = !subs.length;
    };
    category.addEventListener("change", syncSubcategories);
    form.addEventListener("kr:reset", () => { syncSubcategories(); uploader.clear(); });

    handle(form, f => {
      const data = serialize(f);
      const body = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key !== "services" && value !== null && value !== "") body.append(key, value);
      });
      String(data.services || "").split(/[\n,]+/).map(s => s.trim()).filter(Boolean).forEach(s => body.append("services[]", s));
      uploader.files().forEach(file => body.append("images[]", file));
      return KrApi.submitBusiness(body); // never sends "verified" – verification is decided by the backend
    }, res => {
      showSuccess(form, {
        title: "Business submitted for review",
        text: "Thanks! Our team will review your listing before it appears on Krewly. We'll contact you by email if we need anything else.",
        reference: res.data?.id
      });
      window.scrollTo({ top: form.parentElement.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });
    });

    try {
      categories = (await KrApi.getCategories()).data;
      category.querySelector('option[value="other"]').insertAdjacentHTML("beforebegin",
        categories.map(c => `<option value="${esc(c.slug)}">${esc(c.singular || c.name)}</option>`).join(""));
    } catch {
      form.querySelector("[data-kr-form-status]").innerHTML = ui.alert("warning", "Categories couldn't be loaded. Choose “Other” and describe your category.");
    }
    syncSubcategories();
  }

  initContactForm();
  initAddBusinessForm();

  return { BOOKING_TYPES, VALIDATORS, validate, serialize, mountBookingForm, renderField, handle, showSuccess };
})();

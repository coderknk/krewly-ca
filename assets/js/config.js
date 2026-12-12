/* ==========================================================================
   Krewly.ca – frontend configuration
   The only file a deployment normally needs to edit. See docs/BACKEND-HANDOVER.md.
   ========================================================================== */

const API_CONFIG = {
  BASE_URL: "YOUR_BACKEND_API_URL", // e.g. "https://api.krewly.ca" or "" for same-origin
  API_PREFIX: "/api/v1",
  USE_MOCK_DATA: true,              // false = call the real API through assets/js/api.js
  MOCK_DELAY_MS: 400,               // simulated latency so loading states are visible
  TIMEOUT_MS: 15000,
  CREDENTIALS: "same-origin",       // fetch() credentials mode; "include" for cookie auth across origins
  HEADERS: {}                       // extra headers for every request, e.g. { "X-CSRF-Token": "…" }
};

const SITE_CONFIG = {
  NAME: "Krewly.ca",
  // Public contact details. Leave empty until real values exist – the UI shows a placeholder instead.
  PHONE: "",       // E.164 format, e.g. "+14165550100"
  EMAIL: "",       // e.g. "support@krewly.ca"
  LOCATION: "",    // e.g. "Toronto, Ontario"
  SOCIAL: { facebook: "", instagram: "", linkedin: "", x: "" },
  PLACEHOLDERS: { phone: "+1 (XXX) XXX-XXXX", email: "email@yourdomain.ca", location: "City, Province" },

  // Page routes. Change these when the backend serves pretty URLs (see docs/BACKEND-HANDOVER.md).
  PAGES: {
    home: "index.html",
    listing: "businesses.html",
    details: "business-details.html",
    contact: "contact.html",
    about: "about.html",
    addBusiness: "add-business.html",
    privacy: "privacy.html",
    terms: "terms.html"
  },
  PARTIALS_PATH: "partials/",
  LOCALE: "en-CA",
  CURRENCY: "CAD",
  PAGE_SIZE: 9
};

const CANADA_PROVINCES = [
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "British Columbia" },
  { code: "MB", name: "Manitoba" },
  { code: "NB", name: "New Brunswick" },
  { code: "NL", name: "Newfoundland and Labrador" },
  { code: "NS", name: "Nova Scotia" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NU", name: "Nunavut" },
  { code: "ON", name: "Ontario" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "QC", name: "Quebec" },
  { code: "SK", name: "Saskatchewan" },
  { code: "YT", name: "Yukon" }
];

// Suggestions only – city inputs accept any value.
const CANADA_CITIES = {
  AB: ["Calgary", "Edmonton", "Red Deer", "Lethbridge"],
  BC: ["Vancouver", "Surrey", "Burnaby", "Richmond", "Victoria", "Kelowna"],
  MB: ["Winnipeg", "Brandon"],
  NB: ["Moncton", "Saint John", "Fredericton"],
  NL: ["St. John's"],
  NS: ["Halifax", "Sydney"],
  NT: ["Yellowknife"],
  NU: ["Iqaluit"],
  ON: ["Toronto", "Ottawa", "Mississauga", "Brampton", "Hamilton", "Markham", "Vaughan", "London", "Kitchener", "Windsor"],
  PE: ["Charlottetown"],
  QC: ["Montréal", "Québec City", "Laval", "Gatineau"],
  SK: ["Saskatoon", "Regina"],
  YT: ["Whitehorse"]
};

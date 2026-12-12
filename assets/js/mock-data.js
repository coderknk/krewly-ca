/* ==========================================================================
   Krewly.ca – MOCK DATA (frontend preview only)
   Served by assets/js/api.js while API_CONFIG.USE_MOCK_DATA is true. Shapes
   match docs/API-INTEGRATION.md. Delete this file and its <script> tags once
   the real API is connected.
   All businesses, people, reviews and testimonials below are fictional.
   Phone numbers use the reserved fictional 555-01XX range. Photos: Unsplash.
   ========================================================================== */

const MOCK_DATA = (() => {
  const img = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
  const IMG = {
    makeup: "1487412947147-5cebf100ffc2",
    makeupFlat: "1596462502278-27bfdc403348",
    makeupPalette: "1512496015851-a90fb38ba796",
    makeupBrushes: "1515688594390-b649af70d282",
    makeupProducts: "1522335789203-aabd1fc54bc9",
    salon: "1560066984-138dadb4c035",
    camera: "1554048612-b6a482bc67e5",
    cameraDark: "1516035069371-29a1b244cc32",
    cameraLens: "1502982720700-bfff97f2ecac",
    vintageCamera: "1452587925148-ce544e77e70d",
    weddingCouple: "1606216794074-735e91aa2c92",
    bride: "1537633552985-df8429e8048b",
    bouquet: "1519741497674-611481863552",
    dj: "1470225620780-dba8ba36b745",
    partyLights: "1514525253161-7a46d19cd819",
    club: "1574391884720-bbc3740c59d1",
    concert: "1493225457124-a3eb161ffa5f",
    confetti: "1492684223066-81342ee5ff30",
    stage: "1549451371-64aa98a6f660",
    buffet: "1555244162-803834f70033",
    fineDining: "1414235077428-338989a2e8c0",
    platter: "1504674900247-0877df9cc836",
    sharedDishes: "1547573854-74d2a71d0826",
    outdoorFeast: "1530062845289-9109b2c9c868",
    floralAisle: "1469371670807-013ccf25f16a",
    tableDecor: "1519225421980-715cb0215aed",
    balloons: "1530103862676-de8c9debad1d",
    gazebo: "1523438885200-e635ba2c371e",
    floralCouple: "1511285560929-80b456fea0bc",
    longTable: "1511795409834-ef04bbd61622",
    rings: "1515934751635-c81c6bc9a2d8",
    ballroom: "1519167758481-83f550bb49b3",
    tentHall: "1464366400600-7168b8af9bc3",
    eventHall: "1511578314322-379afb476865",
    toast: "1527529482837-4698179dc6ce",
    owner: "1556740738-b6a63e27c4df"
  };
  const gallery = (...keys) => keys.map(k => img(IMG[k], 1400));

  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const week = (open, close, closedDays = []) =>
    DAYS.map(day => (closedDays.includes(day) ? { day, closed: true } : { day, open, close, closed: false }));

  const REVIEW_POOL = [
    { author: "Aisha K.", rating: 5, date: "2026-11-18", text: "Professional from start to finish. Clear communication and they arrived right on time." },
    { author: "Liam O.", rating: 5, date: "2026-11-02", text: "Great value and every detail we asked for was handled. Would happily book again." },
    { author: "Mei L.", rating: 4, date: "2026-10-21", text: "Responded to our enquiry the same day and the quote was easy to understand." },
    { author: "Gurpreet S.", rating: 5, date: "2026-10-09", text: "Our guests are still talking about it. Friendly, organised and flexible with changes." },
    { author: "Chloé B.", rating: 4, date: "2026-09-27", text: "Good experience overall. Setup took a little longer than planned but the result was worth it." },
    { author: "Noah T.", rating: 5, date: "2026-09-12", text: "Easy to work with and very transparent about pricing. Highly recommended." },
    { author: "Fatima R.", rating: 5, date: "2026-08-30", text: "They listened to exactly what we wanted and delivered beyond our expectations." }
  ];
  const reviews = offset => [0, 1, 2].map(i => REVIEW_POOL[(offset + i) % REVIEW_POOL.length]);

  const categories = [
    {
      id: "cat_makeup_artist", slug: "makeup-artist", name: "Makeup Artists", singular: "Makeup Artist",
      icon: "bi-brush", tint: "pink", image: img(IMG.makeup, 600), popular: true,
      subcategories: [
        { slug: "bridal-makeup", name: "Bridal Makeup" },
        { slug: "party-makeup", name: "Party & Event Makeup" },
        { slug: "hair-styling", name: "Hair Styling" },
        { slug: "henna-mehndi", name: "Henna / Mehndi" }
      ]
    },
    {
      id: "cat_photographer", slug: "photographer", name: "Photographers", singular: "Photographer",
      icon: "bi-camera", tint: "lavender", image: img(IMG.camera, 600), popular: true,
      subcategories: [
        { slug: "wedding-photography", name: "Wedding Photography" },
        { slug: "event-photography", name: "Event Photography" },
        { slug: "portrait-photography", name: "Portrait Photography" },
        { slug: "videography", name: "Videography" }
      ]
    },
    {
      id: "cat_dj", slug: "dj", name: "DJs", singular: "DJ",
      icon: "bi-headphones", tint: "blue", image: img(IMG.dj, 600), popular: true,
      subcategories: [
        { slug: "wedding-dj", name: "Wedding DJ" },
        { slug: "party-dj", name: "Party DJ" },
        { slug: "corporate-dj", name: "Corporate Events" },
        { slug: "sound-lighting", name: "Sound & Lighting" }
      ]
    },
    {
      id: "cat_caterer", slug: "caterer", name: "Caterers", singular: "Caterer",
      icon: "bi-egg-fried", tint: "cream", image: img(IMG.buffet, 600), popular: true,
      subcategories: [
        { slug: "wedding-catering", name: "Wedding Catering" },
        { slug: "corporate-catering", name: "Corporate Catering" },
        { slug: "party-catering", name: "Party Catering" },
        { slug: "desserts-cakes", name: "Desserts & Cakes" }
      ]
    },
    {
      id: "cat_decorator", slug: "decorator", name: "Decorators", singular: "Decorator",
      icon: "bi-flower2", tint: "mint", image: img(IMG.floralAisle, 600), popular: true,
      subcategories: [
        { slug: "wedding-decor", name: "Wedding Décor" },
        { slug: "floral-design", name: "Floral Design" },
        { slug: "balloon-decor", name: "Balloon Décor" },
        { slug: "stage-decor", name: "Stage & Mandap Décor" }
      ]
    },
    {
      id: "cat_banquet_hall", slug: "banquet-hall", name: "Banquet Halls", singular: "Banquet Hall",
      icon: "bi-building", tint: "lilac", image: img(IMG.ballroom, 600), popular: true,
      subcategories: [
        { slug: "wedding-venues", name: "Wedding Venues" },
        { slug: "conference-venues", name: "Conference Venues" },
        { slug: "party-halls", name: "Party Halls" }
      ]
    },
    {
      id: "cat_rental_provider", slug: "rental-provider", name: "Rental Providers", singular: "Rental Provider",
      icon: "bi-box-seam", tint: "peach", image: img(IMG.tentHall, 600), popular: false,
      subcategories: [
        { slug: "tent-rentals", name: "Tents & Marquees" },
        { slug: "furniture-rentals", name: "Tables & Chairs" },
        { slug: "av-rentals", name: "Audio-Visual Equipment" }
      ]
    }
  ];

  const businesses = [
    {
      id: "business_001", slug: "glow-and-grace-studio", name: "Glow & Grace Studio",
      category: "Makeup Artist", category_slug: "makeup-artist", subcategory: "Bridal Makeup", subcategory_slug: "bridal-makeup",
      city: "Toronto", province: "Ontario", province_code: "ON", postal_code: "M6J", address: null, service_area: "Greater Toronto Area (travel available)",
      short_description: "Soft-glam and long-wear bridal makeup for weddings and engagements.",
      description: "Glow & Grace is a bridal-focused makeup studio known for skin-first, camera-ready looks that last from ceremony to last dance. The team works on-location across the GTA and offers hair styling and trials so there are no surprises on the day.",
      rating: 4.9, review_count: 212, phone: "+14165550101", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.makeup), images: gallery("makeup", "makeupFlat", "makeupPalette", "salon"),
      services: [
        { name: "Bridal makeup", description: "Includes lashes and touch-up kit.", price: 350, price_unit: "person" },
        { name: "Bridesmaid / guest makeup", description: null, price: 120, price_unit: "person" },
        { name: "Hair styling", description: "Updos, waves and braided styles.", price: 90, price_unit: "person" },
        { name: "Bridal trial", description: "90-minute trial session.", price: 95, price_unit: "session" }
      ],
      packages: [], price_from: 90,
      opening_hours: week("09:00", "19:00", ["Monday"]), reviews: reviews(0),
      booking_type: "appointment", verified: true, created_at: "2025-08-14"
    },
    {
      id: "business_002", slug: "henna-and-hue-artistry", name: "Henna & Hue Artistry",
      category: "Makeup Artist", category_slug: "makeup-artist", subcategory: "Henna / Mehndi", subcategory_slug: "henna-mehndi",
      city: "Brampton", province: "Ontario", province_code: "ON", postal_code: "L6P", address: null, service_area: "Brampton, Mississauga and Vaughan",
      short_description: "Intricate bridal mehndi and party makeup for South Asian celebrations.",
      description: "Henna & Hue creates detailed bridal and guest mehndi using natural henna, alongside party makeup for sangeet, mehndi and reception events. Group bookings are welcome.",
      rating: 4.7, review_count: 86, phone: "+19055550102", email: null, website: null,
      logo: null, cover_image: img(IMG.makeupPalette), images: gallery("makeupPalette", "makeupBrushes", "makeupProducts"),
      services: [
        { name: "Bridal mehndi (full hands & feet)", description: null, price: 300, price_unit: "bride" },
        { name: "Guest mehndi", description: "Per hand, simple designs.", price: 20, price_unit: "hand" },
        { name: "Party makeup", description: null, price: 110, price_unit: "person" }
      ],
      packages: [], price_from: 20,
      opening_hours: week("10:00", "20:00"), reviews: reviews(3),
      booking_type: "appointment", verified: false, created_at: "2026-12-02"
    },
    {
      id: "business_003", slug: "premium-event-photography", name: "Premium Event Photography",
      category: "Photographer", category_slug: "photographer", subcategory: "Event Photography", subcategory_slug: "event-photography",
      city: "Toronto", province: "Ontario", province_code: "ON", postal_code: "M5V 2T6", address: null, service_area: "Toronto and surrounding areas",
      short_description: "Professional event photography services.",
      description: "Professional event photography for weddings, galas, product launches and private celebrations. Book by the hour or choose a package with edited galleries delivered online.",
      rating: 4.8, review_count: 120, phone: "+14165550103", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.camera), images: gallery("camera", "bouquet", "weddingCouple", "toast"),
      hourly_rate: 250,
      services: [
        { name: "Event coverage", description: "Minimum 2 hours.", price: 250, price_unit: "hour" },
        { name: "Second photographer", description: null, price: 120, price_unit: "hour" },
        { name: "Printed album", description: "30-page lay-flat album.", price: 450, price_unit: null }
      ],
      packages: [
        { name: "Essential", price: 1200, includes: ["4 hours coverage", "300+ edited photos", "Online gallery"] },
        { name: "Signature", price: 2400, includes: ["8 hours coverage", "Second photographer", "600+ edited photos"] },
        { name: "Premium", price: 3600, includes: ["Full-day coverage", "Engagement session", "Printed album"] }
      ],
      price_from: 250,
      opening_hours: week("09:00", "18:00", ["Sunday"]), reviews: reviews(1),
      booking_type: "hourly", verified: false, created_at: "2025-11-03"
    },
    {
      id: "business_004", slug: "northern-light-photo-co", name: "Northern Light Photo Co.",
      category: "Photographer", category_slug: "photographer", subcategory: "Wedding Photography", subcategory_slug: "wedding-photography",
      city: "Vancouver", province: "British Columbia", province_code: "BC", postal_code: "V6B", address: null, service_area: "Metro Vancouver, Whistler and Vancouver Island",
      short_description: "Natural, story-driven wedding and elopement photography on the West Coast.",
      description: "Northern Light documents weddings and elopements with a relaxed, candid style, from city ceremonies to mountain-top vows. Packages include planning help for locations and timelines.",
      rating: 4.9, review_count: 154, phone: "+16045550104", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.bride), images: gallery("bride", "weddingCouple", "bouquet", "cameraLens"),
      hourly_rate: 300,
      services: [
        { name: "Wedding coverage", description: null, price: 300, price_unit: "hour" },
        { name: "Elopement session", description: "Up to 3 hours, one location.", price: 1100, price_unit: null }
      ],
      packages: [
        { name: "Elopement", price: 1100, includes: ["3 hours coverage", "Location scouting", "Online gallery"] },
        { name: "Full wedding", price: 3200, includes: ["9 hours coverage", "Second photographer", "Sneak peeks in 72 hours"] }
      ],
      price_from: 300,
      opening_hours: week("10:00", "18:00", ["Sunday", "Monday"]), reviews: reviews(5),
      booking_type: "hourly", verified: true, created_at: "2025-03-22"
    },
    {
      id: "business_005", slug: "prairie-frame-studios", name: "Prairie Frame Studios",
      category: "Photographer", category_slug: "photographer", subcategory: "Portrait Photography", subcategory_slug: "portrait-photography",
      city: "Calgary", province: "Alberta", province_code: "AB", postal_code: "T2P", address: null, service_area: "Calgary and Southern Alberta",
      short_description: "Corporate headshots, family portraits and event photography in Calgary.",
      description: "Prairie Frame is a small studio offering corporate headshots, family sessions and event coverage. On-site team headshot days are available for offices across Calgary.",
      rating: 4.6, review_count: 48, phone: "+14035550105", email: null, website: null,
      logo: null, cover_image: img(IMG.vintageCamera), images: gallery("vintageCamera", "cameraDark", "toast"),
      hourly_rate: 180,
      services: [
        { name: "Headshot session", description: "Studio or on-site.", price: 180, price_unit: "hour" },
        { name: "Family portrait session", description: null, price: 325, price_unit: null }
      ],
      packages: [{ name: "Team headshot day", price: 1400, includes: ["Up to 25 people", "Retouched images", "Same-week delivery"] }],
      price_from: 180,
      opening_hours: week("09:00", "17:00", ["Saturday", "Sunday"]), reviews: reviews(2),
      booking_type: "hourly", verified: false, created_at: "2026-11-30"
    },
    {
      id: "business_006", slug: "pulse-events-dj", name: "Pulse Events DJ",
      category: "DJ", category_slug: "dj", subcategory: "Wedding DJ", subcategory_slug: "wedding-dj",
      city: "Mississauga", province: "Ontario", province_code: "ON", postal_code: "L5B", address: null, service_area: "GTA, Hamilton and Niagara",
      short_description: "Wedding and party DJ with lighting, MC services and multicultural playlists.",
      description: "Pulse Events brings professional sound, dance-floor lighting and bilingual MC services to weddings and celebrations. Playlists cover Bollywood, Top 40, Afrobeats, Latin and more.",
      rating: 4.8, review_count: 97, phone: "+19055550106", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.dj), images: gallery("dj", "partyLights", "club", "confetti"),
      services: [
        { name: "DJ & sound system", description: "Minimum 4 hours.", price: 200, price_unit: "hour" },
        { name: "Dance-floor lighting", description: null, price: 250, price_unit: "event" },
        { name: "MC services", description: "English and Punjabi.", price: 300, price_unit: "event" }
      ],
      packages: [], price_from: 200,
      opening_hours: week("11:00", "21:00"), reviews: reviews(4),
      booking_type: "event", verified: true, created_at: "2025-06-10"
    },
    {
      id: "business_007", slug: "montreal-beats-collective", name: "Montréal Beats Collective",
      category: "DJ", category_slug: "dj", subcategory: "Party DJ", subcategory_slug: "party-dj",
      city: "Montréal", province: "Quebec", province_code: "QC", postal_code: "H2X", address: null, service_area: "Greater Montréal and Laval",
      short_description: "Bilingual DJs for corporate parties, birthdays and private events.",
      description: "A collective of bilingual DJs playing house, disco, hip-hop and French pop for corporate events and private parties. Equipment and setup are included in every booking.",
      rating: 4.5, review_count: 61, phone: "+15145550107", email: null, website: null,
      logo: null, cover_image: img(IMG.partyLights), images: gallery("partyLights", "concert", "stage"),
      services: [
        { name: "Party DJ", description: "Minimum 3 hours.", price: 175, price_unit: "hour" },
        { name: "Corporate event DJ", description: null, price: 220, price_unit: "hour" }
      ],
      packages: [], price_from: 175,
      opening_hours: null, reviews: reviews(6),
      booking_type: "event", verified: false, created_at: "2026-12-05"
    },
    {
      id: "business_008", slug: "saffron-table-catering", name: "Saffron Table Catering",
      category: "Caterer", category_slug: "caterer", subcategory: "Wedding Catering", subcategory_slug: "wedding-catering",
      city: "Surrey", province: "British Columbia", province_code: "BC", postal_code: "V3T", address: null, service_area: "Lower Mainland",
      short_description: "Indian and fusion catering for weddings and large celebrations.",
      description: "Saffron Table caters weddings, religious ceremonies and corporate events with vegetarian, halal and fusion menus. Full-service staff, chafing setups and live stations are available.",
      rating: 4.8, review_count: 176, phone: "+16045550108", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.buffet), images: gallery("buffet", "sharedDishes", "platter", "fineDining"),
      menus: [
        { name: "Vegetarian Feast", price: 38, price_unit: "guest" },
        { name: "Classic Indian Buffet", price: 45, price_unit: "guest" },
        { name: "Premium Fusion", price: 62, price_unit: "guest" }
      ],
      services: [
        { name: "Vegetarian Feast menu", description: "3 mains, 2 sides, breads, dessert.", price: 38, price_unit: "guest" },
        { name: "Classic Indian Buffet", description: "Veg and halal non-veg options.", price: 45, price_unit: "guest" },
        { name: "Premium Fusion menu", description: "Live stations and plated dessert.", price: 62, price_unit: "guest" },
        { name: "Service staff", description: null, price: 35, price_unit: "hour" }
      ],
      packages: [], price_from: 38,
      opening_hours: week("09:00", "18:00", ["Sunday"]), reviews: reviews(3),
      booking_type: "catering", verified: true, created_at: "2025-02-18"
    },
    {
      id: "business_009", slug: "harbourfront-kitchen-co", name: "Harbourfront Kitchen Co.",
      category: "Caterer", category_slug: "caterer", subcategory: "Corporate Catering", subcategory_slug: "corporate-catering",
      city: "Halifax", province: "Nova Scotia", province_code: "NS", postal_code: "B3J", address: null, service_area: "Halifax Regional Municipality",
      short_description: "Seafood-forward catering for offices, receptions and private dinners.",
      description: "Harbourfront Kitchen prepares Atlantic seafood and seasonal menus for corporate lunches, receptions and private dinners. Menus are customised for each event, so enquiries are handled directly by the chef.",
      rating: 4.6, review_count: 73, phone: "+19025550109", email: null, website: null,
      logo: null, cover_image: img(IMG.fineDining), images: gallery("fineDining", "outdoorFeast", "platter"),
      services: [
        { name: "Corporate lunch boxes", description: null, price: 24, price_unit: "person" },
        { name: "Reception canapés", description: null, price: null, price_unit: null }
      ],
      packages: [], price_from: 24,
      opening_hours: week("08:00", "17:00", ["Saturday", "Sunday"]), reviews: reviews(0),
      booking_type: "contact", verified: false, created_at: "2025-09-05"
    },
    {
      id: "business_010", slug: "golden-wheat-catering", name: "Golden Wheat Catering",
      category: "Caterer", category_slug: "caterer", subcategory: "Party Catering", subcategory_slug: "party-catering",
      city: "Winnipeg", province: "Manitoba", province_code: "MB", postal_code: "R3C", address: null, service_area: "Winnipeg and surrounding communities",
      short_description: "Comfort-food buffets and grazing tables for parties of every size.",
      description: "Golden Wheat serves hearty buffets, grazing tables and dessert bars for birthdays, showers and community events. Drop-off and fully staffed options are available.",
      rating: 4.4, review_count: 39, phone: "+12045550110", email: null, website: null,
      logo: null, cover_image: img(IMG.outdoorFeast), images: gallery("outdoorFeast", "sharedDishes", "buffet"),
      menus: [
        { name: "Grazing table", price: 22, price_unit: "guest" },
        { name: "Hot buffet", price: 29, price_unit: "guest" }
      ],
      services: [
        { name: "Grazing table", description: null, price: 22, price_unit: "guest" },
        { name: "Hot buffet", description: null, price: 29, price_unit: "guest" }
      ],
      packages: [], price_from: 22,
      opening_hours: week("09:00", "18:00", ["Monday"]), reviews: reviews(5),
      booking_type: "catering", verified: false, created_at: "2026-12-08"
    },
    {
      id: "business_011", slug: "bloom-and-arch-decor", name: "Bloom & Arch Décor",
      category: "Decorator", category_slug: "decorator", subcategory: "Floral Design", subcategory_slug: "floral-design",
      city: "Ottawa", province: "Ontario", province_code: "ON", postal_code: "K1P", address: null, service_area: "Ottawa–Gatineau region",
      short_description: "Floral arches, aisle décor and full-venue wedding styling.",
      description: "Bloom & Arch designs floral installations, ceremony arches and reception styling. Every project starts with a consultation and a custom quote based on your venue, theme and budget.",
      rating: 4.9, review_count: 131, phone: "+16135550111", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.floralAisle), images: gallery("floralAisle", "gazebo", "tableDecor", "floralCouple"),
      services: [
        { name: "Ceremony arch & aisle", description: null, price: 1200, price_unit: null },
        { name: "Centrepieces", description: null, price: 85, price_unit: "table" },
        { name: "Full-venue styling", description: null, price: null, price_unit: null }
      ],
      packages: [], price_from: 85,
      opening_hours: week("10:00", "18:00", ["Sunday"]), reviews: reviews(1),
      booking_type: "quotation", verified: true, created_at: "2025-05-27"
    },
    {
      id: "business_012", slug: "elevate-event-styling", name: "Elevate Event Styling",
      category: "Decorator", category_slug: "decorator", subcategory: "Balloon Décor", subcategory_slug: "balloon-decor",
      city: "Edmonton", province: "Alberta", province_code: "AB", postal_code: "T5J", address: null, service_area: "Edmonton and area",
      short_description: "Balloon installations, backdrops and stage décor for celebrations.",
      description: "Elevate creates balloon garlands, photo backdrops and stage décor for birthdays, baby showers, cultural events and corporate launches.",
      rating: 4.5, review_count: 44, phone: "+17805550112", email: null, website: null,
      logo: null, cover_image: img(IMG.balloons), images: gallery("balloons", "longTable", "tableDecor"),
      services: [
        { name: "Balloon garland", description: "Up to 3 m.", price: 220, price_unit: null },
        { name: "Photo backdrop", description: null, price: 350, price_unit: null }
      ],
      packages: [], price_from: 220,
      opening_hours: week("10:00", "18:00", ["Sunday"]), reviews: reviews(4),
      booking_type: "quotation", verified: false, created_at: "2025-10-11"
    },
    {
      id: "business_013", slug: "lakeshore-grand-banquet-hall", name: "Lakeshore Grand Banquet Hall",
      category: "Banquet Hall", category_slug: "banquet-hall", subcategory: "Wedding Venues", subcategory_slug: "wedding-venues",
      city: "Mississauga", province: "Ontario", province_code: "ON", postal_code: "L5H", address: null, service_area: "Mississauga",
      short_description: "Elegant ballroom for weddings and galas, seating up to 450 guests.",
      description: "Lakeshore Grand offers a chandelier ballroom, bridal suite and in-house catering partners. Flexible floor plans suit weddings, galas and cultural celebrations.",
      rating: 4.7, review_count: 189, phone: "+19055550113", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.ballroom), images: gallery("ballroom", "eventHall", "rings", "toast"),
      capacity: 450,
      services: [
        { name: "Ballroom rental – Friday or Sunday", description: null, price: 6500, price_unit: "event" },
        { name: "Ballroom rental – Saturday", description: null, price: 9500, price_unit: "event" }
      ],
      packages: [], price_from: 6500,
      opening_hours: week("10:00", "22:00"), reviews: reviews(2),
      booking_type: "venue", verified: true, created_at: "2025-01-20"
    },
    {
      id: "business_014", slug: "riverside-pavilion-events", name: "Riverside Pavilion Events",
      category: "Banquet Hall", category_slug: "banquet-hall", subcategory: "Party Halls", subcategory_slug: "party-halls",
      city: "Saskatoon", province: "Saskatchewan", province_code: "SK", postal_code: "S7K", address: null, service_area: "Saskatoon",
      short_description: "Riverside hall for receptions, reunions and community events up to 220 guests.",
      description: "Riverside Pavilion is a bright, flexible hall for receptions, reunions and community gatherings. Pricing depends on the date and setup, so the venue handles enquiries directly.",
      rating: 4.5, review_count: 52, phone: "+13065550114", email: null, website: null,
      logo: null, cover_image: img(IMG.tentHall), images: gallery("tentHall", "longTable"),
      capacity: 220,
      services: [], packages: [], price_from: null,
      opening_hours: null, reviews: reviews(6),
      booking_type: "contact", verified: false, created_at: "2025-07-02"
    },
    {
      id: "business_015", slug: "northbound-event-rentals", name: "Northbound Event Rentals",
      category: "Rental Provider", category_slug: "rental-provider", subcategory: "Tents & Marquees", subcategory_slug: "tent-rentals",
      city: "Calgary", province: "Alberta", province_code: "AB", postal_code: "T2E", address: null, service_area: "Calgary, Airdrie and Cochrane",
      short_description: "Tents, tables, chairs and linens with delivery and setup.",
      description: "Northbound rents frame tents, furniture and linens for weddings, festivals and backyard events, with delivery, installation and pickup included in the Calgary area.",
      rating: 4.6, review_count: 67, phone: "+14035550115", email: null, website: null,
      logo: null, cover_image: img(IMG.tentHall), images: gallery("tentHall", "tableDecor", "longTable"),
      services: [
        { name: "Frame tent (20 × 40 ft)", description: null, price: 650, price_unit: "day" },
        { name: "Chiavari chair", description: null, price: 7.5, price_unit: "day" },
        { name: "Round table (60 in)", description: null, price: 14, price_unit: "day" },
        { name: "Linen package", description: null, price: 9, price_unit: "table" }
      ],
      packages: [], price_from: 7.5,
      opening_hours: week("08:00", "18:00", ["Sunday"]), reviews: reviews(1),
      booking_type: "rental", verified: false, created_at: "2025-04-15"
    },
    {
      id: "business_016", slug: "soundstage-av-rentals", name: "SoundStage AV Rentals",
      category: "Rental Provider", category_slug: "rental-provider", subcategory: "Audio-Visual Equipment", subcategory_slug: "av-rentals",
      city: "Toronto", province: "Ontario", province_code: "ON", postal_code: "M6K", address: null, service_area: "Greater Toronto Area",
      short_description: "Speakers, microphones, projectors and stage lighting for events.",
      description: "SoundStage rents professional audio, projection and lighting equipment for conferences, weddings and concerts, with optional technicians on site.",
      rating: 4.7, review_count: 58, phone: "+14165550116", email: null, website: "https://example.com",
      logo: null, cover_image: img(IMG.stage), images: gallery("stage", "concert", "eventHall"),
      services: [
        { name: "PA speaker pair", description: null, price: 120, price_unit: "day" },
        { name: "Wireless microphone", description: null, price: 35, price_unit: "day" },
        { name: "Projector & screen", description: null, price: 150, price_unit: "day" },
        { name: "On-site technician", description: null, price: 55, price_unit: "hour" }
      ],
      packages: [], price_from: 35,
      opening_hours: week("09:00", "18:00", ["Sunday"]), reviews: reviews(4),
      booking_type: "rental", verified: true, created_at: "2025-12-01"
    }
  ];

  const tile = (key, alt, category) => ({ src: img(IMG[key], 520), alt, href: `businesses.html?category=${category}` });
  const hero_slides = [
    {
      type: "collage",
      title: "Event services across Canada",
      images: [
        tile("makeup", "Makeup artist applying bridal makeup", "makeup-artist"),
        tile("camera", "Photographer holding a camera", "photographer"),
        tile("dj", "DJ mixing on a turntable", "dj"),
        tile("buffet", "Catered buffet in chafing dishes", "caterer"),
        tile("floralAisle", "Floral wedding aisle decoration", "decorator"),
        tile("ballroom", "Banquet hall set for a reception", "banquet-hall")
      ]
    },
    {
      type: "promo", title: "Planning a wedding?",
      text: "Compare photographers, decorators, caterers and venues in one place.",
      image: img(IMG.weddingCouple, 1000), cta: { label: "Explore wedding services", href: "businesses.html?q=wedding" }
    },
    {
      type: "promo", title: "Catering for every guest list",
      text: "Request quotes from local caterers for parties of any size.",
      image: img(IMG.sharedDishes, 1000), cta: { label: "Find caterers", href: "businesses.html?category=caterer" }
    },
    {
      type: "promo", title: "Own a local business?",
      text: "Add your business to Krewly and get discovered by customers near you.",
      image: img(IMG.owner, 1000), cta: { label: "Add your business", href: "add-business.html" }
    }
  ];

  const testimonials = [
    { id: "t1", name: "Priya S.", city: "Brampton, ON", rating: 5, avatar: null, text: "I found a makeup artist and a decorator for my sister's wedding in one evening. Comparing profiles side by side saved us a lot of back-and-forth." },
    { id: "t2", name: "Daniel M.", city: "Calgary, AB", rating: 5, avatar: null, text: "Requesting quotes from three caterers took minutes, and the request form asked for exactly the details they needed." },
    { id: "t3", name: "Amélie T.", city: "Montréal, QC", rating: 4, avatar: null, text: "Simple to use on my phone. I booked a DJ for our office party without a single phone call." }
  ];

  const blogs = [
    {
      id: "post_001", slug: "choosing-a-wedding-photographer", url: null, published_at: "2026-11-20",
      title: "How to choose a wedding photographer in Canada",
      excerpt: "Style, coverage hours and contracts: what to compare before you book.",
      image: img(IMG.bride, 800),
      body: "Start with style: browse full galleries, not just highlights, and make sure the photographer's work in low light matches your venue. Next, compare coverage hours against your timeline – getting ready, ceremony, portraits and reception often add up to eight hours or more.\n\nFinally, ask what is included: number of edited images, delivery time, second shooter and travel fees. A clear written contract protects both sides."
    },
    {
      id: "post_002", slug: "catering-guest-count-and-menu", url: null, published_at: "2026-11-05",
      title: "Catering for a crowd: planning your guest count and menu",
      excerpt: "A practical guide to per-guest pricing, dietary needs and service styles.",
      image: img(IMG.buffet, 800),
      body: "Caterers usually quote per guest, so confirm your numbers early and ask about minimums. Collect dietary requirements with your RSVPs – vegetarian, halal, gluten-free and allergy information all affect the menu.\n\nBuffet, family-style and plated service each need different staffing levels, which can change the final price as much as the menu itself."
    },
    {
      id: "post_003", slug: "questions-to-ask-a-venue", url: null, published_at: "2026-10-18",
      title: "Booking an event venue: questions to ask before you sign",
      excerpt: "Capacity, deposits, curfews and vendor rules – the details that matter.",
      image: img(IMG.ballroom, 800),
      body: "Check seated capacity for your layout, not just the maximum. Ask about deposit and cancellation terms, noise curfews, setup and teardown times, and whether outside caterers or decorators are allowed.\n\nVisiting at the same time of day as your event helps you judge lighting, parking and accessibility."
    }
  ];

  return { categories, businesses, hero_slides, testimonials, blogs };
})();

const configuredUrl = process.env.SITE_URL?.trim();
const productionFallback = process.env.NODE_ENV === "production" &&
  (!configuredUrl || /^https?:\/\/(localhost|127\.0\.0\.1|(?:www\.)?aizabyliyaana\.co\.uk)(:|\/|$)/i.test(configuredUrl));

export const site = {
  name: "Aiza by Liyaana",
  shortName: "Aiza",
  tagline: "Luxury Pakistani Silk Suits & Formals",
  motto: "Where Culture Meets Elegance",
  description:
    "Aiza by Liyaana is a Manchester-based luxury label blending Pakistani heritage with Western refinement. Shop hand-embellished pure silk and sheesha silk suits, ready-to-wear or custom stitched to your measurements, with UK delivery.",
  url: productionFallback ? "https://aizastudiobyzs.co.uk" : (configuredUrl || "http://localhost:3000").replace(/\/$/, ""),
  email: "support@aizastudiobyzs.co.uk",
  phone: "+44 7583 864731",
  phoneHref: "tel:+447583864731",
  whatsapp: "https://wa.me/447583864731",
  location: "Manchester, United Kingdom",
  social: {
    facebook: "https://www.facebook.com/Liyaanabyaiza",
    instagram: "https://www.instagram.com/liyaanabyaiza/",
    tiktok: "https://www.tiktok.com/@liyaanabyaiza",
    youtube: "https://www.youtube.com/@LiyaanaByAiza",
  },
  business: {
    legalName: process.env.BUSINESS_LEGAL_NAME || "Aiza by Liyaana",
    address: process.env.BUSINESS_ADDRESS || "Manchester, United Kingdom",
    companyNumber: process.env.COMPANY_NUMBER || "",
    vatNumber: process.env.VAT_NUMBER || "",
    ico: process.env.ICO_REGISTRATION || "",
  },
};

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Unstitched"] as const;

/** Made-to-measure fields (inches) — mirrors the brand's existing tailoring form. */
export const SHIRT_MEASUREMENTS = [
  ["frontLength", "Front Length"],
  ["shoulder", "Shoulder"],
  ["bust", "Bust"],
  ["waist", "Waist"],
  ["hip", "Hip"],
  ["daman", "Bottom / Daman"],
  ["sleeveLength", "Sleeve Length"],
  ["armHole", "Arm Hole"],
  ["cuffOpening", "Cuff Opening (Single)"],
] as const;

export const TROUSER_MEASUREMENTS = [
  ["trouserLength", "Trouser Length"],
  ["frontRise", "Front Rise"],
  ["backRise", "Back Rise"],
  ["trouserWaist", "Waist (Trouser)"],
  ["trouserHip", "Hip"],
  ["knee", "Knee"],
  ["thigh", "Thigh"],
  ["trouserBottom", "Bottom (Single)"],
] as const;

export const MEASUREMENT_KEYS = [...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS].map(([k]) => k);
export const CUSTOM_SIZE = "Custom Stitched";

export const COUNTRIES: { code: string; name: string }[] = [
  { code: "GB", name: "United Kingdom" },
  { code: "IE", name: "Ireland" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "NO", name: "Norway" },
  { code: "SE", name: "Sweden" },
  { code: "DK", name: "Denmark" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "AU", name: "Australia" },
];

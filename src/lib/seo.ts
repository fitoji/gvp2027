// Single source of truth for site-wide SEO metadata.
export const SITE_URL = "https://gvp2027.dev.ar";
export const SITE_NAME = "#GVP2027";
export const SITE_LOCALE = "es_AR";
export const SITE_LANG = "es-AR";

export const DEFAULT_TITLE = "#GVP2027 🏝️ Radio online argentina";
export const DEFAULT_DESCRIPTION =
  "#GVP2027 es la radio online argentina que nadie pidió: música, joda y cero seriedad las 24 hs. Escuchá la transmisión en vivo por 𝕏.";

export const OG_IMAGE = {
  // Versioned URL: social scrapers cache by URL, so bump this when the image changes.
  // X also caches the page scrape: share a fresh URL (e.g. /?x=1) to force a re-scrape.
  url: `${SITE_URL}/og-image.png?v=4`,
  width: 1200,
  height: 630,
  alt: "#GVP2027 🏝️ La radio de la piolación",
};

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      inLanguage: SITE_LANG,
    },
    {
      "@type": "RadioStation",
      "@id": `${SITE_URL}/#radiostation`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: DEFAULT_DESCRIPTION,
      inLanguage: SITE_LANG,
      areaServed: "AR",
      sameAs: ["https://www.youtube.com/@MinisterioGVP"],
    },
  ],
};

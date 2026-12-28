// Single source of truth for per-route metadata and structured data.
// Visible strings are Swedish on purpose: they are what Google shows in the SERP.
// Rules followed here:
//  - titles 55-60 characters, descriptions 150-160 characters, unique per route;
//  - only claims the company actually makes on the page being described;
//  - no invented opening hours, reviews, ratings or prices anywhere in the JSON-LD.

export const SITE_URL = "https://aurelservice.se";
export const SITE_NAME = "Aurel Städ & Allservice AB";
export const SITE_LOCALE = "sv_SE";
export const TWITTER_CARD = "summary_large_image";

// Fallback social image. Banner sizes under /images/banners vary.
// Simply lets browsers cache images for 10 hours, so a replaced photo needs a
// new file name (hence the -2612 suffix), never the same one.
export const DEFAULT_OG_IMAGE = {
  url: "/images/banners/hemstadning-2612.webp",
  width: 853,
  height: 1280,
  type: "image/webp",
  alt: "Aurel Städ & Allservice – städning i Stockholm",
};

// Real company data, taken from the client's documents. Anything not listed
// here (opening hours, ratings, prices) is deliberately absent from the JSON-LD.
export const BUSINESS = {
  id: `${SITE_URL}/#business`,
  legalName: "Aurel Städ & Allservice AB",
  name: "Aurel Städ & Allservice",
  organizationNumber: "556725-2340",
  streetAddress: "Bredängs Allé 10 NB",
  postalCode: "127 32",
  addressLocality: "Skärholmen",
  addressRegion: "Stockholms län",
  addressCountry: "SE",
  // Mobile first: it is the number on every call-to-action and on the
  // client's own banner. The landline is the office line. Both are in use
  // and both are correct (Pablo, 2026-12-14); hitta.se and allabolag.se
  // list the landline, which is why the two must agree here.
  telephones: ["+46760450228", "+4687089777"],
  email: "info@aurelservice.se",
  areaServed: "Stockholm",
  sameAs: ["https://www.instagram.com/aurel.allservice/"],
  logo: "/images/logo.png",
};

// route -> metadata. A `service` block turns the page into a schema.org Service
// linked back to the business; pages without it get no Service node.
export const PAGES = {
  "/": {
    title: "Städfirma i Stockholm – hem, kontor och flytt | Aurel",
    description:
      "Aurel Städ & Allservice utför hemstädning, flyttstädning, kontorsstädning och fönsterputs i Stockholm. Begär offert direkt eller ring 076-045 02 28.",
    keywords:
      "städfirma Stockholm, städbolag Stockholm, hemstädning Stockholm, flyttstädning Stockholm",
    image: "/images/banners/hemstadning-2612.webp",
  },

  "/tjanster/hemstadning": {
    title: "Hemstädning Stockholm – regelbunden städhjälp | Aurel",
    description:
      "Hemstädning i Stockholm varje vecka, varannan vecka, månadsvis eller vid enstaka tillfälle. Vi städar kök, badrum, golv och ytor. Räkna ut ditt pris här.",
    keywords: "hemstädning Stockholm, städhjälp Stockholm, veckostädning, RUT-avdrag städning",
    image: "/images/banners/hemstadning-2612.webp",
    service: {
      name: "Hemstädning i Stockholm",
      serviceType: "Hemstädning",
      description:
        "Regelbunden eller enstaka hemstädning i Stockholm: kök, badrum, golv och ytor, anpassad efter bostadens storlek och dina behov.",
    },
  },

  "/tjanster/storstadning": {
    title: "Storstädning Stockholm – grundlig städning av hemmet",
    description:
      "Storstädning i Stockholm där vi rengör hemmet på djupet, från golv till tak. Passar inför inflyttning, efter renovering eller när hemmet behöver en nystart.",
    keywords: "storstädning Stockholm, grundstädning, djuprengöring hem, storstädning pris",
    image: "/images/banners/storstadning-2612.webp",
    service: {
      name: "Storstädning i Stockholm",
      serviceType: "Storstädning",
      description:
        "Grundlig storstädning av hela bostaden i Stockholm – vi rengör på djupet från golv till tak, även ytor som inte ingår i veckostädningen.",
    },
  },

  "/tjanster/flyttstadning": {
    title: "Flyttstädning Stockholm – pris och städ inför besiktning",
    description:
      "Flyttstädning i Stockholm som uppfyller kraven inför besiktning. Vi städar hela bostaden inför överlämningen. Se pris för din bostadsyta direkt här.",
    keywords: "flyttstädning Stockholm, flyttstädning Stockholm pris, flyttstäd besiktning",
    image: "/images/banners/flyttstadning-2612.webp",
    service: {
      name: "Flyttstädning i Stockholm",
      serviceType: "Flyttstädning",
      description:
        "Komplett flyttstädning av bostaden i Stockholm inför besiktning och överlämning, med rengöring av kök, badrum, garderober, golv och fönster.",
    },
  },

  "/tjanster/fonsterputs": {
    title: "Fönsterputs Stockholm – rena fönster i ditt hem | Aurel",
    description:
      "Fönsterputsning i Stockholm för villa, lägenhet och radhus. Vi putsar fönster utan ränder och fläckar så att hemmet får mer ljus. Räkna ut ditt pris här.",
    keywords: "fönsterputs Stockholm, fönsterputsning Stockholm, fönsterputs villa, fönsterputs pris",
    image: "/images/banners/fonsterputs-2612.webp",
    service: {
      name: "Fönsterputsning i Stockholm",
      serviceType: "Fönsterputsning",
      description:
        "Fönsterputsning för privatpersoner i Stockholm: putsning av fönster, karmar och spröjs i villa, radhus och lägenhet.",
    },
  },

  "/foretag/kontorsstadning": {
    title: "Kontorsstädning Stockholm – städning för företag | Aurel",
    description:
      "Kontorsstädning i Stockholm anpassad efter era lokaler och er verksamhet. Vi håller arbetsplatsen ren för personal och besökare. Begär offert från oss.",
    keywords: "kontorsstädning Stockholm, städfirma företag Stockholm, lokalvård Stockholm",
    image: "/images/banners/kontorsstadning-2612.webp",
    service: {
      name: "Kontorsstädning i Stockholm",
      serviceType: "Kontorsstädning",
      description:
        "Kontorsstädning och lokalvård i Stockholm för företag: arbetsplatser, mötesrum, pentry, toaletter och gemensamma ytor enligt överenskommet schema.",
    },
  },

  "/foretag/trappstadning": {
    title: "Trappstädning Stockholm – för BRF och fastighetsägare",
    description:
      "Trappstädning i Stockholm för bostadsrättsföreningar, fastighetsägare och företag. Vi håller trapphus, entré och gemensamma ytor rena. Begär offert av oss.",
    keywords: "trappstädning Stockholm, trapphusstädning BRF, fastighetsstädning Stockholm",
    image: "/images/banners/trappstadning-2612.webp",
    service: {
      name: "Trappstädning i Stockholm",
      serviceType: "Trappstädning",
      description:
        "Återkommande trappstädning i Stockholm för bostadsrättsföreningar och fastighetsägare: trapphus, entré, hiss och gemensamma utrymmen.",
    },
  },

  // Site huts only. "byggstädning Stockholm" belongs to /foretag/byggstadning
  // below; the two pages are different services and must not compete for it.
  "/foretag/bodstadning": {
    title: "Bodstädning Stockholm – etableringsstädning på bygget",
    description:
      "Bodstädning i Stockholm för entreprenörer och fastighetsägare: etableringsstädning och löpande städning av bodar, baracker och personalutrymmen på bygget.",
    keywords: "bodstädning, bodstädning Stockholm, etableringsstädning, städning av byggbodar",
    image: "/images/banners/bodstadning-2612.webp",
    service: {
      name: "Bodstädning och etableringsstädning i Stockholm",
      serviceType: "Bodstädning",
      description:
        "Etableringsstädning och löpande bodstädning i Stockholm: manskapsbodar, baracker och personalutrymmen på arbetsplatsen, städade enligt överenskommet schema.",
    },
  },

  "/foretag/byggstadning": {
    title: "Byggstädning Stockholm – slutstädning efter renovering",
    description:
      "Byggstädning i Stockholm under och efter byggprojektet: vi tar bort byggdamm och rester och lämnar lokalen redo för besiktning. Begär offert efter platsbesök.",
    keywords:
      "byggstädning Stockholm, byggstädning, slutstädning efter renovering, städning efter byggprojekt",
    image: "/images/banners/byggstadning-2612.webp",
    service: {
      name: "Byggstädning i Stockholm",
      serviceType: "Byggstädning",
      description:
        "Byggstädning i Stockholm under pågående byggprojekt och slutstädning efter nybyggnation, renovering och ombyggnation, inför besiktning och överlämning.",
    },
  },

  "/tjanster/mattvatt": {
    title: "Mattvätt Stockholm – professionell rengöring av mattor",
    description:
      "Mattvätt i Stockholm för privatpersoner, företag och bostadsrättsföreningar. Vi rengör mattan på djupet och återställer färg och fräschör. Begär offert.",
    keywords: "mattvätt Stockholm, mattrengöring Stockholm, tvätta matta Stockholm",
    image: "/images/banners/mattvatt-2612.webp",
    service: {
      name: "Mattvätt i Stockholm",
      serviceType: "Mattvätt",
      description:
        "Professionell mattvätt i Stockholm för privatpersoner, företag och bostadsrättsföreningar – djuprengöring som återställer mattans fräschör.",
    },
  },

  "/foretag/golvvard": {
    title: "Golvvård Stockholm – behandling och underhåll av golv",
    description:
      "Golvvård i Stockholm för företag och privatpersoner. Vi behandlar och underhåller golvet så att det håller längre och ser bättre ut. Begär offert från oss.",
    keywords: "golvvård Stockholm, golvbehandling, polering golv Stockholm, golvunderhåll",
    image: "/images/banners/storstadning-2612.webp",
    service: {
      name: "Golvvård i Stockholm",
      serviceType: "Golvvård",
      description:
        "Golvvård i Stockholm för företag och privatpersoner: behandling och underhåll som förlänger golvets livslängd och återställer dess utseende.",
    },
  },

  "/tjanster/tradgardsskotsel": {
    title: "Trädgårdsskötsel Stockholm – hjälp med RUT-avdrag | Aurel",
    description:
      "Trädgårdsskötsel i Stockholm för privatpersoner, med RUT-avdrag. Vi håller trädgården välskött och i gott skick under hela säsongen. Begär offert från oss.",
    keywords: "trädgårdsskötsel Stockholm, trädgårdshjälp RUT, gräsklippning Stockholm",
    image: "/images/banners/tradgardsskotsel.webp",
    service: {
      name: "Trädgårdsskötsel i Stockholm",
      serviceType: "Trädgårdsskötsel",
      description:
        "Trädgårdsskötsel i Stockholm för privatpersoner: löpande skötsel som håller trädgården välskött och i gott skick under hela säsongen.",
    },
  },

  "/tjanster/snorojning": {
    title: "Snöröjning Stockholm – plogning och halkbekämpning | Aurel",
    description:
      "Snöröjning i Stockholm för företag, bostadsrättsföreningar och privatpersoner. Vi plogar, skottar och halkbekämpar så att ytorna blir säkra att gå på.",
    keywords: "snöröjning Stockholm, plogning Stockholm, halkbekämpning, sandning BRF",
    image: "/images/banners/snorojning-2612.webp",
    service: {
      name: "Snöröjning i Stockholm",
      serviceType: "Snöröjning",
      description:
        "Snöröjning, plogning och halkbekämpning i Stockholm för företag, bostadsrättsföreningar och privatpersoner – gångvägar, entréer och parkeringar.",
    },
  },

  "/tjanster/flytthjalp": {
    title: "Flytthjälp Stockholm – smidig och säker flytt | Aurel",
    description:
      "Flytthjälp i Stockholm för privatpersoner, företag och bostadsrättsföreningar. Vi packar, bär och transporterar så att flytten går smidigt. Begär offert.",
    keywords: "flytthjälp Stockholm, flyttfirma Stockholm, bärhjälp flytt, flytt med RUT",
    image: "/images/banners/flytthjalp.webp",
    service: {
      name: "Flytthjälp i Stockholm",
      serviceType: "Flytthjälp",
      description:
        "Flytthjälp i Stockholm för privatpersoner, företag och bostadsrättsföreningar: packning, bärhjälp och transport av bohag och inventarier.",
    },
  },

  "/foretag/byggtjanster": {
    title: "Byggtjänster Stockholm – renovering för BRF och företag",
    description:
      "Byggtjänster i Stockholm för företag, bostadsrättsföreningar och privatpersoner: renovering, snickeri och måleri genom våra samarbetspartners. Begär offert.",
    keywords: "byggtjänster Stockholm, renovering Stockholm, byggfirma BRF Stockholm",
    image: "/images/banners/byggtjanster-2612.webp",
    service: {
      // Q78: the work is carried out by partner companies, so the Service node
      // describes what Aurel actually sells – a coordinated job, not own labour.
      name: "Byggtjänster i Stockholm",
      serviceType: "Byggtjänster",
      description:
        "Bygg- och renoveringsarbeten i Stockholm för företag, bostadsrättsföreningar och privatpersoner, samordnade av oss och utförda av våra samarbetspartners.",
    },
  },

  "/foretag/flyttstadning": {
    title: "Flyttstädning för företag i Stockholm – lokal och kontor",
    description:
      "Flyttstädning för företag i Stockholm när ni lämnar lokalen. Vi städar kontoret så att det uppfyller kraven vid överlämning och besiktning. Begär offert.",
    keywords:
      "flyttstädning företag Stockholm, kontorsflytt städning, lokalstädning vid avflyttning",
    image: "/images/banners/flyttstadning-foretag-2612.webp",
    service: {
      name: "Flyttstädning för företag i Stockholm",
      serviceType: "Flyttstädning för företag",
      description:
        "Flyttstädning av kontor och verksamhetslokaler i Stockholm inför överlämning och besiktning, anpassad efter lokalens storlek och skick.",
    },
  },

  "/foretag/fonsterputs": {
    title: "Fönsterputs för företag i Stockholm – kontor och butik",
    description:
      "Fönsterputsning för företag i Stockholm, anpassad efter era lokaler. Rena fönster i kontor, butik och entré ger ett professionellt intryck. Begär offert.",
    keywords: "fönsterputs företag Stockholm, fönsterputsning kontor, fasadfönster putsning",
    image: "/images/banners/fonsterputs-foretag-2612.webp",
    service: {
      name: "Fönsterputsning för företag i Stockholm",
      serviceType: "Fönsterputsning för företag",
      description:
        "Fönsterputsning för företag i Stockholm: kontor, butik och entré, med putsintervall anpassat efter lokalerna och verksamhetens behov.",
    },
  },

  "/foretag": {
    title: "Städning för företag och BRF i Stockholm – Aurel",
    description:
      "Kontorsstädning, trappstädning, byggstädning, fönsterputs, golvvård och byggtjänster för företag och BRF i Stockholm. Alltid offert, alla priser exkl. moms.",
    keywords:
      "städfirma företag Stockholm, lokalvård Stockholm, städning BRF Stockholm, kontorsstädning",
    image: "/images/banners/kontorsstadning-2612.webp",
  },

  "/tjanster": {
    title: "Städning för privatpersoner i Stockholm – Aurel",
    description:
      "Hemstädning, storstädning, flyttstädning och fönsterputs för dig som privatperson i Stockholm. Räkna ut ditt pris inkl. moms och efter RUT direkt i formuläret.",
    keywords: "städning privatpersoner Stockholm, hemstädning, storstädning, flyttstädning",
    image: "/images/banners/hemstadning-2612.webp",
  },

  "/om-oss": {
    title: "Om oss – Aurel Städ & Allservice, städfirma i Stockholm",
    description:
      "Lär känna Aurel Städ & Allservice AB, städ- och servicefirma i Skärholmen som arbetar i hela Stockholm åt privatpersoner, företag och bostadsrättsföreningar.",
    keywords: "Aurel Städ, städfirma Skärholmen, om oss städbolag Stockholm",
    image: "/images/banners/hemstadning-2612.webp",
  },

  // Q94-Q99: no collective agreement, salary, benefit or working condition may
  // be named here either – the client left those blank and handles hiring
  // internally. The page (and this description) offer only the CV address.
  "/karriar": {
    title: "Jobba hos oss – skicka ditt CV till Aurel Städ i Stockholm",
    description:
      "Vill du arbeta med städning i Stockholm? Aurel Städ & Allservice utlyser inga tjänster här, men tar emot spontanansökningar – skicka ditt CV till oss via mejl.",
    keywords: "jobb städning Stockholm, spontanansökan städare, jobba som lokalvårdare",
    image: "/images/banners/kontorsstadning-2612.webp",
  },

  "/kontakt": {
    title: "Kontakta Aurel Städ & Allservice i Stockholm | Offert",
    description:
      "Kontakta Aurel Städ & Allservice i Stockholm. Ring 076-045 02 28 eller 08-708 97 77, mejla info@aurelservice.se eller skicka din fråga via formuläret.",
    keywords: "kontakt städfirma Stockholm, offert städning, Aurel Städ kontakt",
    image: "/images/contact.png",
  },

  "/vanliga-fragor": {
    title: "Vanliga frågor om våra städtjänster – Aurel Städ Stockholm",
    description:
      "Svar på vanliga frågor om hemstädning, flyttstädning, bokning, nycklar, avbokning och RUT-avdrag hos Aurel Städ & Allservice i Stockholm. Hittar du inte svaret?",
    keywords: "vanliga frågor städning, RUT-avdrag frågor, boka städning Stockholm",
    image: "/images/page-title-bg-2.jpg",
  },

  "/integritetspolicy": {
    title: "Integritetspolicy – så hanterar vi dina personuppgifter",
    description:
      "Integritetspolicy för Aurel Städ & Allservice AB: vilka personuppgifter vi samlar in, varför vi gör det, hur länge vi sparar dem och vilka rättigheter du har.",
    keywords: "integritetspolicy, GDPR personuppgifter, Aurel Städ integritet",
    image: "/images/page-title-bg-5.jpg",
  },

  "/allmanna-villkor": {
    title: "Allmänna villkor för städtjänster – Aurel Städ i Stockholm",
    description:
      "Allmänna villkor för tjänster från Aurel Städ & Allservice AB i Stockholm: bokning, avbokning, betalning, ansvar och vad som ingår i ett städuppdrag hos oss.",
    keywords: "allmänna villkor städning, avbokningsregler städfirma",
    image: "/images/page-title-bg.jpg",
  },

  "/bokningsvillkor": {
    title: "Bokningsvillkor – förfrågan, provstädning och avbokning",
    description:
      "Så fungerar en bokningsförfrågan hos Aurel Städ & Allservice: preliminärt pris, resetillägg, provstädning, bekräftelse, avbokning, tillträde och ångerrätt.",
    keywords: "bokningsvillkor städning, provstädning, avbokning städfirma Stockholm",
    image: "/images/page-title-bg.jpg",
  },

  "/404": {
    title: "Sidan finns inte – Aurel Städ & Allservice i Stockholm",
    description:
      "Sidan du letar efter finns inte längre eller har flyttat. Gå tillbaka till startsidan för att hitta våra städtjänster i Stockholm, eller kontakta oss direkt.",
    noindex: true,
  },
};

// Real pages that must stay out of the sitemap.
export const SITEMAP_EXCLUDE = ["/404"];

// Must mirror `trailingSlash` in next.config.js, which is driven by the same
// flag: the static export for Simply writes one directory per route with its
// own index.html, so on that host the real URL of a page ends in a slash and a
// canonical without it would 301 (Apache mod_dir adds the slash). The Node
// build keeps the slash-free URLs it has always used.
//
// NEXT_PUBLIC_ so that Next inlines the value in the client bundle as well:
// this module renders the canonical link during hydration too, and a
// server-only variable would produce a different href in the browser.
//
// scripts/build-sitemap.mjs compares this with next.config.js and refuses to
// write the sitemap if they ever diverge, so canonical URLs and sitemap URLs
// can never disagree.
export const TRAILING_SLASH = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

/** "/tjanster/hemstadning" -> that path, or with a trailing slash, per TRAILING_SLASH. */
export function canonicalPath(route, trailingSlash = TRAILING_SLASH) {
  if (!route || route === "/") return "/";
  const path = route.startsWith("/") ? route : `/${route}`;
  const bare = path.replace(/\/+$/, "");
  return trailingSlash ? `${bare}/` : bare;
}

/** Absolute URL on the production domain for a route or a /public asset. */
export function absoluteUrl(target, trailingSlash = TRAILING_SLASH) {
  if (!target) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(target)) return target;
  // Files under /public keep their exact path; only routes get the slash rule.
  if (/\.[a-z0-9]{2,5}$/i.test(target)) {
    return `${SITE_URL}${encodeURI(target.startsWith("/") ? target : `/${target}`)}`;
  }
  return `${SITE_URL}${canonicalPath(target, trailingSlash)}`;
}

export function getPageSeo(route) {
  return PAGES[route] || null;
}

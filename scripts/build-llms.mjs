#!/usr/bin/env node
// Generates public/llms.txt from the same data the site is built from.
//
// llms.txt (https://llmstxt.org) is a plain Markdown file at the site root that
// tells AI assistants what the company is and which pages answer what. ChatGPT,
// Claude, Perplexity and the like read pages when they answer "which cleaning
// company in Stockholm does trappstädning for a BRF?", and this file gives them
// the facts in one place instead of asking them to piece it together from 26
// pages of marketing copy.
//
// Why it is generated and not written by hand: every line in it is a claim the
// company has to keep, and each of those claims already lives somewhere the site
// reads (config/seo.js, content/alltidHosAurel.js, content/nyckeltal.js). A
// hand-written copy would drift from the site the first time a price page or a
// figure changed. Like the sitemap, it has to exist before `next build`, which
// copies public/ as it is.
//
//   node scripts/build-llms.mjs && npx next build
//
// It fails if a page in config/seo.js lands in no section, so a new page cannot
// ship without the assistants hearing about it.

import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Same as build-sitemap.mjs: config/seo.js is ESM in a package with no "type"
// field, and Node's warning about it is noise in a build step.
process.removeAllListeners("warning");
process.on("warning", (warning) => {
  if (warning.code === "MODULE_TYPELESS_PACKAGE_JSON") return;
  console.warn(warning.stack || String(warning));
});

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const outFile = path.join(root, "public", "llms.txt");

const require = createRequire(import.meta.url);
const nextConfig = require(path.join(root, "next.config.js"));
const toUrl = (p) => new URL(`file:///${p.replace(/\\/g, "/")}`).href;
const seo = await import(toUrl(path.join(root, "config", "seo.js")));
const alltid = await import(toUrl(path.join(root, "content", "alltidHosAurel.js")));
const nyckeltal = await import(toUrl(path.join(root, "content", "nyckeltal.js")));

const trailingSlash = Boolean(nextConfig.trailingSlash);
const url = (route) => seo.absoluteUrl(route, trailingSlash);
const B = seo.BUSINESS;

/** "+46760450228" -> "076-045 02 28", "+4687089777" -> "08-708 97 77". */
function formatPhone(e164) {
  const national = e164.replace(/^\+46/, "0");
  let m = national.match(/^(07\d)(\d{3})(\d{2})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]} ${m[3]} ${m[4]}`;
  m = national.match(/^(08)(\d{3})(\d{2})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]} ${m[3]} ${m[4]}`;
  return e164;
}

// Pages without a Service node have titles written for the search result
// ("Kontakta Aurel Städ & Allservice i Stockholm | Offert"); a link list reads
// better with the plain name of the page.
const NAMES = {
  "/foretag": "Alla tjänster för företag och BRF",
  "/tjanster": "Alla tjänster för privatpersoner",
  "/om-oss": "Om oss",
  "/kontakt": "Kontakt",
  "/vanliga-fragor": "Vanliga frågor",
  "/bokningsvillkor": "Bokningsvillkor",
  "/allmanna-villkor": "Allmänna villkor",
  "/karriar": "Jobba hos oss",
  "/integritetspolicy": "Integritetspolicy",
};

// A service page is described by its schema.org Service text, which says what
// the service is. The meta description is written for the search result and
// ends in a call to action ("Begär offert"), which is noise here.
function linkLine(route) {
  const page = seo.PAGES[route];
  const name = page.service ? page.service.name : NAMES[route] || page.title;
  const text = page.service ? page.service.description : page.description;
  return `- [${name}](${url(route)}): ${text}`;
}

const pagesUnder = (prefix) =>
  Object.keys(seo.PAGES)
    .filter((r) => r.startsWith(`${prefix}/`))
    .sort();

const SECTIONS = [
  {
    title: "Tjänster för företag och bostadsrättsföreningar (BRF)",
    routes: ["/foretag", ...pagesUnder("/foretag")],
  },
  {
    title: "Tjänster för privatpersoner",
    routes: ["/tjanster", ...pagesUnder("/tjanster")],
  },
  {
    title: "Om företaget, frågor och villkor",
    routes: ["/om-oss", "/kontakt", "/vanliga-fragor", "/bokningsvillkor", "/allmanna-villkor"],
  },
  {
    // "Optional" is the llms.txt convention for pages an assistant may skip.
    title: "Optional",
    routes: ["/karriar", "/integritetspolicy"],
  },
];

// Every indexable page must be in exactly one section.
const placed = SECTIONS.flatMap((s) => s.routes);
const indexable = Object.keys(seo.PAGES).filter(
  (r) => r !== "/" && !seo.PAGES[r].noindex && !(seo.SITEMAP_EXCLUDE || []).includes(r)
);
const unplaced = indexable.filter((r) => !placed.includes(r));
const unknown = placed.filter((r) => !seo.PAGES[r]);
const twice = placed.filter((r, i) => placed.indexOf(r) !== i);
if (unplaced.length || unknown.length || twice.length) {
  if (unplaced.length) console.error(`Sin sección en llms.txt: ${unplaced.join(", ")}`);
  if (unknown.length) console.error(`En llms.txt pero no en config/seo.js: ${unknown.join(", ")}`);
  if (twice.length) console.error(`En dos secciones de llms.txt: ${twice.join(", ")}`);
  process.exit(1);
}

const [mobile, office] = B.telephones.map(formatPhone);
const stats = [
  `${nyckeltal.YEARS_IN_BUSINESS} år i branschen`,
  ...nyckeltal.STATS.map((s) => `${s.value} ${s.label}`),
].join(", ");

// The pricing paragraph restates what the site itself says, in the same terms:
// /tjanster ("pris inkl. moms och efter RUT"), /foretag ("Alltid offert, alltid
// exklusive moms", "kostnadsfritt platsbesök") and /bokningsvillkor (a request
// is free and not binding; the final price comes in the offer). If one of those
// pages changes its terms, change this paragraph with it.
const lines = [
  `# ${B.legalName}`,
  "",
  `> Familjeföretag inom städning och service i Stockholm, med ${nyckeltal.YEARS_IN_BUSINESS} år i branschen. ` +
    "Städar åt privatpersoner, företag och bostadsrättsföreningar (BRF) i hela Stockholm, med bas i Skärholmen.",
  "",
  `${B.legalName} is a family-owned cleaning and property services company in Stockholm, Sweden. ` +
    "It serves households, businesses and housing cooperatives (bostadsrättsföreningar, BRF). " +
    "The website is in Swedish.",
  "",
  "## Företagsfakta",
  "",
  `- Juridiskt namn: ${B.legalName}`,
  `- Organisationsnummer: ${B.organizationNumber}`,
  `- Adress: ${B.streetAddress}, ${B.postalCode} ${B.addressLocality}`,
  `- Telefon: ${mobile} (mobil), ${office} (kontor)`,
  `- E-post: ${B.email}`,
  `- Verksamhetsområde: ${B.areaServed}`,
  `- Webbplats: ${seo.SITE_URL}/`,
  ...B.sameAs.map((link) => `- Sociala medier: ${link}`),
  `- Nyckeltal: ${stats}`,
  `- Företag som anlitar oss: ${nyckeltal.CLIENT_COMPANIES.map((c) => c.name).join(", ")}`,
  "",
  "## Alltid hos Aurel",
  "",
  ...alltid.PILLARS.map((p) => `- ${p.title}: ${p.text}`),
  ...alltid.EXTRAS.map((e) => `- ${e}`),
  "",
  "## Pris och offert",
  "",
  "- Privatpersoner: priserna på webbplatsen är inklusive moms och efter RUT-avdrag, och räknas ut " +
    "i formuläret på varje tjänstesida. RUT-avdraget dras direkt på fakturan. En förfrågan är " +
    "kostnadsfri och inte bindande; det slutliga priset kommer i offerten.",
  "- Företag och bostadsrättsföreningar: uppdragen prissätts alltid genom offert, och alla belopp är " +
    "exklusive moms. Offerten kommer efter ett kostnadsfritt platsbesök.",
  "",
];

for (const section of SECTIONS) {
  lines.push(`## ${section.title}`, "", ...section.routes.map(linkLine), "");
}

const text = lines.join("\n");
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, text, "utf8");
console.log(`llms.txt escrito con ${placed.length} páginas en ${path.relative(root, outFile)}`);

// Where a request came from, measured by the site instead of asked. The
// optional "Hur hittade du oss?" question (lib/foundVia.js) stays, but most
// visitors skip such questions (Pablo, 2026-12-29), so every request also
// carries what the address and the browser already tell:
//
//   - the tag on a link we published (utm_source, utm_medium, utm_campaign),
//     for example the Instagram bio, a LinkedIn message or a BRF e-mail;
//   - the click id an ad platform adds to its own clicks (gclid for Google Ads);
//   - the site that linked to us (document.referrer): Google search, ChatGPT,
//     Instagram, a property portal...
//
// Pure functions only: lib/originTracker.js reads the browser once and keeps
// the result in memory. Nothing here touches cookies or storage.
//
// The endpoints label the two values themselves. The keys and labels are
// repeated in php/lib/Origin.php (contact) and in the booking detail fields
// of utils/bookingRules.js and php/lib/BookingRules.php: keep them equal.

import { singleLine } from "../utils/escapeHtml.js";

export const ORIGIN_SOURCE_KEY = "originSource";
export const ORIGIN_LANDING_KEY = "originLanding";

// What the office reads in the mail and what is stored with a booking.
export const ORIGIN_SOURCE_LABEL = "Trafikkälla";
export const ORIGIN_LANDING_LABEL = "Landningssida";

// Room for "Google – företagsprofilen (brf-januari)" and a long path; the
// endpoints cap at the same length.
export const ORIGIN_MAX_LENGTH = 120;
const TAG_MAX_LENGTH = 40;

export const UNKNOWN_SOURCE = "Direkt eller okänd";
export const HOME_PAGE = "Startsidan";

// Click ids the ad platforms add to their own clicks, checked before the tags:
// an ad click is paid traffic whatever else the address says.
const AD_CLICK_IDS = [
  ["gclid", "Google-annons"],
  ["gbraid", "Google-annons"],
  ["wbraid", "Google-annons"],
  ["msclkid", "Microsoft-annons (Bing)"],
  ["li_fat_id", "LinkedIn-annons"],
  ["ttclid", "TikTok-annons"],
];

// utm_source values, lower case, as the office should read them. A value that
// is not here is shown as it came.
const SOURCE_NAMES = {
  google: "Google",
  bing: "Bing",
  instagram: "Instagram",
  ig: "Instagram",
  facebook: "Facebook",
  fb: "Facebook",
  meta: "Facebook eller Instagram",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
  // ChatGPT adds utm_source=chatgpt.com to the links it cites.
  "chatgpt.com": "ChatGPT",
  chatgpt: "ChatGPT",
  openai: "ChatGPT",
  "perplexity.ai": "Perplexity",
  perplexity: "Perplexity",
  "claude.ai": "Claude",
  claude: "Claude",
  gemini: "Gemini",
  copilot: "Copilot",
  epost: "E-post",
  "e-post": "E-post",
  email: "E-post",
  mail: "E-post",
  nyhetsbrev: "Nyhetsbrev",
  newsletter: "Nyhetsbrev",
};

// utm_medium values, lower case. The links Aurel publishes use the Swedish
// ones (scripts/qa-units.mjs checks each of them); the English ones are what
// the ad platforms and other tools write.
const MEDIUM_NAMES = {
  bio: "länk i profilen",
  profil: "profilen",
  story: "story",
  stories: "story",
  inlagg: "inlägg",
  social: "inlägg",
  meddelande: "meddelande",
  signatur: "e-postsignatur",
  foretagsprofil: "företagsprofilen",
  gbp: "företagsprofilen",
  maps: "företagsprofilen",
  cpc: "annons",
  ppc: "annons",
  paid: "annons",
  paidsocial: "annons",
  annons: "annons",
  email: "e-post",
  epost: "e-post",
  referral: "länk",
  organic: "organisk",
};

// Referring hosts, first match wins: the narrower Google hosts come before
// google.*, which is search.
const REFERRERS = [
  [/(^|\.)gemini\.google\.com$/, "Gemini"],
  [/(^|\.)mail\.google\.com$/, "E-post (Gmail)"],
  [/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/, "Google (sökning)"],
  [/(^|\.)bing\.com$/, "Bing (sökning)"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo (sökning)"],
  [/(^|\.)ecosia\.org$/, "Ecosia (sökning)"],
  [/(^|\.)search\.brave\.com$/, "Brave (sökning)"],
  [/(^|\.)yahoo\.com$/, "Yahoo (sökning)"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)facebook\.com$|^fb\.me$/, "Facebook"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/^(t\.co|x\.com|twitter\.com)$/, "X (Twitter)"],
  [/(^|\.)chatgpt\.com$|^chat\.openai\.com$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)copilot\.microsoft\.com$/, "Copilot"],
  [/^outlook\.(live|office|office365)\.com$/, "E-post (Outlook)"],
];

// Our own hosts: a referrer from one of them means the tab was reloaded or
// opened from inside the site, which says nothing about the channel.
const OWN_HOST = /(^|\.)aurelservice\.se$|^aurelservices-se[a-z0-9-]*\.vercel\.app$|^localhost$|^127\.0\.0\.1$/;

/** One line, no control characters, capped. Values from an address are the visitor's to choose. */
export function cleanOriginText(value, max = ORIGIN_MAX_LENGTH) {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return singleLine(value.replace(/[\u0000-\u001f\u007f]+/g, " "))
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

const tag = (params, name) => cleanOriginText(params.get(name) || "", TAG_MAX_LENGTH);

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

const isOwnHost = (host, currentHost) =>
  OWN_HOST.test(host) || (Boolean(currentHost) && host === currentHost.toLowerCase().replace(/^www\./, ""));

function fromReferrer(host) {
  const match = REFERRERS.find(([pattern]) => pattern.test(host));
  return match ? match[1] : `Länk från ${host}`;
}

function fromTags(params) {
  const rawSource = tag(params, "utm_source");
  const source = SOURCE_NAMES[rawSource.toLowerCase()] || rawSource;
  const rawMedium = tag(params, "utm_medium");
  const medium = MEDIUM_NAMES[rawMedium.toLowerCase()] || rawMedium;
  const campaign = tag(params, "utm_campaign");

  // The Google Business Profile link is the only way to tell Maps from search.
  const name =
    source === "Google" && medium === "företagsprofilen"
      ? "Google Maps (företagsprofilen)"
      : medium && medium.toLowerCase() !== source.toLowerCase()
        ? `${source} – ${medium}`
        : source;
  return campaign ? `${name} (${campaign})` : name;
}

/** "/" reads as the home page; other paths stay as they are, decoded. */
export function landingLabel(pathname) {
  let path = typeof pathname === "string" ? pathname : "";
  try {
    path = decodeURIComponent(path);
  } catch {
    // A malformed escape: keep the raw path.
  }
  path = cleanOriginText(path, 100);
  return !path || path === "/" ? HOME_PAGE : path;
}

/**
 * Which channel a visit came from and where it started.
 *
 * @param {{search?: string, referrer?: string, pathname?: string, host?: string}} visit
 *   the address's query string, document.referrer, the first page's path and
 *   the site's own host name, as the browser had them when the site opened
 * @returns {{source: string, landing: string}}
 */
export function describeOrigin({ search = "", referrer = "", pathname = "/", host = "" } = {}) {
  let params;
  try {
    params = new URLSearchParams(search);
  } catch {
    params = new URLSearchParams();
  }
  const refHost = hostOf(referrer);
  const external = Boolean(refHost) && !isOwnHost(refHost, host);

  let source;
  const adClick = AD_CLICK_IDS.find(([id]) => params.get(id));
  if (adClick) {
    const campaign = tag(params, "utm_campaign");
    source = campaign ? `${adClick[1]} (${campaign})` : adClick[1];
  } else if (tag(params, "utm_source")) {
    source = fromTags(params);
  } else if (params.get("fbclid")) {
    // Meta adds fbclid to links leaving Facebook and Instagram, ads or not.
    source = external ? fromReferrer(refHost) : "Facebook eller Instagram";
  } else if (external) {
    source = fromReferrer(refHost);
  } else {
    source = UNKNOWN_SOURCE;
  }

  return {
    source: cleanOriginText(source),
    landing: landingLabel(pathname),
  };
}

/**
 * The [label, value] rows the contact endpoint adds to the office mail, from
 * the two fields the forms send. Empty when a form sent neither.
 */
export function originRows(body) {
  return [
    [ORIGIN_SOURCE_LABEL, cleanOriginText(body?.[ORIGIN_SOURCE_KEY])],
    [ORIGIN_LANDING_LABEL, cleanOriginText(body?.[ORIGIN_LANDING_KEY])],
  ].filter(([, value]) => value);
}

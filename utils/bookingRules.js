import { escapeHtml, singleLine } from "./escapeHtml.js";
import { stockholmToUtc, stockholmDateParts, formatStockholm } from "./timeZone.js";
import { ANTI_SPAM_FIELDS } from "./antiSpam.js";
import { FOUND_VIA_KEY, FOUND_VIA_DETAIL_LABEL } from "../lib/foundVia.js";
import {
  ORIGIN_SOURCE_KEY,
  ORIGIN_SOURCE_LABEL,
  ORIGIN_LANDING_KEY,
  ORIGIN_LANDING_LABEL,
} from "../lib/origin.js";

// Booking rules enforced by /api/booking. Plain constants and pure functions,
// so the PHP port can copy them one to one; the calculator pages apply the
// same values in the browser.

// Earliest start: the day after tomorrow at 07:00 Stockholm time, the same
// minimum the booking forms put on their date picker.
export const MIN_NOTICE_DAYS = 2;
export const MIN_NOTICE_TIME = "07:00";

// Q13 (client, confirmed 2026-11-24): the 2027 price list prices Saturday for
// the first time — 320 kr/h on a subscription, 400 kr/h for a one-off clean —
// so Saturday is open to online booking. Sunday appears in no price list and
// stays closed: there is no rate to charge it at.
export const BOOKABLE_WEEKDAYS = [1, 2, 3, 4, 5, 6]; // 0 = Sunday ... 6 = Saturday

// Q16 (client, confirmed): a booking may start from 07:00 to 15:00 inclusive.
// The forms apply the same window.
export const FIRST_START_MINUTE = 7 * 60;
export const LAST_START_MINUTE = 15 * 60;

// TODO(cliente Q14): confirm the 2 hour billable minimum. A shorter estimate
// is still accepted: it is booked and billed as 2 hours, never rejected.
export const MIN_BILLABLE_HOURS = 2;
export const MAX_BOOKING_HOURS = 12;

export const MAX_FIELD_LENGTH = 300;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = "076-045 02 28";

// Trims, drops line breaks and caps the length of every free text field so a
// single form value cannot bloat an email, a calendar entry or a DB row.
export function cleanField(value) {
  return singleLine(value).slice(0, MAX_FIELD_LENGTH);
}

/* --------------------------------- values --------------------------------- */

// A bookable price is a positive number. null, "", 0, negatives and text such
// as "Offereras" mean the calculator could not price the job, and that calls
// for a quote, not a booking.
export function parsePrice(value) {
  if (typeof value === "number") return Number.isFinite(value) && value > 0 ? value : null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  const price = Number(trimmed);
  return price > 0 ? price : null;
}

// Home cleaning sends `estimatedHours`, move cleaning `hours`, the other forms
// neither. Undefined when absent, NaN when present but not a number.
export function parseHours(body) {
  const raw = [body.estimatedHours, body.hours].find(
    (value) => value !== undefined && value !== null && String(value).trim() !== ""
  );
  if (raw === undefined) return undefined;
  const hours = typeof raw === "number" ? raw : Number(String(raw).trim());
  return Number.isFinite(hours) ? hours : NaN;
}

// Hours reserved in the calendar and recorded with the booking: the estimate
// raised to the billable minimum (which is also what forms without an
// estimate get), capped at MAX_BOOKING_HOURS.
export function bookingDurationHours(hours) {
  if (hours === undefined || !Number.isFinite(hours)) return MIN_BILLABLE_HOURS;
  return Math.min(MAX_BOOKING_HOURS, Math.max(MIN_BILLABLE_HOURS, hours));
}

// True when the form's own estimate is below the billable minimum, so the
// office can see that the minimum was applied.
export function minimumHoursApplied(hours) {
  return hours !== undefined && Number.isFinite(hours) && hours < MIN_BILLABLE_HOURS;
}

/* ---------------------------------- rules --------------------------------- */

export function earliestBookableStart(now = new Date()) {
  const { year, month, day } = stockholmDateParts(now);
  const target = new Date(Date.UTC(year, month - 1, day + MIN_NOTICE_DAYS));
  return stockholmToUtc(`${target.toISOString().slice(0, 10)}T${MIN_NOTICE_TIME}`);
}

// Violations of the calendar rules for a start instant, in Stockholm time.
export function checkSchedule(startsAt, now = new Date()) {
  const errors = [];

  if (startsAt.getTime() < now.getTime()) {
    errors.push("past");
  } else if (startsAt.getTime() < earliestBookableStart(now).getTime()) {
    errors.push("too-soon");
  }

  const { weekday, hour, minute } = stockholmDateParts(startsAt);
  if (!BOOKABLE_WEEKDAYS.includes(weekday)) errors.push("weekday");

  const startMinute = hour * 60 + minute;
  if (startMinute < FIRST_START_MINUTE || startMinute > LAST_START_MINUTE) {
    errors.push("start-time");
  }

  return errors;
}

// Only an unreadable estimate is an error. A short one is not: the minimum is
// applied by bookingDurationHours instead (TODO cliente Q14).
export function checkHours(hours) {
  return Number.isNaN(hours) ? ["hours"] : [];
}

export function validateBooking(body, now = new Date()) {
  const errors = [];

  const cleaningType = cleanField(body.cleaningType);
  const name = cleanField(body.name);
  const email = cleanField(body.email);
  const phone = cleanField(body.phone);
  const address = cleanField(body.address);

  if (!cleaningType) errors.push("cleaningType");
  if (!name) errors.push("name");
  if (!email || !EMAIL_PATTERN.test(email)) errors.push("email");
  if (!phone) errors.push("phone");
  if (!address) errors.push("address");

  const startsAt = stockholmToUtc(body.dateTime);
  if (startsAt) {
    errors.push(...checkSchedule(startsAt, now));
  } else {
    errors.push("dateTime");
  }

  const hours = parseHours(body);
  errors.push(...checkHours(hours));

  const totalPrice = parsePrice(body.totalPrice);
  if (totalPrice === null) errors.push("price");

  const price = priceBasis(body);

  return {
    errors,
    data: {
      cleaningType,
      name,
      email,
      phone,
      address,
      startsAt,
      totalPrice,
      priceLabel: price.label,
      priceNote: price.note,
      durationHours: bookingDurationHours(hours),
    },
  };
}

/* ------------------------------- price basis ------------------------------ */

// What `totalPrice` means, as declared by the page that worked it out. The
// figure alone does not say: the hemstädning calculator multiplies the visit
// price by the visits in a month, so its total is a month's cleaning, while
// every other calculator prices one. A customer who reads "1 094 kr" as the
// cost of one visit was misled by us, and only finds out on the invoice.
//
// Each entry is [label beside the figure, line underneath it]. The label stays
// short because the details table gives it a 140 px column, where a sentence
// breaks over three lines; the rest goes in the line below, which has the room
// to be one.
//
// A missing or unknown basis falls back to the bare label on purpose: a cached
// bundle from before this field existed must not make the mail claim a RUT
// deduction that nobody calculated.
export const PRICE_BASIS = {
  "month-rut": [
    "Preliminärt pris per månad",
    "Priset avser en månads städning och är efter RUT-avdrag.",
  ],
  "visit-rut": ["Preliminärt pris efter RUT", ""],
  month: ["Preliminärt pris per månad", "Priset avser en månads städning."],
  visit: ["Preliminärt pris", ""],
};

export const DEFAULT_PRICE_LABEL = "Preliminärt pris";

/** @param {Record<string, unknown>} body @returns {{label: string, note: string}} */
export function priceBasis(body) {
  const basis = body && typeof body.priceBasis === "string" ? body.priceBasis : "";
  // Own properties only: "constructor" is a key of every object otherwise.
  const found = Object.prototype.hasOwnProperty.call(PRICE_BASIS, basis) ? PRICE_BASIS[basis] : null;
  return { label: found ? found[0] : DEFAULT_PRICE_LABEL, note: found ? found[1] : "" };
}

const FIELD_ERRORS = ["cleaningType", "name", "email", "phone", "address", "dateTime", "hours"];

// One message for the customer, most fundamental problem first.
export function bookingErrorMessage(errors, now = new Date()) {
  const has = (code) => errors.includes(code);

  if (FIELD_ERRORS.some(has)) return "Vänligen fyll i alla uppgifter korrekt.";
  if (has("past")) return "Den valda tiden har redan passerat. Vänligen välj en annan tid.";
  if (has("too-soon")) {
    return `Tidigast bokningsbara tid är ${formatStockholm(earliestBookableStart(now))}. Vänligen välj en senare tid.`;
  }
  if (has("weekday")) return "Vi tar emot bokningar måndag till lördag. Vänligen välj en annan dag.";
  if (has("start-time")) return "Vänligen välj en starttid mellan 07:00 och 15:00.";
  if (has("price")) {
    return `Vi kunde inte räkna fram ett pris för den här bokningen. Begär gärna en offert så återkommer vi med ett pris, eller ring oss på ${PHONE}.`;
  }
  return "Vänligen fyll i alla uppgifter korrekt.";
}

/* --------------------------------- details -------------------------------- */

const CONTACT_PREFERENCES = { call: "Bli uppringd", visit: "Få ett hembesök" };

// What the booking forms send beyond the core fields, with the label shown in
// the admin mail and the calendar event, in display order (QA-06).
export const BOOKING_DETAIL_FIELDS = [
  { key: "contactPreference", label: "Kontaktmetod", format: (v) => CONTACT_PREFERENCES[v] || v },
  // Textosweb (2026-11-26): what the hemstädning request asks for.
  { key: "interest", label: "Önskemål" },
  { key: "housingType", label: "Bostadstyp" },
  { key: "area", label: "Yta", format: (v) => `${v} m²` },
  { key: "rooms", label: "Rum" },
  { key: "bagar", label: "Fönsterbågar" },
  { key: "numberOfUnits", label: "Enheter" },
  { key: "frequency", label: "Frekvens" },
  { key: "estimatedHours", label: "Beräknad tid", format: (v) => `${v} timmar` },
  { key: "hours", label: "Beräknad tid", format: (v) => `${v} timmar` },
  { key: "extras", label: "Tillval" },
  { key: "addOns", label: "Tillägg" },
  { key: "basePrice", label: "Grundpris", format: (v) => `${v} kr` },
  { key: "hourlyRate", label: "Timpris", format: (v) => `${v} kr/tim` },
  { key: "pricePerUnit", label: "Pris per enhet", format: (v) => `${v} kr` },
  { key: "trialPrice", label: "Provstädning (enstaka pris)", format: (v) => `${v} kr` },
  // Free text, last, so it reads as a note after the calculated part of the
  // request (client, 2026-12-14).
  { key: "extraHelp", label: "Behöver även hjälp med" },
  // "Hur hittade du oss?" (lib/foundVia.js): which channel brought the request.
  { key: FOUND_VIA_KEY, label: FOUND_VIA_DETAIL_LABEL },
  // The channel and first page the site measured itself (lib/origin.js).
  { key: ORIGIN_SOURCE_KEY, label: ORIGIN_SOURCE_LABEL },
  { key: ORIGIN_LANDING_KEY, label: ORIGIN_LANDING_LABEL },
  { key: "termsAccepted", label: "Bokningsvillkor", format: () => "Godkända" },
];

const HOURS_FIELDS = ["estimatedHours", "hours"];
// Rendered on their own, so they are not repeated as details.
const CORE_FIELDS = ["cleaningType", "name", "email", "phone", "address", "dateTime",
  // priceBasis is not a detail: it is read into the price label above.
  "totalPrice", "priceBasis"];
// Form plumbing (honeypot, fill time, Turnstile token) that means nothing to
// the office and is not stored.
export const IGNORED_FIELDS = ANTI_SPAM_FIELDS;
const MAX_EXTRA_FIELDS = 10;
const MAX_RECORD_FIELDS = 40;

function textOf(value) {
  if (typeof value === "string" || typeof value === "number") return cleanField(value);
  if (typeof value === "boolean") return value ? "Ja" : "";
  if (Array.isArray(value)) {
    return cleanField(value.filter((v) => typeof v === "string" || typeof v === "number").join(", "));
  }
  return "";
}

// [label, value] rows for every detail the form sent. Known fields get their
// Swedish label; a field a form adds later still shows up under its own key
// instead of being dropped. Values are plain text: escape them when rendering.
export function collectBookingDetails(body) {
  const rows = [];
  const known = new Set(BOOKING_DETAIL_FIELDS.map((field) => field.key));

  const hours = parseHours(body);
  let minimumNoted = false;
  for (const { key, label, format } of BOOKING_DETAIL_FIELDS) {
    const value = textOf(body[key]);
    if (!value) continue;
    rows.push([label, format ? format(value) : value]);
    // The estimate is shown as sent, followed by a note when the billable
    // minimum replaces it.
    if (HOURS_FIELDS.includes(key) && !minimumNoted && minimumHoursApplied(hours)) {
      rows.push(["Debitering", `Debiteras minst ${MIN_BILLABLE_HOURS} timmar`]);
      minimumNoted = true;
    }
  }

  const skipped = new Set([...known, ...CORE_FIELDS, ...IGNORED_FIELDS]);
  const others = Object.keys(body)
    .filter((key) => !skipped.has(key))
    .slice(0, MAX_EXTRA_FIELDS);
  for (const key of others) {
    const value = textOf(body[key]);
    if (value) rows.push([cleanField(key), value]);
  }

  return rows;
}

// The `details` column: every field the form sent, cleaned, under its own key
// (numbers stay numbers), instead of the raw request body.
export function bookingDetailsRecord(body) {
  const record = {};
  const ignored = new Set(IGNORED_FIELDS);
  for (const key of Object.keys(body).filter((k) => !ignored.has(k)).slice(0, MAX_RECORD_FIELDS)) {
    const value = body[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      record[cleanField(key)] = value;
    } else {
      const text = textOf(value);
      if (text) record[cleanField(key)] = text;
    }
  }
  // What was actually reserved, after the billable minimum. The form's own
  // estimate stays under its original key.
  record.bookedHours = bookingDurationHours(parseHours(body));
  return record;
}

// Calendar descriptions may contain HTML, so every value is escaped.
export function bookingEventDescription(data, details) {
  return [
    ["Telefon", data.phone],
    ["E-post", data.email],
    ["Pris", `${data.totalPrice} kr`],
    ...details,
  ]
    .map(([label, value]) => `${escapeHtml(label)}: ${escapeHtml(value)}`)
    .join("\n");
}

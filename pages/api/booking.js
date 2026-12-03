// Booking endpoint: enforces the booking rules, records the request,
// stores the booking in Supabase and mails the customer and the office.
// Anti-spam (honeypot, fill time, per-IP limit) runs first: utils/antiSpam.js.
//
// Test mode: with APP_TEST_MODE=1 nothing is sent, created or stored. Mail is
// rendered by nodemailer's jsonTransport and Supabase inserts are simulated.
// `x-test-scenario: mail-error` forces a path. The conflict, race and
// calendar-error scenarios went with the reservation: a förfrågan no longer
// holds an hour, so none of them can happen.
// See utils/testMode.js.
import { FROM, ADMIN_EMAIL } from "../../utils/emailLayout";
import { bookingCustomer, bookingAdmin } from "../../utils/emailMessages";
import { formatStockholm } from "../../utils/timeZone";
import { startTestTrace, respond } from "../../utils/testMode";
import { createMailer } from "../../utils/mailer";
import { createBookingStore } from "../../utils/bookingServices";
import {
  validateBooking,
  bookingErrorMessage,
  collectBookingDetails,
  bookingDetailsRecord,
} from "../../utils/bookingRules";
import {
  screenSubmission,
  createRateLimiter,
  rateLimitKey,
  RATE_LIMIT,
  GENERIC_REJECTION_MESSAGE,
  RATE_LIMIT_MESSAGE,
} from "../../utils/antiSpam";

// Not "Bokning skapad": nothing was booked. A förfrågan is free and
// non-binding (Textosweb, 2026-11-26), and the hour is only confirmed in the
// price offer, so the answer promises the summary mail and nothing more.
const SUCCESS_MESSAGE = "Tack! Vi har tagit emot din förfrågan och skickar en sammanfattning till din e-post.";

// 5 bookings per 10 minutes per IP. Kept in memory, so on serverless hosting
// it is per instance; the PHP version keeps the counters in the database.
const limiter = createRateLimiter(RATE_LIMIT);

/* --------------------------------- handler -------------------------------- */

export default async function handler(req, res) {
  // Null unless APP_TEST_MODE=1; then every side effect below is simulated.
  const trace = startTestTrace(req);
  const reply = (status, body) => respond(res, status, body, trace);

  if (req.method !== "POST") {
    return reply(405, { message: "Method not allowed" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};

  // Honeypot, fill time and, when configured, Turnstile.
  const screening = await screenSubmission(req, body, { testMode: Boolean(trace) });
  if (screening) {
    console.warn("Booking rejected as spam:", screening.reason);
    if (trace) trace.spam = screening.reason;
    // A filled honeypot gets the normal answer, so the bot learns nothing.
    return screening.status === 200
      ? reply(200, { message: SUCCESS_MESSAGE })
      : reply(400, { message: GENERIC_REJECTION_MESSAGE });
  }

  // Required fields, a real price, weekday, start window, notice and minimum
  // hours: see utils/bookingRules.js.
  const { errors, data } = validateBooking(body);
  if (errors.length > 0) {
    console.warn("Booking validation failed:", errors.join(", "));
    return reply(400, { message: bookingErrorMessage(errors) });
  }

  // Only well-formed bookings count: they are the ones that reach the
  // calendar and send mail.
  const limit = limiter.hit(rateLimitKey(req, { testMode: Boolean(trace) }));
  if (!limit.allowed) {
    console.warn("Booking rate limited");
    res.setHeader("Retry-After", String(limit.retryAfterSeconds));
    return reply(429, { message: RATE_LIMIT_MESSAGE });
  }

  const details = collectBookingDetails(body);
  const when = formatStockholm(data.startsAt);

  try {
    const store = createBookingStore({ trace });
    const mailer = createMailer({ trace });

    // 1. Nothing is reserved. A förfrågan is "kostnadsfri och ej bindande"
    // (Textosweb, 2026-11-26), so it cannot hold the hour: Pablo decided on
    // 2026-11-28 that the calendar is blocked only when the customer accepts
    // the offer. reserveSlot() is therefore no longer called from here. It is
    // kept, with its tests, as the Google Calendar counterpart of
    // BookingStore::claimSlots() in the PHP backend, which acceptance will use.
    //
    // Consequence: this endpoint can no longer answer 409, and the front end's
    // "that time was taken" path (lib/booking/useBookingFlow.js) is now dead.
    //
    // Known gap on this path only: event_id was unique in Supabase, which also
    // swallowed a double submit. Writing null drops that guard. The PHP backend
    // that actually serves the site has an explicit one (findOwnDuplicate);
    // this path runs on Vercel previews and is scheduled for removal, so it
    // does not get its own.

    // 2. Store booking in Supabase
    const { error: dbError } = await store.insert({
      cleaning_type: data.cleaningType,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      date_time: data.startsAt.toISOString(),
      total_price: data.totalPrice,
      details: bookingDetailsRecord(body),
      event_id: null,
    });

    if (dbError) {
      console.error("Supabase insert error:", dbError.message || dbError);
    }

    // 3. Send confirmation email to customer
    await mailer.send({
      from: FROM,
      to: data.email,
      subject: `Vi har tagit emot din förfrågan - ${data.cleaningType}`,
      html: bookingCustomer(data, when),
    });

    // 4. Send notification email to admin
    await mailer.send({
      from: FROM,
      to: ADMIN_EMAIL,
      replyTo: data.email,
      subject: `Ny bokningsförfrågan - ${data.cleaningType} - ${data.name}`,
      html: bookingAdmin(data, details, when, Boolean(dbError)),
    });

    return reply(200, { message: SUCCESS_MESSAGE });
  } catch (error) {
    // Full detail stays in the server logs; the client only gets a safe message.
    const errData = error?.response?.data?.error || error?.response?.data || {};
    console.error("Booking error:", errData.code || error?.code || "unknown", errData.message || error?.message);
    console.error("Full error details:", JSON.stringify(errData, null, 2));
    return reply(500, {
      message:
        "Något gick fel när förfrågan skulle skickas. Vänligen försök igen eller ring oss på 076-045 02 28.",
    });
  }
}

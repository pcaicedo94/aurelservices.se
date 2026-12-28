import React, { useRef, useState } from "react";
import Navbar from "../../components/Layouts/Navbar";
import PageBanner from "../../components/Common/PageBanner";
import QuoteModal from "../../components/Common/QuoteModal";
import useQuoteHash from "../../components/Common/useQuoteHash";
import { RutPrice, RutTag } from "../../components/Common/RutTag";
import Footer from "../../components/Layouts/Footer";
import BookingSummary from "../../components/Booking/BookingSummary";
import BookingContactForm from "../../components/Booking/BookingContactForm";
import BookingConfirmation from "../../components/Booking/BookingConfirmation";
import DateTimeField from "../../components/Booking/DateTimeField";
import FieldError, { invalidClass } from "../../components/Booking/FieldError";
import useBookingFlow from "../../lib/booking/useBookingFlow";
import useBookingDate from "../../lib/booking/useBookingDate";
import { bookingHint, isQuoteOnly, parseArea, QUOTE_ONLY_HINT } from "../../lib/booking/rules";
import Seo from "../../components/Common/Seo";
import { HowItWorks, IncludedAccordion, ServiceSections } from "../../components/ServiceContent/ServiceContent";
import { storDifference, storIncluded, storSteps } from "../../content/services/storstadning";
import {
  deepCleaningBasePrice,
  DEEP_CLEANING_EXTRAS,
  DEEP_CLEANING_QUOTE_ABOVE_AREA,
  DEEP_CLEANING_WINDOW_PRICES,
  DEEP_CLEANING_WINDOW_QUOTE_ABOVE_AREA,
  DEEP_CLEANING_WINDOW_QUOTE_FROM_ROOMS,
  SOILING_SURCHARGE_MAX_PERCENT,
} from "../../lib/pricing";
import {
  describeArea,
  describeDate,
  formatArea,
  formatDateTime,
  NOT_SET,
  roundKronor,
} from "../../lib/booking/format";

// The add-on fönsterputs, priced by home size. The last option is quoted, like
// the standalone service: "5 rum och kök eller större än 120 m² - Offereras".
const WINDOW_QUOTE = "quote";
const WINDOW_OPTIONS = [
  ...Object.entries(DEEP_CLEANING_WINDOW_PRICES).map(([rooms, price]) => ({
    value: rooms,
    price,
    label: `${rooms} rum och kök – ${price} kr`,
  })),
  {
    value: WINDOW_QUOTE,
    price: null,
    label: `${DEEP_CLEANING_WINDOW_QUOTE_FROM_ROOMS} rum och kök eller större än ${DEEP_CLEANING_WINDOW_QUOTE_ABOVE_AREA} m² – Offereras`,
  },
];

const CONTACT_PREFERENCES = { call: "Bli uppringd", visit: "Få ett hembesök" };

const DeepCleaning = () => {
  const [size, setSize] = useState("");
  const [contactPreference, setContactPreference] = useState("");
  const [showQuote, setShowQuote] = useState(false);
  useQuoteHash(setShowQuote);
  const date = useBookingDate();

  // Add-ons. Since 2026-12-14 only two are left: Balkong/Förråd, charged per
  // hour, and fönsterputs at the reduced price that follows a storstädning.
  const [hasForrad, setHasForrad] = useState(false);
  const [hasWindows, setHasWindows] = useState(false);
  const [windowRooms, setWindowRooms] = useState("");

  // Booking steps (contact form, confirmation) shared by all booking pages
  const flow = useBookingFlow();
  const dateInputRef = useRef(null);

  // Derived on every render, so the summary and the payload always follow the
  // current inputs and never keep a price from values that were cleared.
  // Homes above this size are quoted ("Offereras"), not priced online.
  const area = parseArea(size, { max: DEEP_CLEANING_QUOTE_ABOVE_AREA });
  const basePrice = area.status === "ok" ? deepCleaningBasePrice(area.value) : null;

  // Fönsterputs: a price only for the four sizes the list prices; the fifth
  // option, like a home over the area limit, turns the whole request into a
  // quote rather than a number.
  const windowChoice = hasWindows
    ? WINDOW_OPTIONS.find((option) => option.value === windowRooms) || null
    : null;
  const windowNeedsQuote = windowChoice?.value === WINDOW_QUOTE;

  // Balkong/Förråd is charged per hour and the hours are unknown until someone
  // is in the home, so it is offered and shown but never added to the total.
  // The summary says so, and the offer carries the amount.
  const extras = [
    {
      selected: hasForrad,
      label: `Balkong/Förråd (${DEEP_CLEANING_EXTRAS.forrad} kr/timme)`,
      price: 0,
    },
    {
      selected: Boolean(windowChoice),
      label: windowNeedsQuote
        ? "Fönsterputsning (offereras)"
        : `Fönsterputsning (${windowChoice?.value} rum och kök)`,
      price: windowChoice?.price || 0,
    },
  ].filter((extra) => extra.selected);
  const extrasLabel = extras.map((extra) => extra.label).join(", ");

  const totalPrice =
    basePrice !== null && !windowNeedsQuote
      ? roundKronor(extras.reduce((sum, extra) => sum + extra.price, basePrice))
      : null;

  const hint = bookingHint([
    { label: "storlek", status: area.status },
    { label: "bostadens storlek för fönsterputs", status: hasWindows && !windowRooms ? "empty" : "ok" },
    { label: "datum", status: date.check.status },
    { label: "kontaktmetod", status: CONTACT_PREFERENCES[contactPreference] ? "ok" : "empty" },
  ]);
  const needsQuote = isQuoteOnly({
    outOfRange: area.status === "quote" || windowNeedsQuote,
    hint,
    price: totalPrice,
  });

  // Calculator part of the booking payload; the contact form adds the rest.
  const buildPayload = () => ({
    cleaningType: "Storstädning",
    area: String(area.value),
    dateTime: date.dateTime,
    contactPreference,
    basePrice,
    extras: extrasLabel,
    totalPrice,
    // One cleaning, at a price already net of RUT (config/prices.json).
    priceBasis: "visit-rut",
  });

  const clearCalculator = () => {
    setSize("");
    date.setDateTime("");
    setContactPreference("");
    setHasForrad(false);
    setHasWindows(false);
    setWindowRooms("");
  };

  const handleBooked = (payload) => {
    flow.complete({
      service: payload.cleaningType,
      when: formatDateTime(payload.dateTime),
      email: payload.email,
    });
    clearCalculator();
  };

  const quoteDetails = {
    Storlek: formatArea(area.value),
    ...(extrasLabel && { Tillval: extrasLabel }),
    ...(date.isValid && { "Önskat datum och tid": formatDateTime(date.dateTime) }),
    ...(CONTACT_PREFERENCES[contactPreference] && {
      Kontaktmetod: CONTACT_PREFERENCES[contactPreference],
    }),
  };

  return (
    <>
      <Seo route="/tjanster/storstadning" />

      <Navbar associates />
      <PageBanner pageTitle="Storstädning" bgImage="/images/banners/storstadning-2612.webp" bgPosition="center 62%" />

      {/* Descriptive Section */}
      <div className="container ptb-50 svc-page">
        <div className="row">
          <div className="col-lg-7">
            <h2>Storstädning i Stockholm – Grundlig rengöring av hela hemmet</h2>
            <p>
              Behöver ditt hem en ordentlig genomgång? Aurel Städ &amp; Allservice erbjuder professionell storstädning i Stockholm där vi rengör ditt hem på djupet, från golv till tak. Perfekt för dig som vill ha en nystart i hemmet eller som inte har tid att göra en grundlig städning själv.
            </p>
          </div>
          <div className="col-lg-5">
            <div className="brand-card">
              <h3>RUT-avdrag</h3>
              <p>Du som privatperson kan använda RUT-avdraget och få upp till 50 procent avdrag på arbetskostnaden. Vi sköter hela ansökan direkt på fakturan.</p>
            </div>
          </div>
        </div>

        <ServiceSections {...storDifference} />
        <IncludedAccordion {...storIncluded} />

        <div className="svc-notices">
          <div className="brand-card-warning">
            {/* Q104: a ceiling of 20 % for storstädning, approved by the
                customer before any extra work. */}
            <strong>Viktig information:</strong> Vid kraftig nedsmutsning kan ett pristillägg på upp
            till {SOILING_SURCHARGE_MAX_PERCENT.deepcleaning} procent tillkomma. Du informeras alltid
            på plats och ska godkänna pristillägget innan vi utför något extra arbete.{" "}
            <strong>OBS!</strong> Fönsterputs ingår inte, men kan bokas som tillval i beräkningen
            nedan till ett lägre pris än om du bokar den separat.
          </div>
        </div>

        {/* Before the calculator: step 1 points at it. */}
        <HowItWorks {...storSteps} />

        {/* Form + Summary Section */}
        <div className="row">
          <div className="col-lg-6">
            {/* The heading lives inside the card, like "Summering" in the summary. */}
            <form className="deep-cleaning-form" onSubmit={(e) => e.preventDefault()}>
              <h3 id="berakna-pris">Beräkna pris</h3>
              <div className="form-group">
                <label htmlFor="size">Storlek i m²</label>
                <input
                  type="number"
                  id="size"
                  className={`form-control${area.status === "invalid" ? ` ${invalidClass}` : ""}`}
                  placeholder="Ange storlek"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  aria-invalid={area.status === "invalid" || undefined}
                  aria-describedby={area.message ? "size-error" : undefined}
                  required
                />
                <FieldError id="size-error">{area.message}</FieldError>
              </div>

              <div className="form-group">
                <label>Tillvalstjänster</label>
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="forrad"
                    checked={hasForrad}
                    onChange={(e) => setHasForrad(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="forrad">
                    {`Balkong/Förråd - ${DEEP_CLEANING_EXTRAS.forrad} kr/timme`} <RutTag />
                  </label>
                </div>
                {hasForrad && (
                  <small className="form-text text-muted">
                    Antalet timmar bedöms på plats, så beloppet ingår inte i summan nedan. Du får
                    det i vårt prisförslag.
                  </small>
                )}

                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="fonsterputs"
                    checked={hasWindows}
                    onChange={(e) => {
                      setHasWindows(e.target.checked);
                      if (!e.target.checked) setWindowRooms("");
                    }}
                  />
                  <label className="form-check-label" htmlFor="fonsterputs">
                    Fönsterputsning <RutTag />
                  </label>
                </div>
                <small className="form-text text-muted">
                  Fönsterputsning ingår inte i ordinarie storstädning men kan bokas som
                  tilläggstjänst till ett lägre pris tillsammans med din storstädning.
                </small>
                {hasWindows && (
                  <div className="form-group mt-2">
                    <label htmlFor="fonsterputsStorlek">Välj bostadens storlek</label>
                    <select
                      id="fonsterputsStorlek"
                      className="form-control"
                      value={windowRooms}
                      onChange={(e) => setWindowRooms(e.target.value)}
                      required
                    >
                      <option value="">Välj storlek</option>
                      {WINDOW_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <DateTimeField
                date={date}
                inputRef={dateInputRef}
                conflict={flow.isConflict(date.dateTime)}
              />
              <div className="form-group">
                <label htmlFor="contactPreference">Kontaktmetod</label>
                <select
                  id="contactPreference"
                  className="form-control"
                  value={contactPreference}
                  onChange={(e) => setContactPreference(e.target.value)}
                  required
                >
                  <option value="">Välj kontaktmetod</option>
                  <option value="call">Bli uppringd</option>
                  <option value="visit">Få ett hembesök</option>
                </select>
              </div>
            </form>
          </div>

          {/* Summary Section */}
          <div className="col-lg-6">
            <BookingSummary
              privateCustomer
              mode={needsQuote ? "quote" : "book"}
              hint={needsQuote ? "" : hint}
              onBook={flow.openContact}
              onQuote={() => setShowQuote(true)}
              quoteNote={`Storstädning av bostäder över ${DEEP_CLEANING_QUOTE_ABOVE_AREA} m² prissätter vi med en offert. Skicka en förfrågan så återkommer vi.`}
            >
              <li>
                <strong>Storlek:</strong> {describeArea(area)}
              </li>
              <li>
                <strong>Baspris:</strong> {needsQuote ? "Offereras" : <RutPrice amount={basePrice} />}
              </li>
              <li>
                <strong>Tillägg:</strong> {extrasLabel || "Inga"}
              </li>
              <li>
                <strong>Önskat datum och tid:</strong> {describeDate(date)}
              </li>
              <li>
                <strong>Kontaktmetod:</strong> {CONTACT_PREFERENCES[contactPreference] || NOT_SET}
              </li>
              <li>
                <strong>Preliminärt totalpris:</strong>{" "}
                {needsQuote ? "Offereras" : <RutPrice amount={totalPrice} />}
              </li>
              {hasForrad && !needsQuote && (
                <li className="text-muted">
                  Balkong/Förråd debiteras per timme och ingår inte i summan ovan.
                </li>
              )}
            </BookingSummary>
          </div>

          {flow.contactOpen && (
            <div className="col-lg-12">
              <BookingContactForm
                buildPayload={buildPayload}
                blockedHint={needsQuote ? QUOTE_ONLY_HINT : hint}
                focusSignal={flow.focusSignal}
                dateInputRef={dateInputRef}
                onConflict={flow.markConflict}
                onSuccess={handleBooked}
              />
            </div>
          )}

          {flow.confirmation && (
            <div className="col-lg-12">
              <BookingConfirmation {...flow.confirmation} onDismiss={flow.dismissConfirmation} />
            </div>
          )}
        </div>
      </div>

      <QuoteModal
        open={showQuote}
        onClose={() => setShowQuote(false)}
        service="Storstädning"
        details={quoteDetails}
      />

      <Footer />
    </>
  );
};

export default DeepCleaning;

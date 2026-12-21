// "Alltid hos Aurel" — what a private customer always gets, whichever service
// they ask for (Textosweb.docx, 2026-11-26).
//
// It is written once here because it is shown in two places: as a bare list
// beside the booking form (components/Booking/BookingSummary.js) and as the
// trust band on the home page and Om oss (components/Common/AlltidHosAurel.js).
// Two copies of a list of promises is how the two drift, and a customer who is
// promised four things by the form and three by the page has caught us out.
//
// Every line is a claim the company has to keep, so none of it may be written
// from a template:
//   - Kollektivavtal: the client's own wording, confirmed 2026-11-28. That
//     confirmation is also what let pages/karriar.js name it again; the rest of
//     the terms of employment there are still unconfirmed and stay unwritten.
//   - Ansvarsförsäkring: Q108, confirmed by the client on 2026-10-15. The
//     insurer and the sum insured were never given and must not be written.
//   - Nöjd kund-garanti: deliberately carries no number of hours. The site
//     still says 24 h in one place and 48 h in another, and FaqContent.js keeps
//     an [ATT BEKRÄFTA] on it; a figure here would be a fourth version.
//   - 100 % eldrivna servicebilar: the client wrote it himself on 2026-12-14.
//     It is a claim about the whole fleet, so it has to stay true of every car
//     the company drives, not most of them.

/**
 * The three a customer is actually afraid of — who employs the cleaner, who
 * pays if something breaks, what happens if the job is bad — with the one line
 * each that answers the fear. The trust band gives these a card.
 */
export const PILLARS = [
  {
    key: "kollektivavtal",
    title: "Kollektivavtal",
    text: "Vår personal är anställd på kollektivavtalade villkor.",
  },
  {
    key: "forsakring",
    title: "Ansvarsförsäkring",
    text: "Vi har giltig företags- och ansvarsförsäkring. Försäkringsbevis visas på begäran.",
  },
  {
    key: "garanti",
    title: "Nöjd kund-garanti",
    text: "Blir något inte bra gör vi om det – utan extra kostnad.",
  },
];

/**
 * True of every job too, but about money rather than trust, so the trust band
 * puts them under the three cards instead of letting them compete.
 */
export const EXTRAS = [
  "RUT-avdraget dras direkt på fakturan",
  "Kostnadsfri och ej bindande förfrågan",
  // The client's own claim, written by him on 2026-12-14, and the reason this
  // list is six lines: three and three fill the band evenly.
  "100 % eldrivna servicebilar",
];

/** All six, in order, for the short list beside the booking form. */
export const ALWAYS_LABELS = [...PILLARS.map((p) => p.title), ...EXTRAS];

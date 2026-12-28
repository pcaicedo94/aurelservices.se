// "Hur hittade du oss?" — the one question that tells, at the month-3 review
// of the 2027 growth plan, which channel brought each request: Google search,
// Google ads, the Google Business Profile, Instagram, LinkedIn, the e-mails to
// BRF boards, an AI assistant (llms.txt) or a recommendation.
//
// Optional on every form, so it never stands between a visitor and a request.
// The contact endpoint gets it as a detail row; the booking endpoint gets it
// under FOUND_VIA_KEY and labels it itself (utils/bookingRules.js and
// php/lib/BookingRules.php repeat FOUND_VIA_DETAIL_LABEL: keep the three equal).

export const FOUND_VIA_KEY = "foundVia";

// What the visitor reads above the select.
export const FOUND_VIA_LABEL = "Hur hittade du oss?";

// What the office reads in the mail and what is stored with a booking.
export const FOUND_VIA_DETAIL_LABEL = "Hittade oss via";

// Words a visitor recognises, not channel names: "Annons på Google" and
// "Sökning på Google" are kept apart because they are paid and free traffic.
export const FOUND_VIA_OPTIONS = [
  "Sökning på Google",
  "Annons på Google",
  "Google Maps",
  "Instagram eller Facebook",
  "LinkedIn",
  "ChatGPT eller annan AI-tjänst",
  "E-post från Aurel",
  "Rekommendation",
  "Annat",
];

// The detail row for the contact endpoint, or nothing when it was left empty.
export const foundViaDetail = (value) => {
  const answer = String(value ?? "").trim();
  return answer ? { [FOUND_VIA_DETAIL_LABEL]: answer } : {};
};

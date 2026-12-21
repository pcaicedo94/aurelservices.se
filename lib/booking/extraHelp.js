// The free-text field the client asked for on 2026-12-14 ("Ultimos detalles
// web.docx", item 11): one place for anything the calculator does not ask
// about, on every private booking form.
//
// The label is also quoted in the storstädning copy, which tells the visitor
// to ask for the quoted tilläggstjänster here, so it lives in one place and
// the two can never drift apart.
export const EXTRA_HELP_KEY = "extraHelp";

export const EXTRA_HELP_LABEL = "Är det något mer du behöver hjälp med?";

// Matches MAX_FIELD_LENGTH in utils/bookingRules.js and php/lib/BookingRules.php:
// the server trims to 300 characters, so the field says so instead of letting
// the visitor write more and lose it.
export const EXTRA_HELP_MAX_LENGTH = 300;

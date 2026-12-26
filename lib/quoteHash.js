// The fragment that sends a visitor straight to a service's own quote form:
// /tjanster/snorojning#begar-offert opens the snöröjning form with the
// snöröjning questions in it.
//
// It lives in its own module because both halves need it and neither can
// import the other: lib/chatbot/tree.js writes the links and is walked by
// scripts/qa-chatbot.mjs under plain node, which cannot load a React hook,
// while components/Common/useQuoteHash.js reads the fragment in the browser.
export const QUOTE_HASH = "#begar-offert";

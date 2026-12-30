// Browser half of lib/origin.js: reads where the visit came from once, when the
// site is opened in this tab, and keeps it in this module's memory.
//
// Nothing is written to the browser — no cookie, no localStorage, no
// sessionStorage — so no consent banner is needed and the privacy policy's
// "no cookies for statistics" stays true. The value lives as long as the tab
// stays on the site (Next.js navigates without reloading), is lost when the
// tab is closed, and leaves only inside a form the visitor chooses to send.
//
// Imported by pages/_app.js so it runs when the app starts, before the router
// can change the address; the forms import originFields() from here.

import { describeOrigin, ORIGIN_SOURCE_KEY, ORIGIN_LANDING_KEY } from "./origin.js";

let origin = null;

function capture() {
  if (origin || typeof window === "undefined") return origin;
  try {
    origin = describeOrigin({
      search: window.location.search,
      referrer: document.referrer,
      pathname: window.location.pathname,
      host: window.location.hostname,
    });
  } catch {
    // Never let measuring stand between a visitor and a request.
    origin = null;
  }
  return origin;
}

capture();

/** The two fields every form adds to what it posts; empty on the server. */
export function originFields() {
  const visit = capture();
  return visit ? { [ORIGIN_SOURCE_KEY]: visit.source, [ORIGIN_LANDING_KEY]: visit.landing } : {};
}

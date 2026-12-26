import { useEffect } from "react";
import { QUOTE_HASH } from "../../lib/quoteHash";

// The chatbot's "Begär offert" sends the visitor to this service's own quote
// form, not to the general contact page: /tjanster/snorojning#begar-offert
// opens the snöröjning form with the snöröjning questions in it. Before this
// hook every one of those links went to /kontakt, whatever service the
// conversation was about.
//
// The fragment is read on arrival and on every hashchange, because Next's
// client router leaves the hash to the browser. It is dropped as soon as the
// form opens, for two reasons: a reload must not re-open a form the visitor
// closed, and the same link has to work a second time - an identical hash
// fires no hashchange event, so without clearing it the second click would do
// nothing.
//
// The fragment itself is in lib/quoteHash.js, shared with the chatbot tree.

/**
 * @param {(open: boolean) => void} setOpen The useState setter of the page's
 *   quote modal. A setter, not a closure, so the effect runs once: useState
 *   setters keep their identity between renders.
 */
export default function useQuoteHash(setOpen) {
  useEffect(() => {
    const openOnHash = () => {
      if (window.location.hash !== QUOTE_HASH) return;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setOpen(true);
    };
    openOnHash();
    window.addEventListener("hashchange", openOnHash);
    return () => window.removeEventListener("hashchange", openOnHash);
  }, [setOpen]);
}

// The company's figures, written once.
//
// The home page shows them, and scripts/build-llms.mjs repeats them in
// public/llms.txt for AI assistants. Two copies of a number is how one of them
// goes stale, so both read this file.
//
// Each figure is a claim the company has to stand behind. All three were
// confirmed by the client; 400+ was raised from 200 on 2026-11-28. A fourth
// card, "3 Stora byggföretag", was removed the same day: the three construction
// clients are shown as logos instead, where the claim carries its own proof.
// Do not add a figure here that the client has not confirmed.

export const YEARS_IN_BUSINESS = 18;

export const STATS = [
  { value: "250+", label: "nöjda kunder" },
  { value: "400+", label: "städade hem" },
];

// The construction companies the home page shows under "Företag som anlitar
// oss". They are clients, not partners: the byggtjänster partners who carry out
// renovation work are a different relationship and are not named anywhere.
export const CLIENT_COMPANIES = [
  { name: "Recab", src: "/images/partner/recab.jpeg" },
  { name: "Swerock", src: "/images/partner/swerock.jpeg" },
  { name: "Lambertsson", src: "/images/partner/lambertsson.jpeg" },
];

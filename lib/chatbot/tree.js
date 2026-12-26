// The chatbot's conversation, as data. components/ChatBot/FAQbot.js only walks
// this tree; it writes no copy of its own. scripts/qa-chatbot.mjs walks the
// same export, which is why the tree lives outside the component.
//
// Two rules hold the file together:
//
//   1. Not one amount is written out. Every figure comes from lib/pricing.js,
//      which reads config/prices.json, so a rate the client changes can never
//      leave the bot quoting last year's price. Before this module the bot
//      promised "180 kr/timme" and "195 kr per timme" for hemstädning while
//      the calculator on the same site charged 200–270 kr.
//   2. A service with no rate in the data is never given one. Everything under
//      /foretag/ is quoted after a free site visit, and so are the private
//      services that have no price list, so those answers say exactly that.
//
// Where the client has not answered yet — marked [ATT BEKRÄFTA] in
// components/Faq/FaqContent.js or pendingConfirmation in config/prices.json —
// the answer says what we do know and sends the visitor to the contact form
// instead of inventing the rest. Q90, Q92 and Q101-Q110, answered on
// 2026-10-15, took cancellation, keys and access, a denied RUT deduction,
// heavy soiling, when a booking is closed, insurance and payment out of that
// group, so those answers now state the terms instead of deferring.
import {
  CANCELLATION_NOTICE_DAYS,
  CANCELLATION_NOTICE_HOURS,
  CONTAINER_CLEANING_TIERS,
  CONTAINER_MAX_UNITS_ONLINE,
  CONTAINER_VISITS_PER_WEEK,
  CONTAINER_WEEKS_PER_MONTH,
  containerCleaningPricePerUnit,
  DEEP_CLEANING_EXTRAS,
  DEEP_CLEANING_WINDOW_PRICES,
  DEEP_CLEANING_MIN_AREA,
  DEEP_CLEANING_QUOTE_ABOVE_AREA,
  DEEP_CLEANING_TIERS,
  deepCleaningBasePrice,
  HOME_MONTHLY_RATE,
  HOME_ONETIME_RATES,
  HOME_WEEKDAY_RATES,
  INVOICE_FEE,
  MIN_BILLABLE_HOURS,
  MOVE_GUARANTEE_HOURS,
  MOVE_CLEANING_EXTRAS,
  MOVE_CLEANING_MIN_AREA,
  MOVE_CLEANING_QUOTE_ABOVE_AREA,
  MOVE_CLEANING_TIERS,
  NO_ACCESS_FEE_MAX_PERCENT,
  NOTICE_PERIOD_MONTHS,
  OFFICE_FREQUENCIES,
  PAYMENT_TERMS_DAYS,
  RESPONSE_TIME_HOURS,
  SOILING_SURCHARGE_MAX_PERCENT,
  TRIAL_CLEANING_ADJUST_DAYS,
  WINDOW_BALCONY_PRICE,
  WINDOW_EXTRA_BAGE_PRICES,
  WINDOW_INCLUDED_BAGAR_PER_ROOM,
  WINDOW_QUOTE_ABOVE_AREA,
  WINDOW_QUOTE_FROM_ROOMS,
  WINDOW_ROOM_PRICES,
} from "../pricing.js";
import { formatPrice, joinSwedish } from "../booking/format.js";
import { FIRST_START_HOUR, LAST_START_HOUR, LEAD_DAYS } from "../booking/rules.js";
import { QUOTE_HASH } from "../quoteHash.js";

/**
 * @typedef {Object} ChatLink
 * @property {string} href  Internal path, optionally with a #fragment.
 * @property {string} label Link text.
 */

/**
 * @typedef {Object} ChatOption
 * @property {string} label What the button says, and what the visitor's own
 *                          message then reads.
 * @property {string} next  Id of the node the button opens.
 */

/**
 * @typedef {Object} ChatNode
 * @property {string} id
 * @property {string} message             What the bot says.
 * @property {ReadonlyArray<ChatLink>} links
 * @property {ReadonlyArray<ChatOption>} options  Never empty: no dead ends.
 */

export const ROOT_ID = "root";
export const QUOTE_ID = "offert";
export const CONTACT_ID = "kontakt";
const PRIVATE_MENU_ID = "menu.privat";
const BUSINESS_MENU_ID = "menu.foretag";

const PHONE = "076-045 02 28";
const EMAIL = "info@aurelservice.se";

const hour = (value) => `${String(value).padStart(2, "0")}:00`;
const BOOKING_WINDOW = `mellan ${hour(FIRST_START_HOUR)} och ${hour(LAST_START_HOUR)}`;

/* ---------------------------- price sentences ----------------------------- */
// Each helper turns the data into Swedish; none of them holds an amount.

// "upp till 50 kvm", "51–70 kvm", "från 151 kvm".
function bandLabel(tiers, index, minArea) {
  const from = index === 0 ? minArea : tiers[index - 1].maxSqm + 1;
  const { maxSqm } = tiers[index];
  if (maxSqm === null) return `från ${from} kvm`;
  if (index === 0) return `upp till ${maxSqm} kvm`;
  return `${from}–${maxSqm} kvm`;
}

const deepBands = joinSwedish(
  DEEP_CLEANING_TIERS.map(
    (tier, index) =>
      `${bandLabel(DEEP_CLEANING_TIERS, index, DEEP_CLEANING_MIN_AREA)} kostar ${formatPrice(
        deepCleaningBasePrice(tier.maxSqm)
      )}`
  )
);

// Every 2027 band is a rate per m² with a floor under it, and quoting the rate
// on its own would understate every small home: 55 kr/kvm reads as 2 805 kr for
// 51 kvm, where the band's minimum makes it 3 290 kr. So both numbers are said.
const moveBands = joinSwedish(
  MOVE_CLEANING_TIERS.map((tier, index) => {
    const label = bandLabel(MOVE_CLEANING_TIERS, index, MOVE_CLEANING_MIN_AREA);
    if (tier.price !== null) return `${label} kostar ${formatPrice(tier.price)} som fast pris`;
    const rate = `${label} kostar ${formatPrice(tier.pricePerSqm)} per kvm`;
    return tier.minPrice === null ? rate : `${rate}, minst ${formatPrice(tier.minPrice)}`;
  })
);

const windowRoomBands = joinSwedish(
  Object.entries(WINDOW_ROOM_PRICES).map(
    ([rooms, price]) => `${rooms} rum och kök ${formatPrice(price)}`
  )
);

const officeRates = joinSwedish(
  Object.values(OFFICE_FREQUENCIES).map(
    (plan) => `${formatPrice(plan.hourlyRate)} per timme vid ${plan.label.toLowerCase()}`
  )
);

// Dearest and cheapest rate per site hut, so the span can be named without
// listing all sixteen combinations.
const containerRates = CONTAINER_CLEANING_TIERS.flatMap((tier) =>
  CONTAINER_VISITS_PER_WEEK.map((visits) => containerCleaningPricePerUnit(tier.minUnits, visits))
).filter((price) => price !== null);
const containerFewestVisits = CONTAINER_VISITS_PER_WEEK[0];
const containerMostVisits = CONTAINER_VISITS_PER_WEEK[CONTAINER_VISITS_PER_WEEK.length - 1];

// Since 2026-12-14 a storstädning has two add-ons in the calculator, and the
// three that left it are quoted instead (config/prices.json,
// services.deepcleaning.quotedTillaggstjanster).
const deepExtras = joinSwedish([
  `balkong eller förråd ${formatPrice(DEEP_CLEANING_EXTRAS.forrad)} per timme`,
  `fönsterputsning från ${formatPrice(DEEP_CLEANING_WINDOW_PRICES[1])} för 1 rum och kök`,
]);

const deepQuotedExtras = joinSwedish([
  "invändig rengöring av kyl och frys",
  "invändig rengöring av diskmaskin",
  "invändig rengöring av skåp och garderober",
]);

const moveExtras = joinSwedish([
  `städning av biytor som förråd, garage och balkong ${formatPrice(
    MOVE_CLEANING_EXTRAS.biytor
  )} per uppskattad timme`,
  `fönsterputsning av inglasad balkong ${formatPrice(MOVE_CLEANING_EXTRAS.inglasadBalkong)}`,
]);

/* ------------------------------ sales terms ------------------------------- */

const RUT = `Som privatperson får du RUT-avdrag på upp till 50 procent av arbetskostnaden, och vi drar av det direkt på fakturan.`;
const PRIVATE_BASIS = `Priset är inklusive moms och efter RUT-avdrag.`;
const PRIVATE_BASIS_PLURAL = `Priserna är inklusive moms och efter RUT-avdrag. Priset i kalkylatorn är preliminärt: vi bekräftar det slutliga priset, och ett eventuellt resetillägg, innan du bokar.`;
const BUSINESS_BASIS = `Företagspriser anges exklusive moms, är alltid uppskattningar som förhandlas och RUT-avdrag gäller inte för företag eller bostadsrättsföreningar.`;
const SITE_VISIT = `Vi bokar ett kostnadsfritt platsbesök, går igenom behoven på plats och lämnar sedan en offert.`;
const MIN_HOURS = `Minsta debitering är ${MIN_BILLABLE_HOURS} timmar.`;
// Q104: a ceiling, never a flat figure, and nothing extra is done until the
// customer has said yes on site. The 2027 list stopped the two services
// sharing one ceiling — storstädning 20 %, flyttstädning 25 % — so the answer
// is built per service and the bot can no longer quote the wrong one.
const soiling = (service) => {
  const percent = SOILING_SURCHARGE_MAX_PERCENT[service];
  return `Priset utgår från att bostaden är i normalt skick. Är den kraftigt nedsmutsad kan ett pristillägg på upp till ${percent} procent tillkomma, och vid extrem nedsmutsning gör vi en separat bedömning där priset kan justeras utöver ${percent} procent. Du får alltid veta det på plats och ska godkänna tillägget innan vi utför något extra arbete. Godkänner du det inte utför vi bara det som ryms inom den ursprungliga beställningen, eller avbryter uppdraget efter överenskommelse – då kan vi inte garantera det avtalade slutresultatet.`;
};
// Q101: the one deadline written both ways, so the bot, the FAQ and the
// villkor cannot look like they hold three different rules.
const CANCELLATION_DEADLINE = `${CANCELLATION_NOTICE_HOURS} timmar (${CANCELLATION_NOTICE_DAYS} dagar)`;

/* -------------------------------- services -------------------------------- */
// One entry per service on the site. `calculator` is the anchor of the price
// form on the page; a service without one is quoted.

const SERVICE_LIST = [
  {
    id: "hemstadning",
    label: "Hemstädning",
    segment: "private",
    page: "/tjanster/hemstadning",
    calculator: true,
    includes:
      "Vid varje hemstädning dammsuger vi golv och mattor, våttorkar golven, rengör köket med bänkar, spis och diskho, gör rent badrum och toalett, torkar av ytor, möbler och fönsterbrädor och tömmer soporna. Fönsterputsning och storstädning är egna tjänster som du bokar vid sidan av hemstädningen.",
    price: `Hemstädning har timpris. ${PRIVATE_BASIS} Städar vi varje vecka eller varannan vecka kostar timmen ${formatPrice(
      HOME_WEEKDAY_RATES.mondayToWednesday
    )} måndag till onsdag, ${formatPrice(
      HOME_WEEKDAY_RATES.thursdayToFriday
    )} torsdag och fredag och ${formatPrice(
      HOME_WEEKDAY_RATES.saturday
    )} på lördagar. En gång i månaden kostar ${formatPrice(
      HOME_MONTHLY_RATE
    )} per timme. En enstaka hemstädning kostar ${formatPrice(
      HOME_ONETIME_RATES.weekday
    )} per timme måndag till fredag och ${formatPrice(
      HOME_ONETIME_RATES.saturday
    )} på lördagar – då med vårt eget städmaterial. ${MIN_HOURS} I kalkylatorn på sidan får du priset för just din bostad.`,
    extras: [
      {
        question: "Hur ofta kan jag boka?",
        answer: `Du väljer själv: varje vecka, varannan vecka, en gång i månaden eller en enstaka städning. Återkommande städning gäller tills vidare med ${NOTICE_PERIOD_MONTHS} månaders uppsägningstid, och timpriset beror på hur ofta vi kommer och vilken veckodag du väljer.`,
      },
      {
        question: "Hur lång tid tar en städning?",
        answer: `Tiden beror på bostadens storlek och hur mycket som ska göras. Kalkylatorn på sidan visar hur många timmar vi uppskattar för din bostad, och vi bekräftar tiden innan första besöket. ${MIN_HOURS}`,
      },
      {
        question: "Vem håller med städmaterial?",
        answer:
          "Vid återkommande hemstädning håller du som kund med städprodukter och medel och ser till att trasorna är tvättade till nästa tillfälle. Vill du att vi tar med produkterna debiteras de och specificeras på månadsfakturan. Vid en enstaka hemstädning använder vi vårt eget städmaterial, och dammsugare väljer du själv: antingen tar du fram din egen, eller så tar vi med oss en. Vad produkterna kostar beror på hemmet, så de debiteras efter förbrukning.",
      },
    ],
  },
  {
    id: "storstadning",
    label: "Storstädning",
    segment: "private",
    page: "/tjanster/storstadning",
    calculator: true,
    includes:
      "Storstädning är en grundligare rengöring än den vanliga hemstädningen. Vi dammsuger och våttorkar alla golv, rengör köksluckor, bänkar, spis, ugn, fläkt och kakel, gör rent badrummet med dusch, kakel, toalett, tvättställ och speglar och torkar av dörrar, lister, element, lampor, hyllor och fönsterbrädor. Fönsterputsning ingår inte i storstädningen utan bokas som egen tjänst.",
    price: `Storstädning har fast pris efter bostadens storlek: ${deepBands}. ${PRIVATE_BASIS} Är bostaden större än ${DEEP_CLEANING_QUOTE_ABOVE_AREA} kvm lämnar vi offert i stället. Tillägg väljer du i kalkylatorn på sidan.`,
    extras: [
      {
        question: "Vilka tillägg kan jag välja?",
        answer: `Till en storstädning kan du lägga till ${deepExtras}. Vi hjälper dig också med ${deepQuotedExtras}, och de prissätter vi i samband med din förfrågan. Alla priser är inklusive moms och efter RUT-avdrag.`,
      },
      {
        question: "Hur ofta bör man storstäda?",
        answer:
          "De flesta storstädar en eller två gånger om året, till exempel inför en högtid, vid säsongsbyte eller efter en renovering. Hur ofta som passar beror på bostadens storlek, hur många ni är och om det finns husdjur.",
      },
      {
        question: "Vad händer om bostaden är extra smutsig?",
        answer: soiling("deepcleaning"),
      },
    ],
  },
  {
    id: "flyttstadning",
    label: "Flyttstädning",
    segment: "private",
    page: "/tjanster/flyttstadning",
    calculator: true,
    includes:
      "Vid flyttstädning rengör vi hela bostaden från golv till tak: tak, väggar, dörrar, karmar och lister, köket med vitvaror, badrummet, skåp och lådor. Fönsterputsning ingår – spröjsade fönster undantagna. Biytor som förråd, garage och balkong lägger du till vid bokningen. Av arbetsmiljöskäl flyttar vi inte tunga vitvaror.",
    price: `Flyttstädning prissätts efter bostadens storlek: ${moveBands}. ${PRIVATE_BASIS} Kvadratmeterpriset gäller hela ytan, och du betalar alltid det högsta av kvadratmeterpriset och intervallets minimipris – aldrig båda. Är bostaden större än ${MOVE_CLEANING_QUOTE_ABOVE_AREA} kvm lämnar vi offert i stället. Kalkylatorn på sidan räknar ut exakt pris för din bostad.`,
    extras: [
      {
        question: "Vilka tillägg kan jag välja?",
        answer: `Till en flyttstädning kan du lägga till ${moveExtras}. Alla priser är inklusive moms och efter RUT-avdrag.`,
      },
      {
        // The 2027 list put flyttstädning at 25 %, above storstädning's 20 %,
        // so the bot has to be able to say so instead of quoting the figure
        // that belongs to the other service.
        question: "Vad händer om bostaden är extra smutsig?",
        answer: soiling("movecleaning"),
      },
      {
        question: "Hur förbereder jag bostaden?",
        answer:
          "Bäst resultat får vi om bostaden är helt tom, så att vi når alla ytor. Lämna gärna el och vatten på, och berätta i förväg om du har känsliga material som marmor, mässing eller natursten. Är bostaden inte tömd städar vi runt det som står kvar – säg bara till i förväg så planerar vi besöket efter det.",
      },
      {
        question: "Kan ni ta bort fläckar på väggarna?",
        answer:
          "Vi tar bort synliga fläckar på väggar och tak i den mån det går utan att skada ytan. Kraftiga fläckar, missfärgningar, färg, fett och skador ingår inte i städningen.",
      },
      {
        question: "Gäller det här även för företagslokaler?",
        answer:
          "Nej. Priserna och kalkylatorn här gäller bostäder. Ska ett företag eller en bostadsrättsförening flyttstäda en lokal är det en egen tjänst som vi alltid offererar efter ett platsbesök.",
        links: [{ href: "/foretag/flyttstadning", label: "Flyttstädning för företag" }],
      },
    ],
  },
  {
    id: "fonsterputs",
    label: "Fönsterputsning",
    segment: "private",
    page: "/tjanster/fonsterputs",
    calculator: true,
    includes:
      "Vi putsar fönsterrutornas samtliga åtkomliga sidor, både invändigt och utvändigt, och tar med all utrustning och alla rengöringsmedel. Rengöring av persienner och fönsterbleck ingår inte.",
    price: `Fönsterputsning har fast pris efter antal rum: ${windowRoomBands}. ${PRIVATE_BASIS} Har bostaden ${WINDOW_QUOTE_FROM_ROOMS} rum och kök eller fler, eller är den större än ${WINDOW_QUOTE_ABOVE_AREA} kvm, lämnar vi offert. Vill du bara få en inglasad balkong putsad kostar det från ${formatPrice(
      WINDOW_BALCONY_PRICE
    )}.`,
    extras: [
      {
        question: "Vilka tillägg finns det?",
        answer: `I rumspriset ingår ${WINDOW_INCLUDED_BAGAR_PER_ROOM} bågar per rum. Har bostaden fler kostar varje båge därutöver ${formatPrice(
          WINDOW_EXTRA_BAGE_PRICES.plain
        )}, eller ${formatPrice(
          WINDOW_EXTRA_BAGE_PRICES.sprojs
        )} om fönstren har spröjs – det räknar kalkylatorn ut när du fyller i antalet bågar. Är fönstren överhängda, svåråtkomliga eller kraftigt nedsmutsade lämnar vi en offert i stället, för då behöver vi se dem först.`,
      },
      {
        question: "Hur ofta bör jag putsa fönster?",
        answer:
          "De flesta putsar fönstren två till fyra gånger om året, ofta på våren och på hösten. Bor du nära en större väg eller vid vatten kan det behövas lite oftare.",
      },
      {
        question: "Behöver jag förbereda något?",
        answer:
          "Flytta gärna undan gardiner, blommor och saker från fönsterbrädorna så att vi kommer åt. Berätta i förväg om du har känsliga material som marmor eller natursten. Vi tar med allt material och alla redskap som behövs.",
      },
      {
        question: "Gäller det här även för företagslokaler?",
        answer:
          "Nej. Rumspriserna här gäller bostäder. Fönsterputsning för företag och bostadsrättsföreningar är en egen tjänst som vi offererar efter ett platsbesök, exklusive moms.",
        links: [{ href: "/foretag/fonsterputs", label: "Fönsterputsning för företag" }],
      },
    ],
  },
  {
    id: "flytthjalp",
    label: "Flytthjälp",
    segment: "private",
    page: "/tjanster/flytthjalp",
    calculator: false,
    includes:
      "Vi hjälper till med packning vid behov, transport av möbler och tillhörigheter, bärhjälp och lastning samt montering och demontering av möbler. Vi tar både mindre flyttar och större uppdrag, och många kombinerar flytthjälpen med en flyttstädning.",
    price: `Flytthjälp har ingen prislista – priset beror på hur mycket som ska flyttas, hur långt och hur många vi behöver vara. ${SITE_VISIT} Om RUT-avdrag kan användas för just din flytt tar vi upp det i offerten.`,
    extras: [
      {
        question: "Kan jag boka flytthjälp och flyttstädning tillsammans?",
        answer:
          "Ja, det är vanligt och ofta smidigast: vi flyttar ut och flyttstädar bostaden efteråt. Berätta i förfrågan att du vill ha båda, så planerar vi dagarna i rätt ordning och lämnar pris på allt.",
        links: [{ href: "/tjanster/flyttstadning", label: "Flyttstädning för privatpersoner" }],
      },
    ],
  },
  {
    id: "mattvatt",
    label: "Mattvätt",
    segment: "private",
    page: "/tjanster/mattvatt",
    calculator: false,
    includes:
      "Vi djuprengör mattan, tar bort fläckar och smuts och anpassar metoden efter mattans material. Resultatet blir en fräschare matta, bättre inomhusmiljö och längre livslängd.",
    price: `Mattvätt har ingen prislista – priset beror på mattans storlek, material och skick. ${SITE_VISIT} Vi tar både enstaka tvättar och återkommande underhåll.`,
    extras: [],
  },
  {
    id: "tradgardsskotsel",
    label: "Trädgårdsskötsel",
    segment: "private",
    page: "/tjanster/tradgardsskotsel",
    calculator: false,
    includes:
      "Vi klipper gräs, rensar ogräs, beskär buskar och träd, krattar löv, städar trädgården och sköter allmänt underhåll under hela säsongen.",
    price: `Trädgårdsskötsel har ingen prislista – priset beror på trädgårdens storlek och vad som ska göras. ${SITE_VISIT} ${RUT} Avdraget gäller löpande underhåll som gräsklippning, ogräsrensning och beskärning, men inte nyanläggning eller större förändringar av trädgården.`,
    extras: [],
  },
  {
    id: "snorojning",
    label: "Snöröjning",
    segment: "private",
    page: "/tjanster/snorojning",
    calculator: false,
    includes:
      "Vi skottar gångvägar och entréer, plogar parkeringar och uppfarter och halkbekämpar med sand eller salt. Vi röjer både vid snöfall enligt avtal och vid akuta behov.",
    price: `Snöröjning har ingen prislista – priset beror på ytan, hur ofta vi ska komma och väderförhållandena. ${SITE_VISIT} Som privatperson kan du i vissa fall använda RUT-avdrag för snöröjning av tomt och uppfart i direkt anslutning till bostaden; för gemensamma ytor som tillhör en förening eller ett företag gäller avdraget inte.`,
    extras: [
      {
        question: "Kan vi teckna avtal för hela vintern?",
        answer:
          "Ja. Vi erbjuder både enstaka uppdrag och löpande snöröjning enligt avtal, anpassat efter fastighetens behov. Skicka in en förfrågan före säsongen så hinner vi planera in er.",
      },
    ],
  },
  {
    id: "kontorsstadning",
    label: "Kontorsstädning",
    segment: "business",
    page: "/foretag/kontorsstadning",
    calculator: true,
    includes:
      "Kontorsstädning omfattar dammsugning och våttorkning av golv, tömning av papperskorgar, rengöring av kök och personalutrymmen, rengöring av toaletter och hygienutrymmen, avtorkning av skrivbord och ytor samt påfyllning av förbrukningsmaterial vid behov.",
    price: `Kontorsstädning prissätts per timme. Kalkylatorn på sidan räknar med ${officeRates}, och ${MIN_HOURS.toLowerCase()} ${BUSINESS_BASIS} ${SITE_VISIT}`,
    extras: [
      {
        question: "Hur ofta kan ni komma?",
        answer:
          "Vi lägger upp städningen efter verksamheten – allt från en gång i månaden till flera gånger i veckan, före eller efter arbetsdagen. Berätta hur lokalen används så föreslår vi ett schema i offerten.",
      },
      {
        question: "Hur får vi en offert?",
        answer: `${SITE_VISIT} Kalkylatorn på sidan ger er en första uppskattning, men det är offerten som gäller. ${BUSINESS_BASIS}`,
      },
    ],
  },
  {
    id: "bodstadning",
    label: "Bodstädning och etableringsstädning",
    menuLabel: "Bodstädning och etableringsstädning",
    segment: "business",
    page: "/foretag/bodstadning",
    calculator: true,
    includes:
      "Vi städar bodar, baracker och personalutrymmen på arbetsplatsen: etableringsstädning när bodarna ställs upp och sedan löpande städning under byggprojektet. Vi tar bort damm och smuts, dammsuger och våttorkar golv och ytor, rengör dörrar, karmar och fasta installationer samt kök och hygienutrymmen, och hanterar avfall vid behov. Städningen av själva bygget är en egen tjänst.",
    price: `Bodstädning prissätts per bod och städning, och priset beror på antal bodar och hur ofta vi kommer: från ${formatPrice(
      Math.max(...containerRates)
    )} per bod vid få bodar och ${containerFewestVisits} städning i veckan, ner till ${formatPrice(
      Math.min(...containerRates)
    )} per bod vid många bodar och ${containerMostVisits} städningar i veckan. Månadspriset är pris per bod gånger antal bodar gånger städningar per vecka gånger ${CONTAINER_WEEKS_PER_MONTH} veckor. Har ni fler än ${CONTAINER_MAX_UNITS_ONLINE} bodar lämnar vi offert. ${BUSINESS_BASIS}`,
    extras: [
      {
        question: "Vad gäller för byggstädning och slutstädning?",
        answer: `Städningen av själva bygget är en annan tjänst än bodstädningen. Byggstädning under projektet och slutstädning inför besiktning och överlämning har ingen prislista – omfattningen skiljer sig för mycket mellan projekten. ${SITE_VISIT} ${BUSINESS_BASIS}`,
        links: [{ href: "/foretag/byggstadning", label: "Läs mer om byggstädning" }],
      },
    ],
  },
  {
    id: "byggstadning",
    label: "Byggstädning",
    segment: "business",
    page: "/foretag/byggstadning",
    calculator: false,
    includes:
      "Vi gör byggstädning både under pågående byggprojekt och som slutstädning när arbetet är klart. Vi tar bort byggdamm och fint damm från alla tillgängliga ytor, dammsuger och torkar av lister, dörrar, dörrkarmar och fönsterbrädor, putsar fönster och rengör karmar och bågar, dammsuger och rengör golv efter golvmaterial, gör rent kök, arbetsytor och fasta installationer, rengör skåp, lådor och garderober in- och utvändigt, gör rent toaletter, badrum och sanitetsutrymmen och torkar av eluttag, strömbrytare och element där det går att göra säkert. Vi tar också bort etiketter, tejp och enklare skyddsmaterial där ytan tål det, och mindre mängder byggrester och emballage i samband med slutstädningen, så att lokalen lämnas redo för besiktning, överlämning eller inflyttning.",
    price: `Byggstädning har ingen prislista – omfattningen skiljer sig för mycket mellan projekten, och vi behöver se lokalerna innan vi kan säga vad det kostar. ${SITE_VISIT} ${BUSINESS_BASIS}`,
    extras: [
      {
        question: "Vad ingår inte i en byggstädning?",
        answer:
          "Bortforsling av större mängder byggavfall och grovsopor ingår inte, och inte heller borttagning av till exempel färg, cement, silikon och fogrester som kräver särskild behandling. Specialsanering och farligt avfall ingår inte i en vanlig byggstädning. Arbete som kräver byggställning eller särskild höjdutrustning bedöms separat. Vatten och el behöver normalt finnas på arbetsplatsen. Behöver ni något av det här säger ni bara till i förfrågan, så tar vi upp det i offerten.",
      },
      {
        question: "Vilka anlitar er för byggstädning?",
        answer:
          "Byggföretag och entreprenörer, fastighetsbolag och fastighetsägare, bostadsrättsföreningar, verksamheter som bygger om sina lokaler och privatpersoner som renoverar. Vi tar både mindre och större uppdrag, från en lägenhet eller lokal efter renovering till större byggprojekt och fastigheter, och vid större projekt anpassar vi bemanningen efter byggets etapper och tidsplan.",
      },
      {
        question: "Ska ni städa bodarna på arbetsplatsen?",
        answer:
          "Då är det bodstädning ni ska titta på i stället. Det är en egen tjänst för bodar, baracker och personalutrymmen, med pris per bod och städfrekvens.",
        links: [{ href: "/foretag/bodstadning", label: "Bodstädning och etableringsstädning" }],
      },
    ],
  },
  {
    id: "trappstadning",
    label: "Trappstädning",
    segment: "business",
    page: "/foretag/trappstadning",
    calculator: false,
    includes:
      "Vi sopar och våttorkar trappor och golv, rengör entréer och hissar, torkar av räcken, dörrar och handtag, gör rent lister, fönsterbrädor och andra ytor och tömmer papperskorgar vid behov.",
    price: `Trappstädning prissätts efter fastigheten – antal trapphus, våningar och hur ofta vi ska komma. ${SITE_VISIT} Vi städar enligt schema, till exempel en eller flera gånger per vecka. ${BUSINESS_BASIS}`,
    extras: [],
  },
  {
    id: "golvvard",
    label: "Golvvård",
    segment: "business",
    page: "/foretag/golvvard",
    calculator: false,
    includes:
      "Vi gör maskinell rengöring av golv, polering och ytbehandling, vaxning och boning samt djuprengöring av slitna golv. Vi arbetar med plastgolv, laminatgolv, trägolv, stengolv och klinker.",
    price: `Golvvård prissätts efter golvtyp, yta och hur slitet golvet är. ${SITE_VISIT} Vi tar både enstaka behandlingar och löpande underhåll. ${BUSINESS_BASIS}`,
    extras: [],
  },
  {
    id: "byggtjanster",
    label: "Byggtjänster",
    segment: "business",
    page: "/foretag/byggtjanster",
    calculator: false,
    includes:
      "Genom våra samarbetspartners inom bygg och renovering kan vi erbjuda renovering och mindre byggarbeten, reparationer och underhåll, montering och demontering, snickeriarbeten och måleriarbeten, inklusive målning av väggar, tak och snickerier. Själva arbetet utförs av samarbetspartnern inom respektive område; vi tar emot förfrågan, samordnar projektet och är den ni har avtal med och vänder er till.",
    price: `Byggtjänster prissätts efter projektets omfattning och har ingen prislista. ${SITE_VISIT} Privatpersoner kan i många fall använda ROT-avdrag och få upp till 30 procent avdrag på arbetskostnaden, och vi hanterar avdraget på fakturan. För företag och föreningar anges priset exklusive moms.`,
    extras: [
      {
        question: "Vem utför arbetet?",
        answer:
          "Vi samarbetar med etablerade företag inom bygg och renovering, och det är de som utför arbetet inom sitt område. Vi tar emot förfrågan, tar in rätt samarbetspartner, samordnar projektet och är den ni har avtal med och vänder er till hela vägen – så ni får en helhetslösning med ett enda kontaktnummer.",
      },
      {
        question: "Ska lokalen städas när bygget är klart?",
        answer:
          "Då är det byggstädning ni behöver. Det är en egen tjänst: vi tar bort byggdamm och rester och gör slutstädning inför besiktning, överlämning eller inflyttning.",
        links: [{ href: "/foretag/byggstadning", label: "Läs mer om byggstädning" }],
      },
    ],
  },
  {
    id: "foretag-flyttstadning",
    label: "Flyttstädning för företag",
    segment: "business",
    page: "/foretag/flyttstadning",
    calculator: false,
    includes:
      "Vi rengör lokalen från golv till tak: alla ytor, dammsugning och våttorkning av golv, dörrar, karmar, lister och kontaktpunkter, fönsterputsning in- och utvändigt, kök och personalutrymmen, toaletter och hygienutrymmen samt skåp, hyllor och fasta installationer. Vi kan också hjälpa till med själva flytten.",
    price: `Flyttstädning av en lokal har ingen prislista – priset beror på lokalens storlek, skick och vad besiktningen kräver. ${SITE_VISIT} ${BUSINESS_BASIS} Fast pris och kalkylator finns bara för flyttstädning av bostäder, som är en annan tjänst.`,
    extras: [
      {
        question: "Jag ska flyttstäda en bostad – gäller det här?",
        answer:
          "Nej. Den här tjänsten gäller företagslokaler. För bostäder har vi fast pris efter storlek, inklusive moms och efter RUT-avdrag, och du räknar ut priset direkt i kalkylatorn.",
        links: [{ href: "/tjanster/flyttstadning", label: "Flyttstädning för privatpersoner" }],
      },
    ],
  },
  {
    id: "foretag-fonsterputs",
    label: "Fönsterputsning för företag",
    segment: "business",
    page: "/foretag/fonsterputs",
    calculator: false,
    includes:
      "Vi putsar fönstren in- och utvändigt, rengör glasytorna till ett klart och fläckfritt resultat och torkar av karmar och kanter. Vi tar både enstaka uppdrag och regelbunden putsning enligt schema, med tider som stör verksamheten så lite som möjligt.",
    price: `Fönsterputsning för företag har ingen prislista – priset beror på antal fönster, höjd, åtkomst och hur ofta vi ska komma. ${SITE_VISIT} ${BUSINESS_BASIS} Rumspriserna på vår sida för privatpersoner gäller bara bostäder.`,
    extras: [
      {
        question: "Jag bor i lägenhet – gäller det här?",
        answer: `Nej. För bostäder har vi fast pris efter antal rum, inklusive moms och efter RUT-avdrag, och ${WINDOW_QUOTE_FROM_ROOMS} rum och kök eller mer än ${WINDOW_QUOTE_ABOVE_AREA} kvm offereras.`,
        links: [{ href: "/tjanster/fonsterputs", label: "Fönsterputsning för privatpersoner" }],
      },
    ],
  },
];

/** Every service the bot can talk about. @type {ReadonlyArray<Object>} */
export const CHAT_SERVICES = Object.freeze(
  SERVICE_LIST.map((service) => Object.freeze({ ...service }))
);

/* --------------------------------- nodes ---------------------------------- */

const nodes = new Map();

function node(id, message, { links = [], options }) {
  if (nodes.has(id)) throw new Error(`lib/chatbot/tree.js: duplicate node "${id}"`);
  if (!options.length) throw new Error(`lib/chatbot/tree.js: node "${id}" has no way out`);
  nodes.set(
    id,
    Object.freeze({
      id,
      message,
      links: Object.freeze(links.map((link) => Object.freeze({ ...link }))),
      options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
    })
  );
}

const toRoot = { label: "Till huvudmenyn", next: ROOT_ID };
const toQuote = { label: "Begär offert", next: QUOTE_ID };
const toContact = { label: "Kontakta oss", next: CONTACT_ID };

const serviceId = (service) => `tjanst.${service.id}`;
const menuOf = (service) => (service.segment === "private" ? PRIVATE_MENU_ID : BUSINESS_MENU_ID);

// Page link plus, when the page prices the service itself, the calculator.
function serviceLinks(service) {
  const links = [{ href: service.page, label: `Läs mer om ${service.label.toLowerCase()}` }];
  if (service.calculator) {
    links.push({ href: `${service.page}#berakna-pris`, label: "Räkna ut ditt pris" });
  }
  return links;
}

/* root */

node(
  ROOT_ID,
  "Hej och välkommen till Aurel Städ & Allservice! Jag svarar på frågor om alla våra tjänster, vad de kostar och hur du bokar. Vad vill du veta mer om?",
  {
    options: [
      { label: "Tjänster för privatpersoner", next: PRIVATE_MENU_ID },
      { label: "Tjänster för företag och BRF", next: BUSINESS_MENU_ID },
      { label: "Priser, RUT och betalning", next: "info.priser" },
      { label: "Boka, avboka och garanti", next: "info.boka" },
      toQuote,
      toContact,
    ],
  }
);

/* service menus */

const servicesIn = (segment) => SERVICE_LIST.filter((service) => service.segment === segment);

node(
  PRIVATE_MENU_ID,
  `Det här gör vi för dig som privatperson. ${PRIVATE_BASIS_PLURAL} Vilken tjänst gäller det?`,
  {
    links: [{ href: "/tjanster", label: "Alla tjänster för privatpersoner" }],
    options: [
      ...servicesIn("private").map((service) => ({
        label: service.menuLabel || service.label,
        next: serviceId(service),
      })),
      { label: "Tjänster för företag och BRF", next: BUSINESS_MENU_ID },
      toRoot,
    ],
  }
);

node(
  BUSINESS_MENU_ID,
  "Det här gör vi för företag, bostadsrättsföreningar och fastighetsägare. Priserna anges exklusive moms, de är uppskattningar som vi förhandlar, och vi lämnar alltid offert efter ett kostnadsfritt platsbesök. RUT-avdrag gäller inte för företag. Vilken tjänst gäller det?",
  {
    links: [{ href: "/foretag", label: "Alla tjänster för företag och BRF" }],
    options: [
      ...servicesIn("business").map((service) => ({
        label: service.menuLabel || service.label,
        next: serviceId(service),
      })),
      { label: "Tjänster för privatpersoner", next: PRIVATE_MENU_ID },
      toRoot,
    ],
  }
);

/* one menu and one answer node per service */

for (const service of SERVICE_LIST) {
  const base = serviceId(service);
  const links = serviceLinks(service);
  const back = {
    label: `Fler frågor om ${service.label.toLowerCase()}`,
    next: base,
  };
  // "Begär offert" inside a service branch opens that service's own quote
  // node, never the general one: the visitor who asked about snöröjning gets
  // the snöröjning form, with the snöröjning questions in it. Until
  // 2026-12-26 every branch sent them to /kontakt instead, so the form they
  // landed on asked nothing about the service they had just read about.
  const serviceQuote = { label: "Begär offert", next: `${base}.offert` };
  const answer = (id, message, extraLinks = []) =>
    node(id, message, { links: [...links, ...extraLinks], options: [back, serviceQuote, toContact] });

  answer(`${base}.ingar`, service.includes);
  answer(`${base}.pris`, service.price);
  service.extras.forEach((extra, index) => {
    answer(`${base}.fraga${index + 1}`, extra.answer, extra.links || []);
  });

  node(base,`Vad vill du veta om ${service.label.toLowerCase()}?`, {
    links,
    options: [
      { label: `Vad ingår i ${service.label.toLowerCase()}?`, next: `${base}.ingar` },
      {
        label: service.calculator ? `Vad kostar ${service.label.toLowerCase()}?` : "Vad kostar det?",
        next: `${base}.pris`,
      },
      ...service.extras.map((extra, index) => ({
        label: extra.question,
        next: `${base}.fraga${index + 1}`,
      })),
      { label: "Hur bokar jag?", next: "info.hurbokar" },
      serviceQuote,
      { label: "Tillbaka till tjänsterna", next: menuOf(service) },
      toRoot,
    ],
  });

  // Same approved words as the general quote node below, with two changes: the
  // form is named by its service instead of "kontaktsidan", and the VAT
  // sentence says only the half that applies to this segment.
  node(
    `${base}.offert`,
    `Att begära offert är kostnadsfritt. Beskriv vad du behöver hjälp med i formuläret för ${service.label.toLowerCase()}, eller ring ${PHONE}. Vid större uppdrag bokar vi ett kostnadsfritt platsbesök först, så att priset stämmer med verkligheten. ${
      service.segment === "private"
        ? "Offerten anges inklusive moms och efter RUT-avdrag där avdraget gäller."
        : "Priserna anges exklusive moms, och RUT-avdrag gäller inte för företag."
    }`,
    {
      links: [...links, { href: `${service.page}${QUOTE_HASH}`, label: "Skicka din förfrågan" }],
      options: [back, toContact, { label: "Tillbaka till tjänsterna", next: menuOf(service) }, toRoot],
    }
  );
}

/* quote and contact: the way out from anywhere */

node(
  QUOTE_ID,
  `Att begära offert är kostnadsfritt. Beskriv vad du behöver hjälp med i formuläret på kontaktsidan, eller ring ${PHONE}. Vid större uppdrag bokar vi ett kostnadsfritt platsbesök först, så att priset stämmer med verkligheten. För privatpersoner anges offerten inklusive moms och efter RUT-avdrag, för företag exklusive moms.`,
  {
    links: [{ href: "/kontakt", label: "Skicka din förfrågan" }],
    options: [
      { label: "Tjänster för privatpersoner", next: PRIVATE_MENU_ID },
      { label: "Tjänster för företag och BRF", next: BUSINESS_MENU_ID },
      toContact,
      toRoot,
    ],
  }
);

node(
  CONTACT_ID,
  `Du når oss på ${PHONE} och ${EMAIL}, eller via formuläret på kontaktsidan. Du får svar inom ${RESPONSE_TIME_HOURS} timmar, och vid större uppdrag bokar vi gärna ett kostnadsfritt platsbesök. Kan jag inte svara på din fråga här är det alltid bäst att höra av dig – då får du svar av en människa.`,
  {
    links: [
      { href: "/kontakt", label: "Till kontaktsidan" },
      { href: "/vanliga-fragor", label: "Vanliga frågor och svar" },
    ],
    options: [toQuote, { label: "Tjänster för privatpersoner", next: PRIVATE_MENU_ID }, toRoot],
  }
);

/* general questions */

const infoLinks = [{ href: "/vanliga-fragor", label: "Fler vanliga frågor" }];

function info(id, message, links = infoLinks) {
  node(id, message, {
    links,
    options: [
      { label: "Fler frågor om priser", next: "info.priser" },
      { label: "Fler frågor om bokning", next: "info.boka" },
      toContact,
      toRoot,
    ],
  });
}

node("info.priser", "Vad vill du veta om priser, avdrag och betalning?", {
  links: infoLinks,
  options: [
    { label: "Hur fungerar RUT-avdraget?", next: "info.rut" },
    { label: "Är priserna med eller utan moms?", next: "info.moms" },
    { label: "Vad gäller för företagspriser?", next: "info.foretagspris" },
    { label: "Finns det någon rabatt?", next: "info.rabatt" },
    { label: "Minsta debitering", next: "info.minsta" },
    { label: "Hur betalar jag?", next: "info.betalning" },
    { label: "Vilka områden täcker ni?", next: "info.omrade" },
    toQuote,
    toRoot,
  ],
});

node("info.boka", "Vad vill du veta om bokning, villkor och garanti?", {
  links: infoLinks,
  options: [
    { label: "Hur bokar jag?", next: "info.hurbokar" },
    { label: "Vilka tider kan jag boka?", next: "info.tider" },
    { label: "Hur avbokar jag?", next: "info.avbokning" },
    { label: "Binder jag mig vid återkommande städning?", next: "info.avtal" },
    { label: "Vad gäller om jag inte är nöjd?", next: "info.garanti" },
    { label: "Vem håller med städmaterial?", next: "info.material" },
    { label: "Nycklar och tillträde", next: "info.nycklar" },
    { label: "Är ni försäkrade?", next: "info.forsakring" },
    { label: "Jag har husdjur – går det bra?", next: "info.husdjur" },
    { label: "Vilka språk talar ni?", next: "info.sprak" },
    toRoot,
  ],
});

info(
  "info.rut",
  `${RUT} Avdraget gäller hushållsnära tjänster som hemstädning, storstädning, flyttstädning, fönsterputsning och trädgårdsskötsel, och i vissa fall snöröjning av tomt och uppfart vid bostaden. Därför är alla priser för privatpersoner på webbplatsen redan efter avdrag. Vi sköter ansökan hos Skatteverket och behöver ditt personnummer för det. Du ansvarar själv för att du uppfyller villkoren och har tillräckligt avdragsutrymme kvar för året: avslår Skatteverket avdraget helt eller delvis har vi rätt att fakturera dig motsvarande belopp, och du betalar då mellanskillnaden. För företag och bostadsrättsföreningar gäller RUT-avdrag inte.`
);

info(
  "info.moms",
  `Priserna för privatpersoner anges inklusive moms och efter RUT-avdrag. Priset i kalkylatorn är preliminärt och bygger på de uppgifter du lämnar; det slutliga priset får du i vårt prisförslag innan du bestämmer dig. Beroende på adress kan ett resetillägg tillkomma – det anges separat och ger inte RUT-avdrag. ${BUSINESS_BASIS}`
);

info("info.foretagspris", `${BUSINESS_BASIS} ${SITE_VISIT} Kalkylatorerna för kontorsstädning och bodstädning ger er en uppskattning av månadskostnaden, men det är offerten som gäller.`);

info(
  "info.rabatt",
  `Vill du ha löpande hemstädning kan du börja med en provstädning. Den debiteras som en enstaka städning och du förbinder dig inte till något. Tecknar du avtal om löpande hemstädning inom ${TRIAL_CLEANING_ADJUST_DAYS} kalenderdagar efter provstädningen justerar vi priset för provstädningen till det överenskomna priset för löpande hemstädning, och mellanskillnaden krediteras eller dras av på kommande faktura.`,
  [{ href: "/tjanster/hemstadning", label: "Läs om provstädning" }]
);

info("info.minsta", `${MIN_HOURS} Det gäller alla tjänster, även en enstaka städning: blir uppdraget kortare än så debiterar vi ändå ${MIN_BILLABLE_HOURS} timmar.`);

info(
  "info.betalning",
  `Du betalar mot faktura med ${PAYMENT_TERMS_DAYS} dagars betalningstid. Fakturaavgiften är ${formatPrice(
    INVOICE_FEE
  )}, och vid försenad betalning debiteras dröjsmålsränta enligt räntelagen. All betalning sker mot faktura – vi tar inte emot Swish eller kortbetalning – och det gäller både enstaka uppdrag och återkommande städning. RUT-avdraget är redan draget på fakturan, och återkommande hemstädning faktureras månadsvis.`,
  [{ href: "/allmanna-villkor", label: "Våra allmänna villkor" }]
);

info(
  "info.omrade",
  "Vi erbjuder städtjänster i stora delar av Stockholms län. Beroende på adress och avstånd kan ett resetillägg tillkomma. Det anges separat i vårt prisförslag innan bokningen bekräftas och ger inte RUT-avdrag. Skicka en förfrågan med adressen så får du besked.",
  [{ href: "/bokningsvillkor", label: "Våra bokningsvillkor" }]
);

info(
  "info.hurbokar",
  `För hemstädning, storstädning, flyttstädning och fönsterputsning räknar du ut ett preliminärt pris i kalkylatorn på tjänstens sida och skickar en bokningsförfrågan därifrån. Förfrågan är kostnadsfri och inte bindande. Vi går igenom uppgifterna och återkommer via e-post med ett prisförslag och tillgängliga tider. Bokningen blir bindande först när du har accepterat prisförslaget, till exempel genom att svara på mejlet, och vi har bekräftat bokningen skriftligen. För kontorsstädning och bodstädning ger kalkylatorn en uppskattning, och övriga tjänster offererar vi.`,
  [{ href: "/bokningsvillkor", label: "Våra bokningsvillkor" }]
);

info(
  "info.tider",
  `Du väljer en starttid ${BOOKING_WINDOW}, måndag till lördag. Söndagar går inte att boka online. Tiden måste ligga minst ${LEAD_DAYS} dagar framåt, så att vi hinner planera in uppdraget, och vi bekräftar den alltid innan besöket.`
);

info(
  "info.avbokning",
  `Avbokning är kostnadsfri senast ${CANCELLATION_DEADLINE} före avtalad starttid – kontakta oss så snart som möjligt, gärna via e-post till ${EMAIL}, eller ring ${PHONE}. Vid senare avbokning kan vi begära skälig ersättning för de kostnader och förluster som avbokningen orsakar, i enlighet med tillämplig lag. Om vi inte får tillträde till bostaden och städningen därför inte kan genomföras kan en ersättning på högst ${NO_ACCESS_FEE_MAX_PERCENT} procent av priset för städarbetet före RUT-avdrag debiteras. Vi försöker alltid hjälpa dig att hitta en ny tid. Behöver vi på Aurel ändra eller ställa in en städning kontaktar vi dig så snart som möjligt, och du debiteras inte för arbete som inte har utförts.`,
  [{ href: "/bokningsvillkor", label: "Våra bokningsvillkor" }]
);

info(
  "info.avtal",
  `Återkommande städning, till exempel hemstädning varje eller varannan vecka, gäller tills vidare med ${NOTICE_PERIOD_MONTHS} månaders uppsägningstid. Uppsägningen skickar du till ${EMAIL}. Vid löpande hemstädning upprättar vi ett separat skriftligt avtal där pris, städfrekvens, uppsägningstid och övriga villkor framgår, och det kan signeras elektroniskt eller på papper. Du kan börja med en provstädning innan du bestämmer dig.`,
  [{ href: "/allmanna-villkor", label: "Våra allmänna villkor" }]
);

info(
  "info.garanti",
  `Om något inte motsvarar dina förväntningar, kontakta oss så snart som möjligt och berätta vad du inte är nöjd med. Vi undersöker ärendet och försöker hitta en lämplig lösning. Vid flyttstädning har du ${MOVE_GUARANTEE_HOURS} timmar efter avslutad städning på dig att höra av dig, och vi åtgärdar brister som omfattas av uppdraget utan extra kostnad. Vid fel i tjänsten gäller alltid dina rättigheter enligt konsumenttjänstlagen.`,
  [{ href: "/bokningsvillkor", label: "Våra bokningsvillkor" }]
);

info(
  "info.material",
  "Vid återkommande hemstädning håller du som kund med städprodukter och medel och ser till att trasorna är tvättade till nästa tillfälle; vill du att vi tar med produkterna debiteras de och specificeras på månadsfakturan. Vid en enstaka hemstädning använder vi vårt eget material; dammsugare väljer du själv, din egen eller vår. Vid storstädning, flyttstädning och fönsterputsning ingår all utrustning och alla städprodukter. Produkterna debiteras efter förbrukning, eftersom åtgången beror på hemmet."
);

info(
  "info.nycklar",
  `Vi behöver kunna komma in vid den bokade tiden. Du kan vara hemma när vi städar eller lämna en nyckel till oss. Nycklar, portkoder och larminformation hanteras konfidentiellt och endast av behörig personal, och du som kund ansvarar för att vi har tillgång till bostaden vid avtalad tid. Kommer vi inte in kontaktar vi dig och försöker i första hand hitta en lösning tillsammans. Kan tillträde inte ordnas inom rimlig tid och städningen därför inte genomföras kan en ersättning på högst ${NO_ACCESS_FEE_MAX_PERCENT} procent av priset för städarbetet före RUT-avdrag debiteras; den ger inte RUT-avdrag.`
);

info(
  "info.forsakring",
  "Ja, Aurel Städ & Allservice AB har giltig företags- och ansvarsförsäkring, och försäkringsbevis kan uppvisas vid behov – säg till om du vill se det. Skulle något skadas i samband med vårt arbete vill vi att du kontaktar oss så snart som möjligt."
);

info(
  "info.husdjur",
  "Berätta gärna redan när du bokar om du har husdjur, så planerar vi besöket efter det. Det enda vi ber om är att husdjuret hålls på ett säkert sätt under städningen, så att arbetet kan utföras utan hinder eller risk."
);

// Confirmed by the client on 2026-12-14: svenska, engelska and spanska. It
// lives only here. The client judged it too minor for the FAQ page, where
// the question used to sit unanswered, but someone who asks the bot wants
// the answer.
info(
  "info.sprak",
  "Vi tar emot dig på svenska, engelska och spanska – på telefon, mejl och via formuläret. Skriv på det språk du föredrar, så svarar vi på samma språk."
);

/* -------------------------------- exports --------------------------------- */

/** Every node, by id. @type {Readonly<Record<string, ChatNode>>} */
export const CHAT_NODES = Object.freeze(Object.fromEntries(nodes));

/**
 * The whole conversation.
 * @type {Readonly<{ rootId: string, nodes: Readonly<Record<string, ChatNode>> }>}
 */
export const CHAT_TREE = Object.freeze({ rootId: ROOT_ID, nodes: CHAT_NODES });

/**
 * One node by id.
 * @param {string} id
 * @returns {ChatNode|null}
 */
export function chatNode(id) {
  return CHAT_NODES[id] || null;
}

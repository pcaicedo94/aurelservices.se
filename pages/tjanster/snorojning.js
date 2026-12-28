import React, { useState } from "react";
import Navbar from "../../components/Layouts/Navbar";
import PageBanner from "../../components/Common/PageBanner";
import QuoteModal from "../../components/Common/QuoteModal";
import useQuoteHash from "../../components/Common/useQuoteHash";
import { QUOTE_FIELDS } from "../../config/quoteFields";
import Footer from "../../components/Layouts/Footer";
import Seo from "../../components/Common/Seo";
import { HowItWorks } from "../../components/ServiceContent/ServiceContent";


// The same cards as the other service pages. This used to be a plain <ol>
// inside the text column; the content is the client's, only the presentation
// changed. Snöröjning is sold by quote, so there is no calculator to point at
// and no provstädning/avtal flow to copy from hemstädning.
//
// Step 4 is not invented: the page itself offers "både enstaka uppdrag och
// löpande snöröjning enligt avtal".
const snoSteps = {
  steps: [
    {
      title: "Skicka en förfrågan",
      text: "Berätta vilka ytor det gäller och vilket behov ni har.",
    },
    {
      title: "Platsbesök vid behov",
      text: "Vi bokar vid behov ett kostnadsfritt platsbesök, så att vi kan se ytorna på plats.",
    },
    {
      title: "Du får en offert",
      text: "Vi tar fram ett prisförslag baserat på yta och behov.",
    },
    {
      title: "Vi röjer snön",
      text: "När du har godkänt offerten kommer vi igång, som ett enstaka uppdrag eller löpande enligt avtal under vintersäsongen.",
    },
  ],
};

const SnowRemoval = () => {
  const [showQuote, setShowQuote] = useState(false);
  useQuoteHash(setShowQuote);

  return (
    <>
      <Seo route="/tjanster/snorojning" />

      <Navbar />
      <PageBanner pageTitle="Snöröjning" bgImage="/images/banners/snorojning-2612.webp" bgPosition="center 80%" />

      <div className="container ptb-50">
        <div className="row">
          <div className="col-lg-8">
            <h2>Snöröjning i Stockholm – Plogning och halkbekämpning</h2>
            <p>
              När vintern kommer är det viktigt att hålla ytor säkra och framkomliga. Aurel Städ &amp; Allservice erbjuder professionell snöröjning och plogning i Stockholm för företag, bostadsrättsföreningar och privatpersoner.
            </p>
            <p>
              Vi ser till att gångvägar, parkeringar och uppfarter hålls fria från snö och is.
            </p>

            <h3>Vad vi erbjuder</h3>
            <ul>
              <li>Snöröjning av gångvägar och entréer</li>
              <li>Plogning av parkeringar och uppfarter</li>
              <li>Halkbekämpning med sand eller salt</li>
              <li>Röjning vid snöfall och enligt avtal</li>
              <li>Akuta insatser vid behov</li>
            </ul>

            <h3>Fördelar</h3>
            <ul>
              <li>Säkra och framkomliga ytor</li>
              <li>Minskad risk för olyckor</li>
              <li>Pålitlig service under hela vintersäsongen</li>
              <li>Flexibla lösningar efter behov</li>
            </ul>

            <h3>RUT-avdrag</h3>
            <p>
              Privatpersoner kan i vissa fall använda RUT-avdrag för snöröjning av tomt och uppfart i direkt anslutning till bostaden. RUT-avdrag gäller inte för snöröjning av gemensamma ytor som tillhör bostadsrättsföreningar eller företag.
            </p>
            <p>Vi hanterar RUT-avdraget direkt på fakturan när det är tillämpligt.</p>

            <h3>Flexibla upplägg</h3>
            <p>Vi erbjuder både enstaka uppdrag och löpande snöröjning enligt avtal, anpassat efter fastighetens behov och väderförhållanden.</p>

          </div>

          <div className="col-lg-4">
            <div className="summary-frame">
              <h3>Kontakta oss</h3>
              <p>Vill du boka snöröjning eller teckna avtal inför vintern? Kontakta oss idag för offert och planering.</p>
              <button type="button" className="default-btn" onClick={() => setShowQuote(true)}>
                Begär offert
              </button>
            </div>
          </div>
        </div>

        <HowItWorks {...snoSteps} />
      </div>

      <QuoteModal
        open={showQuote}
        onClose={() => setShowQuote(false)}
        service="Snöröjning"
        fields={QUOTE_FIELDS["/tjanster/snorojning"]}
      />

      <Footer />
    </>
  );
};

export default SnowRemoval;

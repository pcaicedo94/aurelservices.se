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
// changed. Trädgårdsskötsel is sold by quote, so there is no calculator to
// point at and no provstädning/avtal flow to copy from hemstädning.
//
// Step 4 is not invented: the page's own RUT paragraph describes "löpande
// underhåll av trädgården".
const tradSteps = {
  steps: [
    {
      title: "Skicka en förfrågan",
      text: "Berätta vad du behöver hjälp med i trädgården.",
    },
    {
      title: "Platsbesök vid behov",
      text: "Vi bokar vid behov ett kostnadsfritt platsbesök, så att vi kan se trädgården på plats.",
    },
    {
      title: "Du får en offert",
      text: "Vi tar fram ett prisförslag baserat på arbetets omfattning.",
    },
    {
      title: "Vi sköter trädgården",
      text: "När du har godkänt offerten kommer vi igång, som ett enstaka uppdrag eller löpande underhåll.",
    },
  ],
};

const Gardening = () => {
  const [showQuote, setShowQuote] = useState(false);
  useQuoteHash(setShowQuote);

  return (
    <>
      <Seo route="/tjanster/tradgardsskotsel" />

      <Navbar />
      <PageBanner pageTitle="Trädgårdsskötsel" bgImage="/images/banners/tradgardsskotsel.webp" />

      <div className="container ptb-50">
        <div className="row">
          <div className="col-lg-8">
            <h2>Trädgårdsskötsel i Stockholm – Professionell hjälp med RUT-avdrag</h2>
            <p>
              Behöver du hjälp med din trädgård? Aurel Städ &amp; Allservice erbjuder professionell trädgårdsskötsel i Stockholm för privatpersoner. Vi hjälper dig att hålla din trädgård välskött, trivsam och i gott skick under hela säsongen.
            </p>

            <h3>Vad vi erbjuder</h3>
            <ul>
              <li>Gräsklippning</li>
              <li>Ogräsrensning</li>
              <li>Beskärning av buskar och träd</li>
              <li>Lövkrattning och trädgårdsstädning</li>
              <li>Allmänt underhåll av trädgården</li>
            </ul>

            <h3>RUT-avdrag</h3>
            <p>
              Du som privatperson kan använda RUT-avdraget och få upp till 50 procent avdrag på arbetskostnaden för trädgårdsskötsel.
            </p>
            <p>
              RUT-avdrag gäller för löpande underhåll av trädgården, till exempel gräsklippning, ogräsrensning och beskärning. Arbeten som innebär nyanläggning eller större förändringar av trädgården omfattas inte av RUT-avdrag.
            </p>
            <p>
              Vi hanterar hela RUT-avdraget direkt på fakturan så att det blir enkelt för dig.
            </p>

            <h3>Fördelar</h3>
            <ul>
              <li>En välskött och trivsam trädgård</li>
              <li>Mer tid över till annat</li>
              <li>Flexibla lösningar efter dina behov</li>
              <li>Pålitlig och noggrann service</li>
            </ul>

          </div>

          <div className="col-lg-4">
            <div className="summary-frame">
              <h3>Kontakta oss</h3>
              <p>Vill du ha hjälp med trädgårdsskötsel? Kontakta oss idag för en kostnadsfri offert.</p>
              <button type="button" className="default-btn" onClick={() => setShowQuote(true)}>
                Begär offert
              </button>
            </div>
          </div>
        </div>

        <HowItWorks {...tradSteps} />
      </div>

      <QuoteModal
        open={showQuote}
        onClose={() => setShowQuote(false)}
        service="Trädgårdsskötsel"
        fields={QUOTE_FIELDS["/tjanster/tradgardsskotsel"]}
      />

      <Footer />
    </>
  );
};

export default Gardening;

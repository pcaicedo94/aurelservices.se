import React, { useState } from "react";
import Navbar from "../../components/Layouts/Navbar";
import PageBanner from "../../components/Common/PageBanner";
import QuoteModal from "../../components/Common/QuoteModal";
import useQuoteHash from "../../components/Common/useQuoteHash";
import { QUOTE_FIELDS } from "../../config/quoteFields";
import Footer from "../../components/Layouts/Footer";
import Seo from "../../components/Common/Seo";
import { IncludedAccordion } from "../../components/ServiceContent/ServiceContent";
import { kontorMenu, kontorIncluded } from "../../content/services/kontorsstadning";

// The price calculator was removed on 2026-12-14 at the client's request
// ("Ultimos detalles web.docx", item 14). Business prices are estimates
// excluding VAT and are always set after a free site visit (Q26-Q28), so a
// figure on the page only set an expectation the offer then had to correct.
// Everything here now leads to the same quote form.
const OfficeCleaning = () => {
  const [showQuote, setShowQuote] = useState(false);
  useQuoteHash(setShowQuote);

  return (
    <>
      <Seo route="/foretag/kontorsstadning" />

      <Navbar associates />
      <PageBanner pageTitle="Kontorsstädning" bgImage="/images/banners/kontorsstadning-2612.webp" bgPosition="center 70%" />

      <div className="container ptb-50 svc-page">
        <div className="row">
          <div className="col-lg-7">
            <h2>Kontorsstädning i Stockholm – Professionell städservice för företag</h2>
            <p>
              Vill ni ha en ren, trivsam och professionell arbetsmiljö? Aurel Städ &amp; Allservice erbjuder kontorsstädning i Stockholm anpassad efter ert företags behov. Vi hjälper er att skapa en ren och välskött arbetsplats för både personal och kunder.
            </p>
          </div>
          <div className="col-lg-5 mt-4 mt-lg-0">
            <div className="info-card">
              <h3>Behöver ni en offert?</h3>
              <p>
                Berätta om era lokaler och hur ofta ni vill ha städat, så tar vi fram en
                kostnadsfri offert anpassad efter er verksamhet.
              </p>
              <button type="button" className="default-btn" onClick={() => setShowQuote(true)}>
                Begär offert
              </button>
            </div>
          </div>
        </div>

        <IncludedAccordion {...kontorMenu} />
        <IncludedAccordion {...kontorIncluded} />
      </div>

      <QuoteModal
        open={showQuote}
        onClose={() => setShowQuote(false)}
        service="Kontorsstädning"
        title="Begär offert"
        subject="Offertförfrågan – Kontorsstädning"
        addressPlaceholder="Ange kontorets adress"
        fields={QUOTE_FIELDS["/foretag/kontorsstadning"]}
      />

      <Footer />
    </>
  );
};

export default OfficeCleaning;

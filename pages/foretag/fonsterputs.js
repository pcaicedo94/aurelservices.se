import React from "react";
import QuoteServicePage from "../../components/ServiceContent/QuoteServicePage";
import content from "../../content/services/fonsterputsForetag";

const WindowCleaningBusiness = () => (
  <QuoteServicePage
    route="/foretag/fonsterputs"
    pageTitle="Fönsterputsning för företag"
    banner="/images/banners/fonsterputs-foretag-2612.webp"
    bannerPosition="center 8%"
    service="Fönsterputsning för företag"
    quoteProps={{ addressPlaceholder: "Ange lokalens adress" }}
    content={content}
  />
);

export default WindowCleaningBusiness;

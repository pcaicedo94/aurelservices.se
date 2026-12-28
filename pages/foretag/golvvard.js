import React from "react";
import QuoteServicePage from "../../components/ServiceContent/QuoteServicePage";
import content from "../../content/services/golvvard";

const FloorCare = () => (
  <QuoteServicePage
    route="/foretag/golvvard"
    pageTitle="Golvvård"
    banner="/images/banners/golvvard.webp"
    service="Golvvård"
    content={content}
  />
);

export default FloorCare;

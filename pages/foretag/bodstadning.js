import React from "react";
import QuoteServicePage from "../../components/ServiceContent/QuoteServicePage";
import content from "../../content/services/bodstadning";

// The price calculator was removed on 2026-12-14 at the client's request
// ("Ultimos detalles web.docx", item 14). Bodstädning is quoted like the other
// business services, so the page is now the shared quote-only layout.
const ContainerCleaning = () => (
  <QuoteServicePage
    route="/foretag/bodstadning"
    pageTitle="Bodstädning"
    banner="/images/banners/bodstadning-2612.webp"
    bannerPosition="center 38%"
    service="Bodstädning"
    bannerProps={{ breadcrumbTextOne: "Start", breadcrumbTextTwo: "Bodstädning", breadcrumbUrl: "/" }}
    quoteProps={{ addressPlaceholder: "Ange arbetsplatsens adress" }}
    content={content}
  />
);

export default ContainerCleaning;

import React from "react";
import Link from "next/link";
import Navbar from "../../components/Layouts/Navbar";
import PageBanner from "../../components/Common/PageBanner";
import Footer from "../../components/Layouts/Footer";
import Seo from "../../components/Common/Seo";

// Private index. Only the pages that live under /tjanster/ are listed, and the
// copy comes from each service's own page: nothing is invented here.
// No prices here on purpose: each service page shows its own calculator, with
// amounts including VAT and after RUT.
const SERVICES = [
  {
    href: "/tjanster/hemstadning",
    title: "Hemstädning",
    text: "Regelbunden städning varje vecka, varannan vecka eller en gång i månaden – eller vid ett enstaka tillfälle. Vi tar hand om golv, kök, badrum och ytor så att du får mer tid över.",
  },
  {
    href: "/tjanster/storstadning",
    title: "Storstädning",
    text: "En grundlig rengöring av hela hemmet, från golv till tak. Perfekt när bostaden behöver en nystart eller när du inte hinner göra det själv.",
  },
  {
    href: "/tjanster/flyttstadning",
    title: "Flyttstädning",
    text: "Noggrann städning av hela bostaden, som minskar risken för anmärkningar vid besiktningen. Fönsterputs ingår, utom för spröjsade fönster.",
  },
  {
    href: "/tjanster/fonsterputs",
    title: "Fönsterputsning",
    text: "Rena fönster utan ränder, på både in- och utsidan. Priset utgår från antal rum och du ser det direkt i formuläret.",
  },
];

const PrivateServices = () => {
  return (
    <>
      <Seo route="/tjanster" />

      <Navbar />

      <PageBanner
        pageTitle="Privata tjänster"
        breadcrumbTextOne="Start"
        breadcrumbTextTwo="Privata tjänster"
        breadcrumbUrl="/"
        bgImage="/images/banners/hemstadning-2612.webp"
        bgPosition="center 78%"
      />

      <div className="container ptb-50">
        <div className="row">
          <div className="col-lg-8">
            <h2>Städning för privatpersoner i Stockholm</h2>
            <p>
              Aurel Städ &amp; Allservice hjälper dig att hålla hemmet rent – med regelbunden
              hemstädning, en grundlig storstädning, flyttstädning inför besiktning eller
              fönsterputsning. Välj den tjänst som passar dig, så får du ett pris direkt i
              formuläret på tjänstens sida.
            </p>
            <p>
              Söker du städning till ett företag eller en bostadsrättsförening? Se våra{" "}
              <Link href="/foretag">tjänster för företag och BRF</Link>, som prissätts genom
              offert och visas exklusive moms.
            </p>
          </div>
        </div>

        <div className="row" style={{ marginTop: "30px" }}>
          {SERVICES.map((service) => (
            <div className="col-lg-3 col-md-6" key={service.href} style={{ marginBottom: "30px" }}>
              <div className="info-card d-flex flex-column">
                <h3 style={{ fontSize: "20px", fontWeight: 700, marginTop: 0 }}>{service.title}</h3>
                <p>{service.text}</p>
                <div className="mt-auto">
                  <Link href={service.href} className="default-btn">
                    Läs mer och se pris
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row">
          <div className="col-lg-7" style={{ marginBottom: "30px" }}>
            <div className="brand-card">
              <h4>RUT-avdrag direkt på fakturan</h4>
              <p>
                Som privatperson kan du få upp till 50 procent avdrag på arbetskostnaden för
                hemstädning, storstädning, flyttstädning och fönsterputsning. Vi drar av RUT
                direkt på fakturan och sköter ansökan hos Skatteverket, så du betalar bara din
                del. Priserna på webbplatsen visas inklusive moms och efter RUT-avdrag.
              </p>
            </div>
          </div>
          <div className="col-lg-5" style={{ marginBottom: "30px" }}>
            <div className="info-card">
              <h4>Fler tjänster för hemmet</h4>
              <p>
                Vi hjälper också till med <Link href="/tjanster/tradgardsskotsel">trädgårdsskötsel</Link>,{" "}
                <Link href="/tjanster/flytthjalp">flytthjälp</Link>,{" "}
                <Link href="/tjanster/mattvatt">mattvätt</Link> och{" "}
                <Link href="/tjanster/snorojning">snöröjning</Link>. De prissätts genom offert.
                Undrar du något? Läs våra{" "}
                <Link href="/vanliga-fragor">vanliga frågor</Link> eller{" "}
                <Link href="/kontakt">kontakta oss</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default PrivateServices;

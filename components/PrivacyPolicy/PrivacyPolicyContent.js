import React from "react";
import Link from "next/link";

// Processors and third parties come from an inventory of the code, re-done on
// 2026-12-21 against what production actually runs: the PHP backend on Simply
// (php/api/booking.php writes to Simply MySQL and sends through Simply SMTP;
// php/api/calendar.php serves an .ics feed from our own server instead of
// Google Calendar), pages/index.js (Shapo widget) and pages/_document.js
// (Google Fonts). Neither Google Calendar nor Supabase is part of production,
// so they are no longer named here; the Node half under pages/api/ is what
// used them and does not ship to Simply.
//
// The eight [ATT BEKRÄFTA] markers were resolved on 2026-12-21 after Pablo
// confirmed the company mail lives only at Simply, with no Google Workspace.
// Two contracts are still Pablo's to sign and are deliberately NOT claimed in
// the text: Simply's data processing agreement (signed per account in their
// control panel) and Shapo's DPA. A privacy policy names recipients and the
// basis for transfers, which this one does; it does not assert contracts.
//
// Q109 and Q110, answered on 2026-10-15: data-protection requests are handled
// by the company and reach us at info@aurelservice.se — the GDPR asks for the
// controller and a way to reach it, not for an employee's name, and the client
// did not ask for his. The bookkeeping and the RUT applications are done by an
// external accounting firm, which makes it a processor that has to be named
// here; the client did not give the name, hence the one marker left in
// section 4.
//
// 2026-12-30: the forms now send the channel the visit came from and its first
// page (lib/origin.js, kept in memory only by lib/originTracker.js), and may
// carry the optional "Hur hittade du oss?" answer (lib/foundVia.js). Sections
// 2, 3 and 8 say so; no cookie or browser storage is involved.
const PURPOSES = [
  [
    "Ta emot, bekräfta och planera din bokning och utföra tjänsten",
    "Avtal (artikel 6.1 b i dataskyddsförordningen)",
  ],
  [
    "Besvara frågor och offertförfrågningar",
    "Åtgärder på din begäran innan ett avtal ingås (artikel 6.1 b) eller vårt berättigade intresse av att kunna svara dig (artikel 6.1 f)",
  ],
  [
    "Fakturera, bokföra och ansöka om RUT-avdrag hos Skatteverket",
    "Rättslig förpliktelse (artikel 6.1 c), bland annat enligt bokföringslagen och reglerna om skattereduktion för hushållsarbete",
  ],
  [
    "Se vilka kanaler som ger förfrågningar, till exempel sökningar, annonser och sociala medier",
    "Berättigat intresse (artikel 6.1 f)",
  ],
  ["Hantera reklamationer och rättsliga anspråk", "Berättigat intresse (artikel 6.1 f)"],
  ["Driva, felsöka och skydda webbplatsen", "Berättigat intresse (artikel 6.1 f)"],
];

// The global table styles uppercase every cell, which makes legal sentences
// hard to read; styles/ belongs to another workstream, so override it here.
const SENTENCE_CASE = { textTransform: "none" };

const PrivacyPolicyContent = () => {
  return (
    <div className="privacy-policy ptb-100">
      <div className="container">
        <div className="single-privacy">
          <h2 className="mt-0">Integritetspolicy för Aurel Städ &amp; Allservice AB</h2>
          <p>
            Vi värnar om din integritet. Här beskriver vi vilka personuppgifter vi behandlar när du
            besöker vår webbplats, bokar en tjänst eller kontaktar oss, varför vi gör det och vilka
            rättigheter du har enligt dataskyddsförordningen (GDPR).
          </p>
          <p>
            <strong>Senast uppdaterad:</strong> 30 december 2026
          </p>

          <h2>1. Personuppgiftsansvarig</h2>
          <p>
            Aurel Städ &amp; Allservice AB, organisationsnummer 556725-2340, är
            personuppgiftsansvarig för behandlingen av dina personuppgifter.
          </p>
          <ul>
            <li>
              Adress: Bredängs Allé 10 NB, 127 32 Skärholmen
            </li>
            <li>
              E-post: <a href="mailto:info@aurelservice.se">info@aurelservice.se</a>
            </li>
            <li>
              Telefon: <a href="tel:+46760450228">076-045 02 28</a>
            </li>
          </ul>
          <p>
            Frågor om hur vi behandlar personuppgifter, och begäranden enligt
            dataskyddsförordningen, tar du upp med oss på{" "}
            <a href="mailto:info@aurelservice.se">info@aurelservice.se</a>. Din begäran tas emot av
            den hos oss som ansvarar för dataskyddsfrågor.
          </p>

          <h2>2. Vilka personuppgifter vi behandlar</h2>
          <p>
            <strong>När du bokar en tjänst på webbplatsen:</strong> namn, e-postadress,
            telefonnummer, adressen där tjänsten ska utföras, önskat datum och tid, vald tjänst och
            de uppgifter du fyller i om uppdraget – till exempel bostadens storlek, antal rum,
            frekvens, tillval och önskat kontaktsätt – samt det beräknade priset.
          </p>
          <p>
            <strong>När du kontaktar oss eller begär en offert:</strong> namn, e-postadress,
            telefonnummer, ämne och ditt meddelande. Begär du en offert behandlar vi även adress,
            vald tjänst och de uppgifter du lämnar om uppdraget, till exempel yta och uppskattat
            pris.
          </p>
          <p>
            <strong>När du skickar ett formulär på webbplatsen:</strong> hur du kom till
            webbplatsen – till exempel från en sökning på Google, en annons eller en länk på
            Instagram – och vilken sida du kom till först. Svarar du på frågan ”Hur hittade du oss?”
            behandlar vi även svaret.
          </p>
          <p>
            <strong>När du är kund hos oss:</strong> uppgifter som behövs för att utföra, fakturera
            och följa upp tjänsten, till exempel personnummer för RUT-avdrag, fakturauppgifter,
            uppgifter om tillträde till bostaden som nyckel eller portkod samt vår kommunikation med
            dig. Uppgifterna sparas i webbplatsens databas, i vår kalender och i vår e-post, och
            fakturaunderlagen hos vår externa redovisningskonsult.
          </p>
          <p>
            <strong>När du besöker webbplatsen:</strong> tekniska uppgifter som IP-adress,
            webbläsartyp och tidpunkt för besöket. De behandlas av vår driftleverantör och av de
            tjänster från tredje part som beskrivs i avsnitt 8.
          </p>
          <p>Skriv helst inga känsliga personuppgifter, till exempel om hälsa, i meddelandefälten.</p>

          <h2>3. Varför vi behandlar uppgifterna och med vilket stöd</h2>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th scope="col" style={SENTENCE_CASE}>Ändamål</th>
                  <th scope="col" style={SENTENCE_CASE}>Rättslig grund</th>
                </tr>
              </thead>
              <tbody>
                {PURPOSES.map(([purpose, basis]) => (
                  <tr key={purpose}>
                    <td style={SENTENCE_CASE}>{purpose}</td>
                    <td style={SENTENCE_CASE}>{basis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Uppgifterna i bokningsformuläret behövs för att vi ska kunna utföra tjänsten. Utan dem kan
            vi inte ta emot bokningen.
          </p>

          <h2>4. Vilka som får ta del av uppgifterna</h2>
          <p>
            Dina uppgifter hanteras av de medarbetare som behöver dem för att planera och utföra
            uppdraget. Vi anlitar också följande leverantörer, som behandlar uppgifter för vår
            räkning (personuppgiftsbiträden):
          </p>
          <ul>
            <li>
              <strong>Simply.com A/S (Danmark)</strong> – driftar webbplatsen, databasen och
              e-posten. Webbplatsen och databasen ligger på Simplys servrar i Danmark, inom EU/EES.
              Där sparas din bokningsförfrågan med namn, tjänst, adress, telefonnummer,
              e-postadress, pris och uppgifter om uppdraget. Bekräftelser och meddelanden från
              webbplatsens formulär skickas via Simplys e-postserver och tas emot i vår inkorg
              info@aurelservice.se.
            </li>
            <li>
              <strong>Extern redovisningskonsult</strong> – sköter vår bokföring och våra
              ansökningar om RUT-avdrag hos Skatteverket, och behandlar därför fakturauppgifter och
              personnummer för vår räkning.
            </li>
            <li>
              <strong>Shapo</strong> – visar kundomdömen på startsidan, se avsnitt 8.
            </li>
          </ul>
          <p>
            Vi lämnar också ut uppgifter till Skatteverket när vi ansöker om RUT-avdrag och till
            andra myndigheter när lagen kräver det.
          </p>

          <h2>5. Överföring utanför EU/EES</h2>
          <p>
            Uppgifterna du lämnar i våra formulär stannar inom EU/EES: de sparas och skickas via
            Simply.com i Danmark.
          </p>
          <p>
            Två tjänster som bara rör själva webbsidan laddas från leverantörer utanför EU/EES, och
            får då din IP-adress och information om din webbläsare: omdömeswidgeten från Shapo och
            typsnittet Inter från Google Fonts. Båda beskrivs i avsnitt 8. Sådana överföringar sker
            med stöd av EU-kommissionens standardavtalsklausuler eller EU–USA-ramverket för
            dataskydd (EU–US Data Privacy Framework). Ingen bokningsuppgift skickas till dem.
          </p>

          <h2>6. Hur länge vi sparar uppgifterna</h2>
          <ul>
            <li>
              Bokningar i kalendern och databasen: 24 månader efter utfört arbete.
            </li>
            <li>
              Meddelanden och offertförfrågningar som kommer in via e-post: 24 månader efter
              det senaste meddelandet.
            </li>
            <li>
              Fakturor och annat bokföringsmaterial, även uppgifter för RUT-avdrag: till och med det
              sjunde året efter utgången av det kalenderår då räkenskapsåret avslutades, enligt
              bokföringslagen.
            </li>
            <li>
              Uppgifter om nycklar och portkoder: raderas när avtalet upphör.
            </li>
          </ul>
          <p>När uppgifterna inte längre behövs raderar eller avidentifierar vi dem.</p>

          <h2>7. Dina rättigheter</h2>
          <p>Du har rätt att:</p>
          <ul>
            <li>få veta vilka personuppgifter vi behandlar om dig och få en kopia av dem</li>
            <li>få felaktiga uppgifter rättade</li>
            <li>
              få dina uppgifter raderade, till exempel när de inte längre behövs, om vi inte är
              skyldiga att spara dem enligt lag
            </li>
            <li>begära att behandlingen begränsas</li>
            <li>invända mot behandling som grundar sig på vårt berättigade intresse</li>
            <li>få ut de uppgifter du själv har lämnat i ett maskinläsbart format (dataportabilitet)</li>
          </ul>
          <p>
            Vill du använda någon av dina rättigheter? Kontakta oss på{" "}
            <a href="mailto:info@aurelservice.se">info@aurelservice.se</a>. Vi svarar utan onödigt
            dröjsmål och senast inom en månad.
          </p>

          <h2>8. Cookies och tjänster från tredje part</h2>
          <p>
            Vi använder inga cookies för statistik eller marknadsföring, och webbplatsen innehåller
            inga analys- eller annonsverktyg.
          </p>
          <p>
            När du öppnar webbplatsen noterar den, bara i webbläsarens minne, varifrån du kom och
            vilken sida du kom till först. Inget sparas i din webbläsare, och uppgiften försvinner
            när du stänger fliken. Den skickas till oss bara om du skickar ett formulär, och då
            tillsammans med det du har fyllt i.
          </p>
          <p>Följande tjänster från tredje part används på webbplatsen:</p>
          <ul>
            <li>
              <strong>Shapo:</strong> startsidan hämtar en widget från Shapo (cdn.shapo.io) som visar
              kundomdömen. När sidan laddas hämtar widgeten omdömena från app.shapo.io och skickar
              då med adressen till sidan du besöker. Shapo får därmed tekniska uppgifter som din
              IP-adress och information om webbläsaren, och tjänsten kan spara uppgifter i din
              webbläsare. Shapos behandling beskrivs i deras egen integritetspolicy på shapo.io.
            </li>
            <li>
              <strong>Google Fonts:</strong> webbplatsen öppnar en anslutning till Googles
              typsnittstjänst (fonts.googleapis.com och fonts.gstatic.com) för att hämta typsnittet
              Inter, vilket gör att din IP-adress kan bli synlig för Google. Övriga typsnitt på
              webbplatsen ligger på vår egen server.
            </li>
          </ul>
          <p>
            Länkar till andra webbplatser, till exempel Instagram, leder till sidor med egna
            integritetsvillkor. Inga uppgifter skickas dit förrän du klickar på länken.
          </p>
          <p>
            Om vi börjar använda cookies som inte är nödvändiga, till exempel för statistik, ber vi om
            ditt samtycke innan de används.
          </p>

          <h2>9. Säkerhet</h2>
          <p>
            Vi skyddar dina uppgifter med tekniska och organisatoriska åtgärder. Kunddatabasen går
            inte att nå från webbläsaren, och bara de som behöver uppgifterna i sitt arbete har
            tillgång till dem. Nycklar, portkoder och larminformation hanteras konfidentiellt och
            endast av behörig personal.
          </p>

          <h2>10. Klagomål</h2>
          <p>
            Tycker du att vi behandlar dina personuppgifter på fel sätt vill vi gärna att du hör av
            dig till oss först. Du har också rätt att lämna klagomål till Integritetsskyddsmyndigheten
            (IMY), som är tillsynsmyndighet:{" "}
            <a href="https://www.imy.se" target="_blank" rel="noopener noreferrer">
              www.imy.se
            </a>
            .
          </p>

          <h2>11. Ändringar i policyn</h2>
          <p>
            Vi kan komma att uppdatera policyn, till exempel om vi byter leverantör. Den senaste
            versionen finns alltid på den här sidan. Villkoren för våra tjänster hittar du i våra{" "}
            <Link href="/allmanna-villkor">allmänna villkor</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyContent;

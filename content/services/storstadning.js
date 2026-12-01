// Storstädning — client copy from Textosweb.docx, "STORSTÄDNING" (2026-11-26).
import {
  DEEP_CLEANING_EXTRAS,
  CANCELLATION_NOTICE_DAYS,
  CANCELLATION_NOTICE_HOURS,
} from "../../lib/pricing";

export const storDifference = {
  title: "Vad är skillnaden mellan storstädning och hemstädning?",
  sections: [
    {
      title: "Storstädning",
      paras: [
        "Storstädning är en mer omfattande och grundlig rengöring där vi lägger extra tid på detaljer och ytor som vanligtvis inte ingår i den löpande hemstädningen. Det kan exempelvis handla om rengöring av snickerier, dörrkarmar, golvlister, element och andra svåråtkomliga ytor.",
        "En storstädning passar särskilt bra inför vår- eller höstsäsongen, inför en speciell tillställning eller när hemmet helt enkelt behöver lite extra omsorg.",
      ],
    },
    {
      title: "Hemstädning",
      paras: [
        "Hemstädning är en regelbunden städning som hjälper dig att hålla hemmet rent och trivsamt i vardagen. Vi fokuserar på de vanligaste städmomenten, såsom dammsugning, golvtorkning, dammtorkning samt rengöring av kök och badrum.",
        "Många av våra kunder väljer att boka storstädning en eller två gånger om året som ett komplement till sin vanliga hemstädning. På så sätt får hemmet en ordentlig uppfräschning samtidigt som den regelbundna städningen hjälper till att bevara resultatet.",
      ],
    },
  ],
};

export const storIncluded = {
  title: "Vad ingår i vår storstädning?",
  intro:
    "Ibland behöver hemmet en ordentlig genomgång, ner till varenda list. Vi går igenom bostadens alla rum med extra omsorg och fokus på detaljer.",
  groups: [
    {
      title: "Generell städning i samtliga rum",
      intro: "Vid vår storstädning går vi igenom bostadens alla rum med extra omsorg och fokus på detaljer. Följande moment ingår:",
      items: [
        "Dammtorkning av väggar och lättåtkomliga ytor.",
        "Noggrann dammsugning och avtorkning av dörrar, dörrkarmar, golvlister, fönsterbrädor och övriga snickerier.",
        "Rengöring och dammtorkning av element samt fria ytor ovanpå garderober och skåp.",
        "Försiktig dammtorkning av prydnadsföremål, hyllor, tavlor och andra synliga inredningsdetaljer.",
        "Avtorkning av eluttag och strömbrytare.",
        "Dammsugning av stoppade möbler, såsom soffor och fåtöljer.",
        "Dammsugning av mattor samt under dem där det är möjligt.",
        "Dammtorkning av lättåtkomliga lampor och armaturer.",
        "Försiktig torrdamning av elektronik, med undantag för bildskärmar.",
        "Rengöring och putsning av speglar.",
        "Tömning av papperskorgar.",
        "Grundlig dammsugning och fuktmoppning av samtliga golv.",
      ],
    },
    {
      title: "Kök",
      intro: "Utöver de generella städmomenten som ingår i samtliga rum utför vi även följande i köket:",
      items: [
        "Noggrann rengöring av köksfläkt och fettfilter (kolfilter ingår ej).",
        "Dammtorkning och rengöring ovanpå köksskåp och hyllor.",
        "Rengöring av köksluckor, både på insidan och utsidan.",
        "Utvändig rengöring av kyl och frys.",
        "Rengöring av kakel och stänkskydd vid diskbänk och arbetsytor.",
        "Avtorkning av socklar och rengöring under köksskåp där det är möjligt.",
        "Rengöring av mikrovågsugn, både invändigt och utvändigt.",
        "Avtorkning av köksapparater och föremål som står framme, exempelvis kaffemaskin, oljeflaskor och kryddburkar.",
        "Invändig rengöring av den översta besticklådan.",
        "Rengöring av skåpet där sopbehållaren förvaras, både invändigt och utvändigt.",
        "Tömning av sopor samt rengöring och avtorkning av sopkärl.",
        "Noggrann rengöring och putsning av diskho, blandare, sil och diskpropp.",
      ],
      afterTitle: "Bra att veta:",
      afterItems: [
        "Invändig rengöring av kyl, frys, ugn, köksskåp och lådor ingår inte i vår ordinarie storstädning, med undantag för den översta besticklådan och skåpet där sopbehållaren finns.",
        "Önskar du en mer omfattande rengöring av dessa utrymmen? Kontakta oss gärna så hjälper vi dig att boka det som en tilläggstjänst.",
      ],
    },
    {
      title: "Badrum",
      intro: "Utöver de generella städmomenten som ingår i samtliga rum utför vi även följande i badrummet:",
      items: [
        "Noggrann rengöring av väggar och golv.",
        "Rengöring och putsning av blandare, duschmunstycken och synliga rör.",
        "Borttagning av kalk-, fett- och tvålavlagringar på väggar, kakel och fogar i den mån det är möjligt.",
        "Grundlig rengöring av duschutrymme eller badkar.",
        "Rengöring av golvbrunn och åtkomliga delar.",
        "Utvändig rengöring och avtorkning av badrumsskåp.",
        "Rengöring och putsning av handfat och vattenkranar.",
        "Noggrann rengöring av toalettstol, både invändigt och utvändigt.",
        "Utvändig rengöring av tvättmaskin och torktumlare samt rengöring av tvättmedelsfacket.",
        "Rengöring av luddfilter i torktumlare.",
        "Avtorkning av flaskor och andra lättåtkomliga hygienprodukter som står framme.",
      ],
      afterTitle: "Bra att veta:",
      afterItems: [
        "Om badkaret har en löstagbar front behöver denna demonteras av kunden innan städningen, så att vi kommer åt att rengöra under och bakom badkaret.",
        "Invändig rengöring av badrumsskåp och rengöring av vattenlås ingår inte i vår ordinarie storstädning.",
        "Kalkavlagringar och missfärgningar som inte kan avlägsnas med vanliga rengöringsmetoder kan kräva särskild behandling och omfattas inte av det ordinarie städresultatet.",
        "Mögelsanering ingår inte i vår ordinarie storstädning.",
      ],
    },
    {
      title: "Sovrum",
      intro: "Utöver de generella städmomenten som ingår i samtliga rum utför vi även följande i sovrummet:",
      items: [
        "Bäddning av sängar för ett rent och välordnat intryck.",
        "Noggrann dammtorkning eller dammsugning av sänggavlar och sängramar, beroende på material och utformning.",
      ],
    },
    {
      title: "Hall",
      intro: "Utöver de generella städmomenten som ingår i samtliga rum utför vi även följande i hallen:",
      items: [
        "Noggrann dammtorkning och avtorkning av trappräcken, ledstänger och spjälor.",
        "Dammsugning och rengöring av skoställ och lättåtkomliga förvaringsytor.",
        "Rengöring och avtorkning av hatthylla.",
        "Utvändig avtorkning av elcentral och proppskåp.",
      ],
    },
    {
      title: "Tilläggstjänster",
      intro: "Vi kan också hjälpa dig med följande, som du väljer i kalkylatorn nedan. Priserna är inklusive moms och efter RUT-avdrag.",
      items: [
        `Kyl och frys invändigt, utan avfrostning – ${DEEP_CLEANING_EXTRAS.kylFrys} kr`,
        `Kyl och frys med avfrostning – ${DEEP_CLEANING_EXTRAS.kylFrysDefrost} kr`,
        `Diskmaskin invändigt – ${DEEP_CLEANING_EXTRAS.diskmaskin} kr`,
        `Skåp och garderober invändigt – ${DEEP_CLEANING_EXTRAS.kapGarderob} kr`,
        `Balkong eller förråd – ${DEEP_CLEANING_EXTRAS.forrad} kr`,
        `Tvättmaskin eller torktumlare invändigt – ${DEEP_CLEANING_EXTRAS.tvattmaskin} kr`,
        `Väggtvätt – ${DEEP_CLEANING_EXTRAS.vaggtvatt} kr per vägg`,
      ],
      notes: ["Fönsterputs ingår inte i storstädningen men kan bokas som en egen tjänst."],
    },
  ],
};

// The four cards under "Så går det till". Storstädning is a one-off job, so
// the hemstädning flow (provstädning -> uppföljning -> avtal om löpande) does
// not apply here and must never be copied over: there is no trial cleaning and
// no recurring agreement to sign.
//
// Step 2 says the förfrågan is not binding. That is the client's own wording
// ("kostnadsfri och ej bindande", Textosweb 2026-11-26) and Pablo's decision of
// 2026-11-28 that a förfrågan does not reserve the hour.
//
// Step 4 deliberately does NOT promise the 48 h guarantee: terms
// .satisfactionGuaranteeHours in config/prices.json applies to "movecleaning"
// only. Bokningsvillkor point 12 gives every other service "så snart som
// möjligt" with no deadline, so that is what this says.
export const storSteps = {
  title: "Så går det till",
  intro:
    "Storstädning är en engångsstädning. Du bokar den när du behöver den, utan avtal och utan bindningstid.",
  steps: [
    {
      title: "Beräkna pris",
      text: "Ange bostadens storlek och de tillval du vill ha, så ser du ett preliminärt pris direkt. Alla priser visas efter RUT-avdrag.",
    },
    {
      title: "Skicka din förfrågan",
      text: "Välj den tid som passar dig och skicka din förfrågan. Den är kostnadsfri och inte bindande. Vi återkommer med ett prisförslag och bekräftar tiden.",
    },
    {
      title: "Vi storstädar",
      text: "Vi tar med all utrustning och alla städprodukter och går igenom bostaden enligt checklistan ovan.",
    },
    {
      title: "Efter städningen",
      text: `Är något inte som du förväntade dig hör du av dig så snart som möjligt, så åtgärdar vi det. Behöver du avboka går det kostnadsfritt senast ${CANCELLATION_NOTICE_HOURS} timmar (${CANCELLATION_NOTICE_DAYS} dagar) före avtalad starttid.`,
    },
  ],
};

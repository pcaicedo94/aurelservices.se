import React from "react";

// The three figures on Om oss. They are claims about the company, so each one
// has to come from the client and not from a template: 18 years in the trade,
// 250 customers and 400 cleaned homes are his own numbers (the last raised
// from 200 on 2026-11-28).
//
// A fourth card, "3 Byggföretag som kunder", was removed the same day at the
// client's request: the three construction clients are shown on the home page
// with their logos, where the claim carries its own proof, and a bare "3" said
// less than the logos do. Three cards, so col-lg-4 and not col-lg-3: the row
// has to stay full.
const FACTS = [
  { value: "18 års", label: "Erfarenhet", delay: 200 },
  { value: "250", label: "Nöjda kunder", delay: 400 },
  { value: "400", label: "Städade hem", delay: 600 },
];

const FunFacts = () => {
  return (
    <>
      <div className="fun-facts-area ptb-100">
        <div className="container">
          <div className="row">
            {FACTS.map((fact) => (
              <div
                key={fact.label}
                className="col-lg-4 col-sm-6"
                data-aos="fade-up"
                data-aos-delay={fact.delay}
                data-aos-duration="1200"
                data-aos-once="true"
              >
                <div className="single-fun-fact">
                  <h3>
                    {fact.value}
                    <span className="sign-icon">+</span>
                  </h3>
                  <p>{fact.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default FunFacts;

import React from "react";
import s from "../../styles/alltid.module.css";
import { PILLARS, EXTRAS } from "../../content/alltidHosAurel";

// "Alltid hos Aurel" as a band on the page, not just a list beside the form.
//
// It exists because the three things people actually worry about when they let
// a stranger into their home — is the cleaner employed on proper terms, who
// pays if something breaks, what happens if the job is bad — were only visible
// to someone who had already opened a calculator, and buried in the FAQ and
// the terms page for everyone else.
//
// The words come from content/alltidHosAurel.js, which the booking summary
// reads too; the icons are the only thing this file owns. See that file for
// which of these claims the client has confirmed and which figures may not be
// written.
const ICONS = {
  kollektivavtal: (
    <path
      d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Zm5 0V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-7 5h8m-8 4h5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  forsakring: (
    <path
      d="M12 3.5 19 6v6c0 4.2-2.9 7.4-7 8.5-4.1-1.1-7-4.3-7-8.5V6l7-2.5Zm-3 8.8 2.2 2.2 4.3-4.3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  garanti: (
    <path
      d="M12 3.5a3 3 0 0 1 2.3 1.1 3 3 0 0 1 3.1 3.1A3 3 0 0 1 18.5 12a3 3 0 0 1-1.1 4.3 3 3 0 0 1-3.1 3.1A3 3 0 0 1 12 20.5a3 3 0 0 1-2.3-1.1 3 3 0 0 1-3.1-3.1A3 3 0 0 1 5.5 12a3 3 0 0 1 1.1-4.3 3 3 0 0 1 3.1-3.1A3 3 0 0 1 12 3.5Zm-2.3 8.6 1.9 1.9 3.7-3.7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

const AlltidHosAurel = () => {
  return (
    <section className={s.section} aria-labelledby="alltid-title">
      <div className={s.inner}>
        <header className={s.head}>
          <p className={s.eyebrow}>Trygghet</p>
          <h2 id="alltid-title" className={s.title}>
            Alltid hos Aurel
          </h2>
        </header>

        <ul className={s.cards}>
          {PILLARS.map((pillar) => (
            <li key={pillar.key} className={s.card}>
              <span className={s.iconWrap}>
                <svg viewBox="0 0 24 24" className={s.icon} aria-hidden="true">
                  {ICONS[pillar.key]}
                </svg>
              </span>
              <h3 className={s.cardTitle}>{pillar.title}</h3>
              <p className={s.cardText}>{pillar.text}</p>
            </li>
          ))}
        </ul>

        <ul className={s.extras}>
          {EXTRAS.map((extra) => (
            <li key={extra} className={s.extra}>
              {extra}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AlltidHosAurel;

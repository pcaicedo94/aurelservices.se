import React from "react";
import { FOUND_VIA_LABEL, FOUND_VIA_OPTIONS } from "../../lib/foundVia";

// The optional "Hur hittade du oss?" select, shared by the quote modal, the
// contact form and the booking forms (see lib/foundVia.js). `hideLabel` is for
// the contact form, whose fields carry no visible labels: the label stays for
// screen readers and the empty option says what the select asks.
const FoundViaSelect = ({ id, value, onChange, hideLabel = false }) => (
  <div className="form-group">
    <label htmlFor={id} className={hideLabel ? "visually-hidden" : undefined}>
      {FOUND_VIA_LABEL}
    </label>
    <select id={id} className="form-control" value={value} onChange={onChange}>
      <option value="">{hideLabel ? `${FOUND_VIA_LABEL} (valfritt)` : "Valfritt – välj ett alternativ"}</option>
      {FOUND_VIA_OPTIONS.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  </div>
);

export default FoundViaSelect;

import React from "react";

const ContactInfo = () => {
  return (
    <>
      <div className="contact-box pt-100">
        <div className="container">
          {/* Section heading: the four cards below are H3, so without it the
              page jumped straight from the H1 in the page banner to H3. */}
          <h2 className="contact-box-title">Kontaktuppgifter</h2>
          {/* Q90, bekräftat av kunden 2026-10-15: alltid svar inom 24 timmar. */}
          <p className="text-center">Du får svar på din förfrågan inom 24 timmar.</p>
          <div className="row justify-content-center">
            <div className="col-lg-3 col-md-6">
              <div className="single-contact-box">
                <i className="fa fa-map-marker"></i>
                <div className="content-title">
                  <a href="https://tinyurl.com/AurelstadAB">
                    <h3>Adress</h3>
                    <p>Aurel Städ & Allservice AB</p>
                    <p>
                      Bredängs Allé 10 NB
                      <br />
                      127 32 Skärholmen
                    </p>
                  </a>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="single-contact-box">
                <i className="fa fa-envelope"></i>
                <div className="content-title">
                  <a href="mailto:info@aurelservice.se">
                    <h3>Email</h3>
                    <p>info@aurelservice.se</p>
                    <p>&nbsp;</p>
                  </a>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="single-contact-box">
                <i className="fa fa-phone"></i>
                <div className="content-title">
                  <a href="tel:+46760450228">
                    <h3>Telefon</h3>
                    <p>+46 76 045 0228</p>
                    <p>+46 8 708 97 77</p>
                  </a>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="single-contact-box">
                <i className="fab fa-instagram"></i>
                <div className="content-title">
                  <a
                    href="https://www.instagram.com/aurel.allservice/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <h3>Instagram</h3>
                    <p>@AurelServices</p>
                    <p>&nbsp;</p>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactInfo;

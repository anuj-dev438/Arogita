
import React from 'react';
import { deliveryStepsData } from '../../data/dairyData';
import './StepsAndFooter.css';

const StepsAndFooter = () => {
  return (
    <>
      {/* Three Steps Section */}
      <section className="steps-section" id="how-it-works">

        <div className="steps-heading">
          <h2>Your first delivery, in 3 steps</h2>
          <p>Getting fresh dairy products delivered is simple.</p>
        </div>

        <div className="steps-grid">

          {deliveryStepsData.map((item, index) => (
            <React.Fragment key={item.step}>

              <div className="step-card">

                <div className="step-number">
                  {item.step}
                </div>

                <div className="step-content">
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>

              </div>

              {index !== deliveryStepsData.length - 1 && (
                <div className="step-arrow" aria-hidden="true">
                  →
                </div>
              )}

            </React.Fragment>
          ))}

        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bottom-cta">

        <div className="cta-content">
          <h2>Ready for your first delivery?</h2>
          <p>Start small with a 2-day trial.</p>
        </div>

        <button className="btn-yellow">
          Try a 2-day trial
          <span>→</span>
        </button>

      </section>
    </>
  );
};

export default StepsAndFooter;

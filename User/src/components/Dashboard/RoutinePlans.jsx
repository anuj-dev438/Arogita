
import React from 'react';
import { routinePlansData, deliveryNoticeText } from '../../data/dairyData';
import './RoutinePlans.css';

const RoutinePlans = () => {
  return (
   <section className="routine-section" id="plans">

      {/* Section Heading */}
      <div className="routine-heading">
        <h2>A plan for your routine</h2>
        <p className="sub-heading">
          Start with a 2-day trial, or explore a subscription.
        </p>
      </div>

      {/* Routine Cards */}
      <div className="routine-grid">
        {routinePlansData.map((plan, index) => (
          <div
            className={`routine-card ${index === 0 ? 'routine-card-green' : 'routine-card-white'}`}
            key={plan.id}
          >
            <div className="routine-card-content">
              <h3>{plan.title}</h3>
              <p>{plan.description}</p>
            </div>

            <a href={`#${plan.id}`} className="routine-link">
              {plan.linkText} 
            </a>
          </div>
        ))}
      </div>

      {/* Delivery Notice */}
      <div className="delivery-notice">
        <span className="notice-icon">⏰</span>
        <p>{deliveryNoticeText}</p>
      </div>

    </section>
  );
};

export default RoutinePlans;

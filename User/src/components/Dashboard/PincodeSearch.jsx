import React, { useState } from 'react';
import './PincodeSearch.css';

const PinIcon = () => (
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">

<path    d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"    stroke="currentColor"    strokeWidth="1.8"    strokeLinejoin="round"  />
<circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
</svg>
);

const SearchIcon = () => (
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
<circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
<path    d="m20 20-3.5-3.5"    stroke="currentColor"    strokeWidth="1.8"    strokeLinecap="round"  />
</svg>
);

const PincodeSearch = ({ searchQuery = '', setSearchQuery = () => {} }) => {
const [city, setCity] = useState('');
const [status, setStatus] = useState({ type: '', message: '' });

const handleCityCheck = (e) => {
e.preventDefault();


const cityName = city.trim();

if (cityName.length < 2 || !cityName.split('').some(char => /[a-zA-Z]/.test(char))) {
  setStatus({
    type: 'error',
    message: 'Please enter a valid city name.'
  });
  return;
}

setStatus({
  type: 'success',
  message: `Checking delivery availability for ${cityName}...`
});


};

return (
<>
<section className="pincode-section" aria-labelledby="pincode-heading">
<form className="pincode-box" onSubmit={handleCityCheck} noValidate>


      <div className="pin-left">
        <span className="pin-icon">
          <PinIcon />
        </span>

        <div className="pin-text">
          <h3 id="pincode-heading">Do we deliver to you?</h3>
          <p>Enter your city to check delivery availability.</p>
        </div>
      </div>

      <div className={`pin-right ${status.type === 'error' ? 'has-error' : ''}`}>
        <input
          type="text"
          placeholder="Enter your city name"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setStatus({ type: '', message: '' });
          }}
          aria-label="City name"
        />

        <button type="submit" className="check-btn">
          Check
        </button>
      </div>

      {status.message && (
        <p className={`pin-status ${status.type}`} role="status">
          {status.message}
        </p>
      )}

    </form>
  </section>

  <form
    className="search-bar-wrapper"
    onSubmit={(e) => e.preventDefault()}
    role="search"
  >
    <span className="search-icon">
      <SearchIcon />
    </span>

    <input
      type="text"
      placeholder="Search milk, paneer, ghee and more"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      aria-label="Search dairy products"
    />

    {searchQuery && (
      <button
        type="button"
        className="search-clear-btn"
        onClick={() => setSearchQuery('')}
        aria-label="Clear search"
      >
        ✕
      </button>
    )}

    <button type="submit" className="search-submit-btn">
      Search
    </button>
  </form>
</>


);
};

export default PincodeSearch;

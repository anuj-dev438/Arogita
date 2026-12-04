
import React, { useState } from 'react';

import HeroSection from './HeroSection';
import PincodeSearch from './PincodeSearch';
import ShopDairy from './ShopDairy';
import RoutinePlans from './RoutinePlans';
import StepsAndFooter from './StepsAndFooter';
import BlogSection from './BlogSection';
import Testimonial from './Testimonial.jsx';
import HeroSlider from './HeroSlider.jsx';

import './Dashboard.css';

const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <main className="dashboard-container">

      <HeroSection />
      <HeroSlider />

      <PincodeSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <ShopDairy searchQuery={searchQuery} />

      <RoutinePlans />

      <BlogSection />

      <Testimonial />

      <StepsAndFooter />

    </main>
  );
};

export default Dashboard;

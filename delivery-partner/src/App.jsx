
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar/Navbar';
import DeliveryPartnerProfile from './components/DeliveryPartnerProfile/DeliveryPartnerProfile';
import TodaysDeliveries from './components/TodaysDeliveries/TodaysDeliveries';
import DeliveryDetail from './components/DeliveryDetail/DeliveryDetail';
import CantDeliver from './components/CantDeliver/CantDeliver';
import DeliveryComplete from './components/DeliveryComplete/DeliveryComplete';
import Notifications from './components/Notification/Notifications';
import './App.css';
import Login from './components/Login/Login';
function App() {
  return (
    <div className="app">
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <DeliveryPartnerProfile />
            </>
          }
        />
<Route path='/Today-Delivery' element={<>
<Navbar />
<TodaysDeliveries />
</>}/>

<Route path='/Delivery-details' element={
  <>
  <Navbar />
  <DeliveryDetail />
  </>
}/>

<Route path='/Cant-deliver' element={<>
<Navbar />
<CantDeliver />

</>}
  />

  <Route path="/login" element={<Login />} />

  <Route path='/Complete-delivery' element={
    <>
    <Navbar />
<DeliveryComplete />

    </>
  }/>

<Route path='/notifications' element={<>
  <Navbar />
  <Notifications />
  </>}/>

      </Routes>
    </div>
  );
}

export default App;
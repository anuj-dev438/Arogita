import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar/Navbar';
import Dashboard from './components/Dashboard/Dashboard';
import Footer from './components/Footer/Footer';

import Login from './components/Login/Login1';
import Login2 from './components/Login/Login2';
import VerificationPage from './components/Login/VerificationPage';
import ForgotPassword from './components/Login/ForgetPassword';
import Signup from './components/Signup/Signup';

import Navbar1 from './components/Navbar/Navbar1';
import Dashboard1 from './components/Dashboard1/Dashboard';

import DairyStore from './components/Dairy/Dairy';
import ProductDetail from './components/Dairy/ProductDetails';
import Basket from './components/Dairy/Basket';

import Subscribe from './components/Plans/Subscribeplan';
import MyPlans from './components/Plans/Myplan';

import Wallet from './components/Wallet/Walletdashboard';
import AddMoney from './components/Wallet/AddMoney';

import Account from './components/Profile/Account';
import AccountSettings from './components/Profile/AccountSetting';
import PrivacySharing from './components/Profile/PrivacySharing';


import MyOrders from './components/Delevires/MyOrders';
import Deliveries from './components/Delevires/Deliveries';
import ReportProblem from './components/Delevires/ReportProblem';
import DeliveryAddress from './components/Delevires/DeliveryAddress';

import Notifications from './components/Notification/NotificationsPage';
import Payment from './components/Wallet/Payment';
import PersonalDetails from './components/Profile/PersonalDetails';
import MilkSubscription from './components/Plans/MilkSubscription';

import './App.css';

function App() {
  return (
    <div className="app">
      <Routes>

        {/* Home Page */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Dashboard />
              <Footer />
            </>
          }
        />

        {/* Authentication Pages */}
        <Route path="/Login1" element={<Login />} />
        <Route path="/Login2" element={<Login2 />} />
        <Route path="/verification" element={<VerificationPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/Signup" element={<Signup />} />

        {/* Main Dashboard */}
        <Route
          path="/dashboard"
          element={
            <>
              <Navbar1 />
              <Dashboard1 />
              <Footer />
            </>
          }
        />

        {/* Dairy Store */}
        <Route
          path="/shop"
          element={
            <>
              <Navbar1 />
              <DairyStore />
            </>
          }
        />

        {/* Product Details */}
        <Route
          path="/product"
          element={
            <>
              <Navbar1 />
              <ProductDetail />
            </>
          }
        />

        {/* Basket */}
        <Route
          path="/basket"
          element={
            <>
              <Navbar1 />
              <Basket />
            </>
          }
        />

        {/* Report Problem */}
        <Route
          path="/report&problem"
          element={
            <>
              <Navbar1 />
              <ReportProblem />
            </>
          }
        />

        {/* Delivery Address */}
        <Route
          path="/SavedAddress"
          element={
            <>
              <Navbar1 />
              <DeliveryAddress />
            </>
          }
        />

        {/* Plans */}

        <Route path='/plans1' element={<>
        <Navbar1 />
        <MilkSubscription />
        </>}/>
        <Route
          path="/plans"
          element={
            <>
              <Navbar1 />
              <Subscribe />
            </>
          }
        />
        {/* My Plans */}
        <Route
          path="/My-Plans"
          element={
            <>
              <Navbar1 />
              <MyPlans />
            </>
          }
        />

        {/* Wallet */}
        <Route
          path="/wallet"
          element={
            <>
              <Navbar1 />
              <Wallet />
            </>
          }
        />

        <Route
          path="/AddMoney"
          element={
            <>
              <Navbar1 />
              <AddMoney />
            </>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <>
              <Navbar1 />
              <Account />
            </>
          }
        />

        <Route
          path="/account-settings"
          element={
            <>
              <Navbar1 />
              <AccountSettings />
            </>
          }
        />

        <Route
          path="/Privacy&Photo"
          element={
            <>
              <Navbar1 />
              <PrivacySharing />
            </>
          }
        />

        <Route
          path="/Personal-details"
          element={
            <>
              <Navbar1 />
              <PersonalDetails />
            </>
          }
        />

        {/* Orders */}
        <Route
          path="/My-Orders"
          element={
            <>
              <Navbar1 />
              <MyOrders />
            </>
          }
        />

        {/* Notifications */}
        <Route
          path="/Notification"
          element={
            <>
              <Navbar1 />
              <Notifications />
            </>
          }
        />

        

        {/* Deliveries */}
        <Route
          path="/deliveries"
          element={
            <>
              <Navbar1 />
              <Deliveries />
            </>
          }
        />

{/* Payment */}

<Route path='payment' element={<>
  <Navbar1 />
  <Payment />
  </>}/>

      </Routes>
    </div>
  );
}

export default App;
 
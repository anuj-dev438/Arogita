
import React from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import AdminLayout from "./components/AdminLayout/AdminLayout";

import OperationsDashboard from "./components/OperationsDashboard/OperationsDashboard";
import CustomersSupport from "./components/CustomersSupport/CustomersSupport";
import Deliveries from "./components/Deliveries/Deliveries";
import Orders from "./components/Orders/Orders";
import OrderDetails from "./components/OrderDetails/OrderDetails";
import ProductsStock from "./components/ProductsStock/ProductsStock";
import WalletRefunds from "./components/WalletRefunds/WalletRefunds";
import Subscriptions from "./components/Subscriptions/Subscriptions";
import StaffRoles from "./components/StaffRoles/StaffRoles";
import StaffSignIn from "./components/StaffSignIn/StaffSignIn";
import AddProduct from "./components/AddProduct/AddProduct";
import InviteStaff from "./components/InviteStaff/InviteStaff";
import AdminSendNotification from "./components/Notification/Notification";
import SubscriptionPlan from "./components/SubscriptionPlan/SubscriptionPlan";

import "./App.css";

function SubscriptionRoutes() {
  const navigate = useNavigate();

  return (
    <>
      {/* Customer Subscriptions */}
      <Route
        path="/subscriptions"
        element={
          <AdminLayout title="Subscriptions">
            <Subscriptions
              onCreatePlan={() => navigate("/subscription-plans")}
              onManagePlan={(id) =>
                navigate(`/subscriptions/${id}`)
              }
            />
          </AdminLayout>
        }
      />

      {/* Subscription Plan Management */}
      <Route
        path="/subscription-plans"
        element={
          <AdminLayout title="Subscription Plans">
            <SubscriptionPlan />
          </AdminLayout>
        }
      />
    </>
  );
}

export default function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* Staff Login */}
      <Route path="/" element={<StaffSignIn />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <AdminLayout title="Operations Dashboard">
            <OperationsDashboard />
          </AdminLayout>
        }
      />

      {/* Customers */}
      <Route
        path="/customers"
        element={
          <AdminLayout title="Customers & Support">
            <CustomersSupport />
          </AdminLayout>
        }
      />

      {/* Deliveries */}
      <Route
        path="/deliveries"
        element={
          <AdminLayout title="Deliveries">
            <Deliveries />
          </AdminLayout>
        }
      />

      {/* Orders */}
      <Route
        path="/orders"
        element={
          <AdminLayout title="Orders">
            <Orders />
          </AdminLayout>
        }
      />

      {/* Order Details */}
      <Route
        path="/orders/:orderId"
        element={
          <AdminLayout title="Order Details">
            <OrderDetails />
          </AdminLayout>
        }
      />

      {/* Products */}
      <Route
        path="/products"
        element={
          <AdminLayout title="Products & Stock">
            <ProductsStock />
          </AdminLayout>
        }
      />

      {/* Add Product */}
      <Route
        path="/AddProduct"
        element={
          <AdminLayout title="Add Product">
            <AddProduct />
          </AdminLayout>
        }
      />

      {/* Wallet */}
      <Route
        path="/wallet"
        element={
          <AdminLayout title="Wallet & Refunds">
            <WalletRefunds />
          </AdminLayout>
        }
      />

      {/* Subscriptions */}
      <Route
        path="/subscriptions"
        element={
          <AdminLayout title="Subscriptions">
            <Subscriptions
              onCreatePlan={() =>
                navigate("/subscription-plans")
              }
              onManagePlan={(id) =>
                navigate(`/subscriptions/${id}`)
              }
            />
          </AdminLayout>
        }
      />

      {/* Subscription Plan */}
      <Route
        path="/subscription-plans"
        element={
          <AdminLayout title="Subscription Plans">
            <SubscriptionPlan />
          </AdminLayout>
        }
      />

      {/* Staff */}
      <Route
        path="/staff"
        element={
          <AdminLayout title="Staff & Roles">
            <StaffRoles />
          </AdminLayout>
        }
      />

      {/* Invite Staff */}
      <Route
        path="/invite-staff"
        element={
          <AdminLayout title="Invite Staff">
            <InviteStaff
              onClose={() => window.history.back()}
              onSubmit={async (formData) => {
                console.log("Invite staff:", formData);
              }}
            />
          </AdminLayout>
        }
      />

      {/* Notifications */}
      <Route
        path="/Notifications"
        element={
          <AdminLayout title="Notification">
            <AdminSendNotification />
          </AdminLayout>
        }
      />

      {/* Unknown Route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

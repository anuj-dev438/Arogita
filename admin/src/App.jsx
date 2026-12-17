
import React from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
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
import CreateSubscriptionPlan from "./components/CreateSubscriptionPlan/CreateSubscriptionPlan";
import StopDetails from "./components/StopDetails/StopDetails";
import Settings from "./components/Settings/Settings";
import DeliveryPartners from "./components/DeliveryPartners/DeliveryPartners";
import Users from "./components/Users/Users";

import "./App.css";

// Protected Route
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex items-center justify-center text-sm text-[#1B4332]">
        Verifying session...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Public Route - Login hamesha accessible rahega
function PublicOnlyRoute({ children }) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex items-center justify-center text-sm text-[#1B4332]">
        Loading...
      </div>
    );
  }

  return children;
}

export default function App() {
  const navigate = useNavigate();

  return (
    <Routes>

      {/* Login */}
      <Route
        path="/"
        element={
          <PublicOnlyRoute>
            <StaffSignIn />
          </PublicOnlyRoute>
        }
      />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AdminLayout title="Operations Dashboard">
              <OperationsDashboard />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Users Management */}
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <AdminLayout title="Users Management">
              <Users />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Customers */}
      <Route
        path="/customers"
        element={
          <ProtectedRoute>
            <AdminLayout title="Customers & Support">
              <CustomersSupport />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Deliveries */}
      <Route
        path="/deliveries"
        element={
          <ProtectedRoute>
            <AdminLayout title="Deliveries">
              <Deliveries />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Stop Details */}
      <Route
        path="/deliveries/:jobId"
        element={
          <ProtectedRoute>
            <AdminLayout title="Stop Details">
              <StopDetails />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Orders */}
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <AdminLayout title="Orders">
              <Orders />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Order Details */}
      <Route
        path="/orders/:orderId"
        element={
          <ProtectedRoute>
            <AdminLayout title="Order Details">
              <OrderDetails />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Products */}
      <Route
        path="/products"
        element={
          <ProtectedRoute>
            <AdminLayout title="Products & Stock">
              <ProductsStock />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Add Product */}
      <Route
        path="/AddProduct"
        element={
          <ProtectedRoute>
            <AdminLayout title="Add Product">
              <AddProduct onBack={() => navigate("/products")} />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Wallet */}
      <Route
        path="/wallet"
        element={
          <ProtectedRoute>
            <AdminLayout title="Wallet & Refunds">
              <WalletRefunds />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Subscriptions */}
      <Route
        path="/subscriptions"
        element={
          <ProtectedRoute>
            <AdminLayout title="Subscriptions">
              <Subscriptions
                onCreatePlan={() => navigate("/subscription-plans/create")}
                onManagePlan={(id) => navigate(`/subscriptions/${id}`)}
              />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Subscription Plans */}
      <Route
        path="/subscription-plans"
        element={
          <ProtectedRoute>
            <AdminLayout title="Subscription Plans">
              <SubscriptionPlan />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Create Subscription Plan */}
      <Route
        path="/subscription-plans/create"
        element={
          <ProtectedRoute>
            <AdminLayout title="Create Subscription Plan">
              <CreateSubscriptionPlan
                onBack={() => navigate("/subscription-plans")}
                onSuccess={() => navigate("/subscription-plans")}
              />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Staff */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute>
            <AdminLayout title="Staff & Roles">
              <StaffRoles />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Delivery Partners */}
      <Route
        path="/delivery-partners"
        element={
          <ProtectedRoute>
            <AdminLayout title="Delivery Partners">
              <DeliveryPartners />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Invite Staff */}
      <Route
        path="/invite-staff"
        element={
          <ProtectedRoute>
            <AdminLayout title="Invite Staff">
              <InviteStaff
                onClose={() => navigate("/staff")}
                onSubmit={async () => {
                  throw new Error(
                    "Staff invitation endpoint is not available on the backend yet. Please wire POST /api/v1/users/invite."
                  );
                }}
              />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Notifications */}
      <Route
        path="/Notifications"
        element={
          <ProtectedRoute>
            <AdminLayout title="Notifications">
              <AdminSendNotification />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Settings */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AdminLayout title="Settings">
              <Settings />
            </AdminLayout>
          </ProtectedRoute>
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

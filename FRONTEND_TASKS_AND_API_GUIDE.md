# Aarogita Frontend — Fixes Applied & Team Implementation Guide

This document summarizes:
1. **Critical fixes already applied** across `admin`, `User`, and `delivery-partner`.
2. **Remaining fixes & backend dependencies** to coordinate before release.
3. **Missing UI features** where the backend API is already built and ready, along with exact API contracts and target files for the frontend team.

---

## Part 1: Already Fixed (Do Not Redo)

### Admin (`admin/`)
- **Unified API Client & Environment URL (`admin/src/services/api.js`)**
  - Reads `import.meta.env.VITE_API_BASE_URL` (falls back to `http://localhost:3000/api/v1`).
  - Enabled `withCredentials: true` for cookie support alongside `Bearer` token auth.
  - Added `401` token-refresh retry interceptor (`POST /auth/refresh`) with request queuing and automatic session cleanup if refresh fails.
- **Auth Service Import (`admin/src/services/authService.js`)**
  - Switched `import api from "../api"` to `import api from "./api"` so auth uses the unified interceptor-enabled client.
  - *Cleanup for team:* Verify nothing else imports `admin/src/api.js` and delete that duplicate file.
- **Route Protection (`admin/src/App.jsx`, `admin/src/components/Sidebar/Sidebar.jsx`)**
  - Added `ProtectedRoute` and `PublicOnlyRoute` backed by `AuthContext` (`ADMIN` role check).
  - Removed dead `SubscriptionRoutes` helper and duplicate route entries.
  - Fixed `/Dashboard` link casing in `Sidebar.jsx` to `/dashboard`.
- **Add Product Navigation & Payload (`admin/src/components/AddProduct/AddProduct.jsx`, `admin/src/App.jsx`)**
  - Passed `onBack={() => navigate("/products")}` and added `navigate("/products")` fallback inside `AddProduct.jsx`.
  - Fixed submission payload to `{ product: { ... }, variants: [...] }` (stripping empty optional strings) to match backend `CreateProductWithVariantsSchema`.
- **Create Subscription Plan Flow (`admin/src/components/SubscriptionPlan/SubscriptionPlan.jsx`, `CreateSubscriptionPlan.jsx`, `admin/src/App.jsx`)**
  - Replaced dead `open-create-subscription-plan` custom DOM event with route `/subscription-plans/create`.
  - Fixed `CreateSubscriptionPlan.jsx` to fetch variants from `GET /products` (instead of non-existent `/product-variants`), use valid `billingType` values (`DAILY`, `WEEKLY`, `MONTHLY`, `FIXED_CYCLE`), and wrap payload as `{ plan: { ... }, items: [...] }`.
- **Staff List Endpoint (`admin/src/components/StaffRoles/StaffRoles.jsx`)**
  - Replaced non-existent `GET /staff` with `GET /users?role=ADMIN` + `GET /users?role=SUPPORT`.
- **Invite Staff Error Feedback (`admin/src/components/InviteStaff/InviteStaff.jsx`, `admin/src/App.jsx`)**
  - Added error banner rendering in `InviteStaff.jsx` and replaced silent `console.log` with an explicit error until the backend invite endpoint exists.

### User (`User/`)
- **Complaints Service (`User/src/services/report.js`)**
  - Fixed `api.get` / `api.post` crash by switching to the fetch-based `apiRequest` helper from `User/src/services/api.js`.
- **Removed Exposed Secret (`User/.env`)**
  - Removed `VITE_RAZORPAY_KEY_SECRET` from frontend `.env`.
  - **Action required:** Rotate the exposed Razorpay secret key in the Razorpay Dashboard if it was ever committed to Git or deployed.
- **Router JSX Fix (`User/src/App.jsx`)**
  - Fixed stray `//my-plans` and `//Payment` text lines inside `<Routes>` into proper JSX comments.

### Delivery Partner (`delivery-partner/`)
- **Defensive Data Handling (`delivery-partner/src/components/TodaysDeliveries/TodaysDeliveries.jsx`)**
  - Added `res?.data ?? res` normalization and safe defaults/optional chaining for `summary` and `stops`.

> **Note on Review Item #11 (`/delivery/customer/deliveries`):** Verified in backend (`src/modules/delivery/delivery.routes.ts`) that `GET /api/v1/delivery/customer/deliveries` (and alias `GET /api/v1/deliveries`) already exists and matches `User/src/services/deliveryService.js`. No endpoint change needed.

---

## Part 2: Remaining Bugs & Cross-Team Fixes

| App | Issue | What to Do |
|---|---|---|
| **Backend + Admin** | `InviteStaff` has no backend endpoint (`StaffRoles.jsx`, `InviteStaff.jsx`) | **Backend:** Add `POST /api/v1/users/invite` (or `/admin/staff/invite`). Also align roles: backend `Role` enum currently has `ADMIN`, `SUPPORT`, `DELIVERY_PARTNER`, `CUSTOMER`, whereas `InviteStaff.jsx` lists `OPERATIONS_MANAGER`, `FINANCE`, `INVENTORY_MANAGER`. **Frontend:** Wire `onSubmit` in `App.jsx` & `StaffRoles.jsx` once endpoint is ready. |
| **Admin** | Duplicate `admin/src/api.js` | Grep for `../api` across `admin/src/`. If unused, delete `admin/src/api.js`. |
| **User** | `User/src/services/api.js` lacks `401` auto-refresh | Port the `/auth/refresh` retry logic (similar to `delivery-partner/src/services/api.js`) into `User/src/services/api.js` so expired tokens refresh seamlessly. |
| **User** | `ReportProblem.jsx` requires `uploadEvidenceImage` prop (`User/src/components/Delevires/ReportProblem.jsx`) | `App.jsx` renders `<ReportProblem />` without `orderId` or `uploadEvidenceImage`. Either wire an image upload service + pass `orderId` from order/delivery history navigation state, or allow selecting a recent order inside `ReportProblem`. |
| **User** | Unused duplicate `User/src/components/Profile/ReportProblem.jsx` | Remove or consolidate with `User/src/components/Delevires/ReportProblem.jsx` to avoid confusion. |

---

## Part 3: Missing Features to Implement (Backend Already Ready)

All endpoints below are relative to `VITE_API_BASE_URL` (e.g. `http://localhost:3000/api/v1`).

### A. Admin Frontend (`admin/`)

1. **Delivery Partner Management**
   - **Service already exists:** `admin/src/services/deliveryPartnerService.js`
   - **Routes & Sidebar:** Add `/delivery-partners` route in `admin/src/App.jsx` and link in `admin/src/components/Sidebar/Sidebar.jsx`.
   - **Backend Endpoints:**
     - `GET /delivery-partners` (list + filters)
     - `POST /delivery-partners` (create rider)
     - `GET /delivery-partners/:id` (details)
     - `PATCH /delivery-partners/:id` (update details)
     - `PATCH /delivery-partners/:id/status` (verify / activate / suspend)
     - `GET /delivery-partners/overview` (fleet stats)
     - `GET /delivery-partners/:id/earnings`, `GET /delivery-partners/payouts`, `POST /delivery-partners/payouts`

2. **Edit Product & Update Variant**
   - **Target files:** `admin/src/components/ProductsStock/ProductsStock.jsx` (`onEditProduct` prop is currently never passed), `admin/src/App.jsx`, new `EditProduct` page/modal.
   - **Service functions already exist in `productService.js`:** `getProductDetails`, `updateProduct`, `updateProductStatus`, `addProductVariant`, `updateProductVariant`.
   - **Backend Endpoints:**
     - `GET /products/:id`
     - `PATCH /products/:id`
     - `PATCH /products/:id/status` (`{ status: 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' }`)
     - `POST /products/:id/variants`
     - `PATCH /products/variants/:variantId` (`{ price, compareAtPrice, taxRate, isActive, isComingSoon, packSizeLabel }`)

3. **Adjust Inventory & Inventory History**
   - **Target files:** `admin/src/components/ProductsStock/ProductsStock.jsx` (row action / modal).
   - **Service functions already exist in `productService.js`:** `adjustInventory`, `getVariantInventory`, `getInventoryHistory`.
   - **Backend Endpoints:**
     - `POST /inventory/adjust` — body: `{ variantId, type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT' | 'WASTAGE' | 'RETURN', quantity, note? }`
     - `GET /inventory/:variantId`
     - `GET /inventory/:variantId/history?page=1&limit=10`

4. **Wallet Freeze / Unfreeze & Reverse Transaction**
   - **Target files:** `admin/src/components/WalletRefunds/WalletRefunds.jsx` and `admin/src/services/walletService.js`.
   - **Backend Endpoints:**
     - `POST /admin/wallet/:id/freeze` (`:id` = User ID, body: `{ reason }`)
     - `POST /admin/wallet/:id/unfreeze` (`:id` = User ID)
     - `POST /admin/wallet/transactions/:id/reverse` (`:id` = Transaction ID, body: `{ reason }`)

5. **Order Status Update & Invoices**
   - **Target files:** `admin/src/components/Orders/Orders.jsx`, `admin/src/components/OrderDetails/OrderDetails.jsx`, `admin/src/services/orderService.js`.
   - **Backend Endpoints:**
     - `PATCH /admin/orders/:id/status` — body: `{ status }` (`PLACED`, `CONFIRMED`, `PROCESSING`, `READY_FOR_DISPATCH`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`, `FAILED`, `RETURNED`)
     - `POST /orders/:id/send-invoice` (emails branded PDF Tax Invoice)
     - `GET /orders/:id/invoice` (downloads PDF stream; use `responseType: "blob"`)

6. **Settings Management Page**
   - **Target files:** New `Settings` page + route `/settings` in `App.jsx` & `Sidebar.jsx`, new `admin/src/services/settingsService.js`.
   - **Backend Endpoints:**
     - `GET /settings` (list all system settings)
     - `PATCH /settings/:key` — body: `{ value, description? }`
     - `PUT /settings/bulk` — body: `{ settings: [{ key, value, description? }] }`
     - `POST /settings/reset-defaults`

7. **Delivery Slot Assignment & Resend Delivery OTP**
   - **Target files:** `admin/src/components/Deliveries/Deliveries.jsx`, `admin/src/components/StopDetails/StopDetails.jsx`, `admin/src/services/deliveryService.js`.
   - **Backend Endpoints:**
     - `PATCH /admin/delivery-partners/:id/slot` — body: `{ slot: 'MORNING' | 'EVENING' | 'ALL_DAY' }`
     - `POST /delivery/jobs/:id/resend-otp`

---

### B. User Frontend (`User/`)

1. **Cancel Order**
   - **Service already exists:** `cancelOrder(orderId, reason)` in `User/src/services/orderService.js`.
   - **Target file:** `User/src/components/Delevires/MyOrders.jsx` (add Cancel button + reason modal for orders before cutoff).
   - **Backend Endpoint:** `DELETE /orders/:id` — body: `{ reason }`

2. **Order Timeline / Tracking View**
   - **Service already exists:** `getOrderTimeline(orderId)` in `User/src/services/orderService.js`.
   - **Target file:** `User/src/components/Delevires/MyOrders.jsx` (or dedicated modal/drawer).
   - **Backend Endpoint:** `GET /orders/:id/timeline`

3. **Rate Delivery Partner**
   - **Service already exists:** `rateDeliveryPartner(jobId, rating, feedback)` in `User/src/services/deliveryService.js`.
   - **Target files:** `User/src/components/Delevires/Deliveries.jsx` / `MyOrders.jsx` (add star rating + optional feedback on `DELIVERED` items).
   - **Backend Endpoint:** `POST /delivery/jobs/:id/rate` — body: `{ rating: 1..5, feedback? }`

4. **Pause Subscription by Date Range (Vacation Mode)**
   - **Target files:** `User/src/components/Plans/Myplan.jsx` and `User/src/services/subscriptionService.js`.
   - **Backend Endpoint:** `POST /subscriptions/:id/pause` — body: `{ startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', reason? }` (respects 9 PM cutoff).

5. **Wallet Low-Balance Threshold Setting**
   - **Target files:** `User/src/components/Wallet/Walletdashboard.jsx` and `User/src/services/walletService.js`.
   - **Backend Endpoint:** `PATCH /wallet/threshold` — body: `{ threshold }` (`0` to `10000`).

6. **Saved Payment Methods (Delete & Set Default)**
   - **Services already exist:** `getSavedPaymentMethods`, `deleteSavedPaymentMethod`, `setDefaultPaymentMethod` in `User/src/services/payments.js`.
   - **Target files:** `User/src/components/Wallet/Payment.jsx` and/or `User/src/components/Profile/AccountSetting.jsx`.
   - **Backend Endpoints:**
     - `GET /payments/methods`
     - `DELETE /payments/methods/:methodId`
     - `PATCH /payments/methods/:methodId/default`

---

### C. Delivery-Partner Frontend (`delivery-partner/`)

1. **Accept / Reject Assigned Job**
   - **Service already exists:** `acceptJob(jobId, accepted)` in `delivery-partner/src/services/deliveryService.js`.
   - **Target file:** `delivery-partner/src/components/DeliveryDetail/DeliveryDetail.jsx` (show Accept / Reject buttons when `job.status === 'ASSIGNED'`).
   - **Backend Endpoint:** `POST /delivery/jobs/:id/accept` — body: `{ accepted: true | false }`

2. **Mark Job as "Picked Up"**
   - **Service already exists:** `pickupJob(jobId)` in `delivery-partner/src/services/deliveryService.js`.
   - **Target file:** `delivery-partner/src/components/DeliveryDetail/DeliveryDetail.jsx` (show Picked Up button when `job.status === 'ACCEPTED'`).
   - **Backend Endpoint:** `POST /delivery/jobs/:id/pickup`

3. **Availability Toggle (ON DUTY / OFF DUTY)**
   - **Service already exists:** `updateAvailability(isAvailable)` in `delivery-partner/src/services/deliveryService.js`.
   - **Target files:** `delivery-partner/src/components/Navbar/Navbar.jsx` and/or `DeliveryPartnerProfile.jsx`.
   - **Backend Endpoints:**
     - `POST /delivery/availability` (`{ isAvailable: boolean }`) or `PATCH /delivery-partners/me/duty` (`{ isAvailable: boolean }`)

4. **Edit Rider Profile Form**
   - **Service already exists:** `updateProfile(payload)` in `delivery-partner/src/services/deliveryService.js`.
   - **Target file:** `delivery-partner/src/components/DeliveryPartnerProfile/DeliveryPartnerProfile.jsx`.
   - **Backend Endpoint:** `PATCH /delivery/profile` (or `PATCH /delivery-partners/me/profile`)

5. **Earnings & Payout History View**
   - **Target files:** New `Earnings` component + route `/earnings` in `delivery-partner/src/App.jsx` & `Navbar.jsx`, plus helper in `deliveryService.js`.
   - **Backend Endpoint:** `GET /delivery/earnings?page=1&limit=20` (returns `todayEarnings`, `thisWeekEarnings`, `thisMonthEarnings`, `totalEarnings`, `payouts`, `pagination`).

---

## Part 4: Verification Checklist Before Release

Run in each of `admin/`, `User/`, and `delivery-partner/`:
```bash
npm run lint
npm run build
```

Smoke-test these critical flows against a running backend:
1. **Admin:** Login -> Refresh page -> Verify session persists and unauthenticated direct visits to `/dashboard` redirect to `/`.
2. **Admin:** Open `/staff` (loads `ADMIN` and `SUPPORT` users without 404).
3. **Admin:** Open `/products` -> Add Product -> Verify creation succeeds and redirects to `/products`; test Cancel button.
4. **Admin:** Open `/subscription-plans` -> Click `Create Plan` -> Verify variants load and plan creation succeeds.
5. **User:** Open Report a Problem -> Submit complaint -> Verify `POST /api/v1/complaints` works without `api.post is not a function`.
6. **User:** Inspect production bundle (`npm run build`) to confirm no Razorpay secret exists in `dist/`.
7. **Delivery Partner:** Login -> Open `/Today-Delivery` -> Verify summary cards and stop cards render cleanly.

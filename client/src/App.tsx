import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "./redux/store";
import { restoreSession } from "./redux/slices/authSlice";

import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminRoute } from "./components/auth/AdminRoute";
import { SuperAdminRoute } from "./components/auth/SuperAdminRoute";

import { FeedbackToast } from "./components/shared/FeedbackToast";
import { SupportRealtime } from "./features/support/SupportRealtime";

const Home = lazy(() =>
  import("./pages/Home").then((module) => ({ default: module.Home })),
);
const Collections = lazy(() =>
  import("./pages/Collections").then((module) => ({
    default: module.Collections,
  })),
);
const ProductDetail = lazy(() =>
  import("./pages/ProductDetail").then((module) => ({
    default: module.ProductDetail,
  })),
);
const Cart = lazy(() =>
  import("./pages/Cart").then((module) => ({ default: module.Cart })),
);
const Checkout = lazy(() =>
  import("./pages/Checkout").then((module) => ({ default: module.Checkout })),
);
const Categories = lazy(() =>
  import("./pages/Categories").then((module) => ({
    default: module.Categories,
  })),
);
const Login = lazy(() =>
  import("./pages/Login").then((module) => ({ default: module.Login })),
);
const ForgotPassword = lazy(() =>
  import("./pages/ForgotPassword").then((module) => ({
    default: module.ForgotPassword,
  })),
);
const ResetPassword = lazy(() =>
  import("./pages/ResetPassword").then((module) => ({
    default: module.ResetPassword,
  })),
);
const GoogleCallback = lazy(() =>
  import("./pages/GoogleCallback").then((module) => ({
    default: module.GoogleCallback,
  })),
);
const AdminChangePassword = lazy(() =>
  import("./pages/admin/AdminChangePassword").then((module) => ({
    default: module.AdminChangePassword,
  })),
);
const Register = lazy(() =>
  import("./pages/Register").then((module) => ({ default: module.Register })),
);
const Profile = lazy(() =>
  import("./pages/Profile").then((module) => ({ default: module.Profile })),
);
const Orders = lazy(() =>
  import("./pages/Orders").then((module) => ({ default: module.Orders })),
);
const Wishlist = lazy(() =>
  import("./pages/Wishlist").then((module) => ({ default: module.Wishlist })),
);
const Notifications = lazy(() =>
  import("./pages/Notifications").then((module) => ({
    default: module.Notifications,
  })),
);
const SupportCenter = lazy(() =>
  import("./pages/support/SupportCenter").then((module) => ({
    default: module.SupportCenter,
  })),
);
const MyTickets = lazy(() =>
  import("./pages/support/MyTickets").then((module) => ({
    default: module.MyTickets,
  })),
);
const NewTicket = lazy(() =>
  import("./pages/support/NewTicket").then((module) => ({
    default: module.NewTicket,
  })),
);
const TicketDetail = lazy(() =>
  import("./pages/support/TicketDetail").then((module) => ({
    default: module.TicketDetail,
  })),
);

import { AdminLayout } from "./components/layout/AdminLayout";
const AdminOverview = lazy(() =>
  import("./pages/admin/AdminOverview").then((module) => ({
    default: module.AdminOverview,
  })),
);
const AdminProducts = lazy(() =>
  import("./pages/admin/AdminProducts").then((module) => ({
    default: module.AdminProducts,
  })),
);
const AdminCategories = lazy(() =>
  import("./pages/admin/AdminCategories").then((module) => ({
    default: module.AdminCategories,
  })),
);
const AdminOrders = lazy(() =>
  import("./pages/admin/AdminOrders").then((module) => ({
    default: module.AdminOrders,
  })),
);
const AdminCustomers = lazy(() =>
  import("./pages/admin/AdminCustomers").then((module) => ({
    default: module.AdminCustomers,
  })),
);
const AdminAnalytics = lazy(() =>
  import("./pages/admin/AdminAnalytics").then((module) => ({
    default: module.AdminAnalytics,
  })),
);
const AdminSettings = lazy(() =>
  import("./pages/admin/AdminSettings").then((module) => ({
    default: module.AdminSettings,
  })),
);
const AdminContactMessages = lazy(() =>
  import("./pages/admin/AdminContactMessages").then((module) => ({
    default: module.AdminContactMessages,
  })),
);
const AdminSupportDashboard = lazy(() =>
  import("./pages/admin/AdminSupport").then((module) => ({
    default: module.AdminSupportDashboard,
  })),
);

import {
  AdminAddProduct,
  AdminPayments,
  AdminPromotions,
  AdminCoupons,
  AdminReviews,
  AdminNotifications,
  AdminSalesReports,
  AdminRevenueReports,
  AdminProductPerformance,
} from "./pages/admin/AdminPlaceholderSections";

import { SuperAdminLayout } from "./components/layout/SuperAdminLayout";
const SuperAdminOverview = lazy(() =>
  import("./pages/superadmin/SuperAdminOverview").then((module) => ({
    default: module.SuperAdminOverview,
  })),
);
const AdminManagement = lazy(() =>
  import("./pages/superadmin/AdminManagement").then((module) => ({
    default: module.AdminManagement,
  })),
);
const PermissionsManagement = lazy(() =>
  import("./pages/superadmin/PermissionsManagement").then((module) => ({
    default: module.PermissionsManagement,
  })),
);

import {
  SuperAdminUsers,
  SuperAdminProducts,
  SuperAdminCategories,
  SuperAdminOrders,
  SuperAdminPayments,
  SuperAdminReviews,
  SuperAdminReports,
  SuperAdminActivityLogs,
  SuperAdminSettings,
  SuperAdminProfile,
} from "./pages/superadmin/SuperAdminSections";

import { AboutUs } from "./pages/AboutUs";
import { ContactUs } from "./pages/ContactUs";
import {
  AddressesPage,
  AccountSettingsPage,
} from "./pages/PlaceholderPages";

function App() {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  const isAdminRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/super-admin");

  const theme = useSelector((state: RootState) => state.theme.theme);

  const { isAuthenticated, isInitialized } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    const root = window.document.documentElement;

    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  if (!isInitialized && !isAdminRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased text-foreground">
      {!isAdminRoute && <Header />}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center">
              <div
                className="h-10 w-10 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
                role="status"
                aria-label="Loading page"
              />
            </div>
          }
        >
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/product/:id" element={<ProductDetail />} />

            {/* Authentication Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/auth/google/callback" element={<GoogleCallback />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />

            <Route
              path="/account/addresses"
              element={
                <ProtectedRoute>
                  <AddressesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/account/settings"
              element={
                <ProtectedRoute>
                  <AccountSettingsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />

            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />

            {/* Customer Support */}
            <Route path="/support" element={<SupportCenter />} />
            <Route path="/help" element={<Navigate to="/support" replace />} />
            <Route path="/faq" element={<Navigate to="/support" replace />} />
            <Route
              path="/support/tickets"
              element={
                <ProtectedRoute>
                  <MyTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support/tickets/new"
              element={
                <ProtectedRoute>
                  <NewTicket />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support/tickets/:id"
              element={
                <ProtectedRoute>
                  <TicketDetail />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              {/* Dashboard */}
              <Route index element={<AdminOverview />} />
              <Route path="overview" element={<AdminOverview />} />

              {/* Catalog Management */}
              <Route path="products" element={<AdminProducts />} />
              <Route path="add-product" element={<AdminAddProduct />} />
              <Route path="categories" element={<AdminCategories />} />

              {/* Sales Management */}
              <Route path="orders" element={<AdminOrders />} />
              <Route path="payments" element={<AdminPayments />} />

              {/* User Management */}
              <Route path="customers" element={<AdminCustomers />} />

              {/* Marketing */}
              <Route path="promotions" element={<AdminPromotions />} />
              <Route path="coupons" element={<AdminCoupons />} />

              {/* Customer Engagement */}
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="support" element={<AdminSupportDashboard />} />
              <Route path="contact" element={<AdminContactMessages />} />
              <Route path="notifications" element={<AdminNotifications />} />

              {/* Analytics */}
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="analytics/sales" element={<AdminSalesReports />} />
              <Route
                path="analytics/revenue"
                element={<AdminRevenueReports />}
              />
              <Route
                path="analytics/products"
                element={<AdminProductPerformance />}
              />

              {/* Account Settings */}
              <Route path="settings" element={<AdminSettings />} />
              <Route path="change-password" element={<AdminChangePassword />} />
            </Route>

            {/* Super Admin Routes */}
            <Route
              path="/super-admin"
              element={
                <SuperAdminRoute>
                  <SuperAdminLayout />
                </SuperAdminRoute>
              }
            >
              <Route index element={<SuperAdminOverview />} />
              <Route path="overview" element={<SuperAdminOverview />} />
              <Route path="contact" element={<AdminContactMessages />} />

              {/* User Management */}
              <Route path="users" element={<SuperAdminUsers />} />
              <Route path="admins" element={<AdminManagement />} />
              <Route path="permissions" element={<PermissionsManagement />} />

              {/* Platform Management */}
              <Route path="products" element={<SuperAdminProducts />} />
              <Route path="categories" element={<SuperAdminCategories />} />
              <Route path="orders" element={<SuperAdminOrders />} />
              <Route path="payments" element={<SuperAdminPayments />} />
              <Route path="reviews" element={<SuperAdminReviews />} />
              <Route path="reports" element={<SuperAdminReports />} />

              {/* System Management */}
              <Route
                path="activity-logs"
                element={<SuperAdminActivityLogs />}
              />
              <Route path="settings" element={<SuperAdminSettings />} />
              <Route path="profile" element={<SuperAdminProfile />} />
            </Route>
          </Routes>
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />}

      <FeedbackToast />
      {isAuthenticated && <SupportRealtime />}
    </div>
  );
}

export default App;

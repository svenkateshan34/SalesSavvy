import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AdminLayout from './components/AdminLayout';
import { AdminRoute, CustomerRoute } from './components/ProtectedRoute';

import StorefrontPage from './pages/StorefrontPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CustomerLoginPage from './pages/CustomerLoginPage';
import CustomerRegisterPage from './pages/CustomerRegisterPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AccountPage from './pages/AccountPage';

import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminPaymentsPage from './pages/AdminPaymentsPage';
import AdminUsersPage from './pages/AdminUsersPage';

function StoreLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="flex-grow-1">{children}</div>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Dedicated Admin Login & Protected Admin Dashboard */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
      </Route>

      {/* Public & Customer Storefront Routes */}
      <Route
        path="/"
        element={
          <StoreLayout>
            <StorefrontPage />
          </StoreLayout>
        }
      />
      <Route
        path="/products/:id"
        element={
          <StoreLayout>
            <ProductDetailPage />
          </StoreLayout>
        }
      />
      <Route
        path="/cart"
        element={
          <StoreLayout>
            <CartPage />
          </StoreLayout>
        }
      />
      <Route
        path="/login"
        element={
          <StoreLayout>
            <CustomerLoginPage />
          </StoreLayout>
        }
      />
      <Route
        path="/register"
        element={
          <StoreLayout>
            <CustomerRegisterPage />
          </StoreLayout>
        }
      />
      <Route
        path="/checkout"
        element={
          <StoreLayout>
            <CustomerRoute>
              <CheckoutPage />
            </CustomerRoute>
          </StoreLayout>
        }
      />
      <Route
        path="/orders"
        element={
          <StoreLayout>
            <CustomerRoute>
              <OrdersPage />
            </CustomerRoute>
          </StoreLayout>
        }
      />
      <Route
        path="/account"
        element={
          <StoreLayout>
            <CustomerRoute>
              <AccountPage />
            </CustomerRoute>
          </StoreLayout>
        }
      />
    </Routes>
  );
}

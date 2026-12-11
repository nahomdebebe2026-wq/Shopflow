import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingSpinner } from './components/ui/LoadingSpinner';

import { HomePage } from './pages/customer/HomePage';
import { ProductsPage } from './pages/customer/ProductsPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { OrdersPage } from './pages/customer/OrdersPage';
import { OrderDetailPage } from './pages/customer/OrderDetailPage';
import { ProfilePage } from './pages/customer/ProfilePage';
import { DeveloperPage } from './pages/DeveloperPage';

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminInventoryPage = lazy(() =>
  import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function AppContent() {
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    const path = window.location.pathname;
    return path && path !== '/' ? path : '/';
  });

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (route: string) => {
    setCurrentRoute(route);
    window.history.pushState({}, '', route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdminRoute = currentRoute.startsWith('/admin');
  const productDetailMatch = currentRoute.match(/^\/product\/([^/?#]+)/);
  const orderDetailMatch = currentRoute.match(/^\/orders\/([^/?#]+)/);

  const renderCustomerPage = () => {
    if (productDetailMatch) {
      return <ProductDetailPage productId={productDetailMatch[1]} onNavigate={navigate} />;
    }

    if (orderDetailMatch) {
      return <OrderDetailPage orderId={orderDetailMatch[1]} onNavigate={navigate} />;
    }

    if (currentRoute.startsWith('/products')) {
      const urlParams = new URLSearchParams(window.location.search);
      const cat = urlParams.get('category') || '';
      return (
        <ProductsPage
          onNavigate={navigate}
          initialCategory={cat}
          initialSearch={searchQuery}
        />
      );
    }

    if (currentRoute === '/cart') {
      return <CartPage onNavigate={navigate} />;
    }

    if (currentRoute === '/checkout') {
      return <CheckoutPage onNavigate={navigate} />;
    }

    if (currentRoute === '/orders') {
      return <OrdersPage onNavigate={navigate} />;
    }

    if (currentRoute === '/profile') {
      return <ProfilePage onNavigate={navigate} />;
    }

    if (currentRoute === '/developer') {
      return <DeveloperPage onNavigate={navigate} />;
    }

    return <HomePage onNavigate={navigate} />;
  };

  const renderAdminPage = () => {
    if (currentRoute === '/admin/products') return <AdminProductsPage />;
    if (currentRoute === '/admin/inventory') return <AdminInventoryPage />;
    if (currentRoute === '/admin/orders') return <AdminOrdersPage />;
    if (currentRoute === '/admin/customers') return <AdminCustomersPage />;
    if (currentRoute === '/admin/analytics') return <AdminAnalyticsPage />;
    if (currentRoute === '/admin/settings') return <AdminSettingsPage />;
    return <AdminDashboardPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white antialiased">
      {isAdminRoute ? (
        <AdminLayout currentRoute={currentRoute} onNavigate={navigate}>
          <Suspense fallback={<LoadingSpinner label="Loading admin module..." />}>
            {renderAdminPage()}
          </Suspense>
        </AdminLayout>
      ) : (
        <>
          <Navbar
            currentRoute={currentRoute}
            onNavigate={navigate}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              if (!currentRoute.startsWith('/products') && q.trim().length > 0) {
                navigate('/products');
              }
            }}
          />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
            {renderCustomerPage()}
          </main>
          <Footer onNavigate={navigate} />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

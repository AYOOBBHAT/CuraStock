import { useState, useEffect, lazy, Suspense } from 'react';
import LandingPage from './components/LandingPage';

const SignupPage = lazy(() => import('./components/SignupPage'));
const SigninPage = lazy(() => import('./components/SigninPage'));
const Dashboard = lazy(() => import('./components/Dashboard'));
const Paywall = lazy(() => import('./components/Paywall'));
const SalesPage = lazy(() => import('./components/SalesPage'));
const InventoryPage = lazy(() => import('./components/InventoryPage'));
const ReportsPage = lazy(() => import('./components/ReportsPage'));
const SettingsPage = lazy(() => import('./components/SettingsPage'));

type Page = 'home' | 'signup' | 'signin' | 'dashboard' | 'paywall' | 'sales' | 'inventory' | 'reports' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const path = window.location.pathname;
    if (path === '/signup') return 'signup';
    if (path === '/signin') return 'signin';
    if (path === '/dashboard') return 'dashboard';
    if (path === '/paywall') return 'paywall';
    if (path === '/sales') return 'sales';
    if (path === '/inventory') return 'inventory';
    if (path === '/reports') return 'reports';
    if (path === '/settings') return 'settings';
    return 'home';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/signup') {
        setCurrentPage('signup');
      } else if (path === '/signin') {
        setCurrentPage('signin');
      } else if (path === '/dashboard') {
        setCurrentPage('dashboard');
      } else if (path === '/paywall') {
        setCurrentPage('paywall');
      } else if (path === '/sales') {
        setCurrentPage('sales');
      } else if (path === '/inventory') {
        setCurrentPage('inventory');
      } else if (path === '/reports') {
        setCurrentPage('reports');
      } else if (path === '/settings') {
        setCurrentPage('settings');
      } else {
        setCurrentPage('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const renderPage = () => {
    const LoadingSpinner = () => (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );

    switch (currentPage) {
      case 'signup':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <SignupPage />
          </Suspense>
        );
      case 'signin':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <SigninPage />
          </Suspense>
        );
      case 'dashboard':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <Dashboard />
          </Suspense>
        );
      case 'paywall':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <Paywall />
          </Suspense>
        );
      case 'sales':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <SalesPage />
          </Suspense>
        );
      case 'inventory':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <InventoryPage />
          </Suspense>
        );
      case 'reports':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <ReportsPage />
          </Suspense>
        );
      case 'settings':
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <SettingsPage />
          </Suspense>
        );
      default:
        return <LandingPage />;
    }
  };

  return <>{renderPage()}</>;
}

export default App;

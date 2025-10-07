import { useState, useEffect, lazy, Suspense } from 'react';
import LandingPage from './components/LandingPage';

const SignupPage = lazy(() => import('./components/SignupPage'));
const SigninPage = lazy(() => import('./components/SigninPage'));
const Dashboard = lazy(() => import('./components/Dashboard'));
const Paywall = lazy(() => import('./components/Paywall'));

type Page = 'home' | 'signup' | 'signin' | 'dashboard' | 'paywall';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const path = window.location.pathname;
    if (path === '/signup') return 'signup';
    if (path === '/signin') return 'signin';
    if (path === '/dashboard') return 'dashboard';
    if (path === '/paywall') return 'paywall';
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
      default:
        return <LandingPage />;
    }
  };

  return <>{renderPage()}</>;
}

export default App;

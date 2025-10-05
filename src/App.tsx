import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';
import SigninPage from './components/SigninPage';
import Dashboard from './components/Dashboard';
import Paywall from './components/Paywall';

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
    switch (currentPage) {
      case 'signup':
        return <SignupPage />;
      case 'signin':
        return <SigninPage />;
      case 'dashboard':
        return <Dashboard />;
      case 'paywall':
        return <Paywall />;
      default:
        return <LandingPage />;
    }
  };

  return <>{renderPage()}</>;
}

export default App;

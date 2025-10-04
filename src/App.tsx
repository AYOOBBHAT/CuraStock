import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';
import SigninPage from './components/SigninPage';

type Page = 'home' | 'signup' | 'signin';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const path = window.location.pathname;
    if (path === '/signup') return 'signup';
    if (path === '/signin') return 'signin';
    return 'home';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/signup') {
        setCurrentPage('signup');
      } else if (path === '/signin') {
        setCurrentPage('signin');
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
      default:
        return <LandingPage />;
    }
  };

  return <>{renderPage()}</>;
}

export default App;

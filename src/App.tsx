import { useState } from 'react';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';

function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'signup'>('home');

  if (typeof window !== 'undefined') {
    const path = window.location.pathname;
    if (path === '/signup' && currentPage !== 'signup') {
      setCurrentPage('signup');
    } else if (path === '/' && currentPage !== 'home') {
      setCurrentPage('home');
    }

    window.addEventListener('popstate', () => {
      const newPath = window.location.pathname;
      if (newPath === '/signup') {
        setCurrentPage('signup');
      } else {
        setCurrentPage('home');
      }
    });
  }

  const navigate = (page: 'home' | 'signup') => {
    setCurrentPage(page);
    window.history.pushState({}, '', page === 'home' ? '/' : '/signup');
  };

  if (typeof window !== 'undefined') {
    (window as any).navigate = navigate;
  }

  return (
    <>
      {currentPage === 'home' ? <LandingPage /> : <SignupPage />}
    </>
  );
}

export default App;

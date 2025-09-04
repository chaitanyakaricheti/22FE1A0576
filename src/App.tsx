import React, { useState, useEffect } from 'react';
import RegistrationForm from './components/Auth/RegistrationForm';
import LoginForm from './components/Auth/LoginForm';
import URLShortenerForm from './components/URLShortener/URLShortenerForm';
import URLList from './components/URLShortener/URLList';
import StatisticsPage from './components/Statistics/StatisticsPage';
import Header from './components/Layout/Header';
import { URLShortenResponse } from './types';
import { apiService } from './services/api';
import { logger } from './services/logger';
import './styles/index.css';

type AppPage = 'login' | 'register' | 'main' | 'statistics';

interface ShortenedURLData extends URLShortenResponse {
  originalUrl: string;
  createdAt: string;
  id: string;
}

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<AppPage>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedURLData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated on app load
    const token = localStorage.getItem('access_token');
    const clientId = localStorage.getItem('clientID');
    const clientSecret = localStorage.getItem('clientSecret');
    
    if (token && clientId && clientSecret) {
      logger.info('frontend', 'App', 'Found existing authentication token');
      setIsAuthenticated(true);
      setCurrentPage('main');
    } else {
      logger.info('frontend', 'App', 'No existing authentication found');
    }
    
    setLoading(false);
  }, []);

  // Load URLs from localStorage on mount
  useEffect(() => {
    if (isAuthenticated) {
      const storedUrls = localStorage.getItem('shortenedUrls');
      if (storedUrls) {
        try {
          setShortenedUrls(JSON.parse(storedUrls));
          logger.info('frontend', 'App', 'Loaded stored URLs from localStorage');
        } catch (error) {
          logger.error('frontend', 'App', 'Failed to parse stored URLs');
        }
      }
    }
  }, [isAuthenticated]);

  // Save URLs to localStorage whenever the list changes
  useEffect(() => {
    if (isAuthenticated && shortenedUrls.length > 0) {
      localStorage.setItem('shortenedUrls', JSON.stringify(shortenedUrls));
    }
  }, [shortenedUrls, isAuthenticated]);

  const handleRegistrationSuccess = (userData: any) => {
    logger.info('frontend', 'App', 'Registration successful, switching to login');
    setCurrentPage('login');
  };

  const handleLoginSuccess = (token: string) => {
    logger.info('frontend', 'App', 'Login successful, accessing main application');
    setIsAuthenticated(true);
    setCurrentPage('main');
  };

  const handleLogout = () => {
    logger.info('frontend', 'App', 'User logging out');
    
    // Clear authentication data
    apiService.clearToken();
    localStorage.removeItem('clientID');
    localStorage.removeItem('clientSecret');
    localStorage.removeItem('shortenedUrls');
    
    // Reset app state
    setIsAuthenticated(false);
    setCurrentPage('login');
    setShortenedUrls([]);
    
    logger.info('frontend', 'App', 'Logout completed, redirecting to login');
  };

  const handleURLCreated = (urlData: URLShortenResponse & { originalUrl: string }) => {
    const newUrl: ShortenedURLData = {
      ...urlData,
      createdAt: new Date().toISOString(),
      id: Date.now().toString() // Simple ID generation
    };
    
    setShortenedUrls(prev => [newUrl, ...prev]);
    logger.info('frontend', 'App', `New URL created: ${newUrl.shorturl}`);
  };

  const switchToLogin = () => {
    setCurrentPage('login');
  };

  const switchToRegister = () => {
    setCurrentPage('register');
  };

  const switchToMain = () => {
    setCurrentPage('main');
  };

  const switchToStatistics = () => {
    setCurrentPage('statistics');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Authentication Pages */}
      {!isAuthenticated && currentPage === 'register' && (
        <RegistrationForm 
          onSuccess={handleRegistrationSuccess}
          onSwitchToLogin={switchToLogin}
        />
      )}

      {!isAuthenticated && currentPage === 'login' && (
        <LoginForm 
          onSuccess={handleLoginSuccess}
          onSwitchToRegister={switchToRegister}
        />
      )}

      {/* Main Application Pages */}
      {isAuthenticated && currentPage === 'main' && (
        <div className="main-container">
          <Header 
            title="URL Shortener"
            onLogout={handleLogout}
            showStatsButton={true}
            onShowStats={switchToStatistics}
          />
          
          <URLShortenerForm onURLCreated={handleURLCreated} />
          
          <URLList urls={shortenedUrls} />
        </div>
      )}

      {isAuthenticated && currentPage === 'statistics' && (
        <div className="main-container">
          <StatisticsPage 
            onBackToMain={switchToMain}
            shortCodes={shortenedUrls.map(url => {
              // Extract short code from URL
              const parts = url.shorturl.split('/');
              return parts[parts.length - 1];
            })}
          />
        </div>
      )}
    </div>
  );
};

export default App;
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { logger } from './services/logger';

// Initialize logging
logger.info('frontend', 'Index', 'Starting URL Shortener React Application');

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Log when app is rendered
logger.info('frontend', 'Index', 'React application rendered successfully');
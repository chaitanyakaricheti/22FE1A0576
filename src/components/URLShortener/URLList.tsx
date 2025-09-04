import React from 'react';
import { URLShortenResponse } from '../../types';

interface URLListProps {
  urls: Array<URLShortenResponse & { originalUrl: string; createdAt?: string; id?: string }>;
}

const URLList: React.FC<URLListProps> = ({ urls }) => {
  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      // You could add a toast notification here
      alert('Short URL copied to clipboard!');
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Short URL copied to clipboard!');
    }
  };

  const isExpired = (expiryDate: string): boolean => {
    return new Date(expiryDate) < new Date();
  };

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return 'Invalid date';
    }
  };

  const getTimeRemaining = (expiryDate: string): string => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  };

  if (urls.length === 0) {
    return (
      <div className="url-list">
        <h3>Your Shortened URLs</h3>
        <div className="empty-state">
          <h3>No URLs created yet</h3>
          <p>Create your first shortened URL using the form above.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="url-list">
      <h3>Your Shortened URLs ({urls.length})</h3>
      
      <div className="url-items">
        {urls.map((url, index) => (
          <div key={url.id || index} className="url-item">
            <div className="url-item-header">
              <a 
                href={url.shorturl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="short-url"
                onClick={(e) => {
                  if (isExpired(url.expiry)) {
                    e.preventDefault();
                    alert('This URL has expired and is no longer accessible.');
                  }
                }}
              >
                {url.shorturl}
              </a>
              
              <div className="url-actions">
                <button
                  onClick={() => copyToClipboard(url.shorturl)}
                  className="copy-button"
                  title="Copy to clipboard"
                >
                  📋 Copy
                </button>
                
                <span className={`url-status ${isExpired(url.expiry) ? 'expired' : 'active'}`}>
                  {isExpired(url.expiry) ? 'Expired' : 'Active'}
                </span>
              </div>
            </div>
            
            <div className="url-details">
              <div className="detail-row">
                <strong>Original URL:</strong>
                <div className="original-url" title={url.originalUrl}>
                  {url.originalUrl.length > 60 
                    ? `${url.originalUrl.substring(0, 60)}...` 
                    : url.originalUrl
                  }
                </div>
              </div>
              
              <div className="detail-row">
                <strong>Expires:</strong>
                <span className={isExpired(url.expiry) ? 'expired-text' : 'active-text'}>
                  {formatDate(url.expiry)} ({getTimeRemaining(url.expiry)})
                </span>
              </div>

              {url.createdAt && (
                <div className="detail-row">
                  <strong>Created:</strong>
                  <span>{formatDate(url.createdAt)}</span>
                </div>
              )}
            </div>
            
            {isExpired(url.expiry) && (
              <div className="expired-notice">
                ⚠️ This URL has expired and will not redirect to the original link.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default URLList;
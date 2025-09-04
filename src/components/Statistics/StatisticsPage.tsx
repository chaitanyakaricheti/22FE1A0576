import React, { useState, useEffect } from 'react';
import { URLStatistics } from '../../types';
import { apiService } from '../../services/api';
import { logger } from '../../services/logger';

interface StatisticsPageProps {
  onBackToMain: () => void;
  shortCodes?: string[]; // Array of short codes to fetch statistics for
}

const StatisticsPage: React.FC<StatisticsPageProps> = ({ onBackToMain, shortCodes = [] }) => {
  const [statistics, setStatistics] = useState<URLStatistics[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStatistics();
  }, [shortCodes]);

  const fetchStatistics = async () => {
    setLoading(true);
    setError('');

    if (shortCodes.length === 0) {
      // If no specific short codes provided, show mock data for demo
      logger.info('frontend', 'StatisticsPage', 'Loading mock statistics data');
      setStatistics(getMockStatistics());
      setLoading(false);
      return;
    }

    logger.info('frontend', 'StatisticsPage', `Fetching statistics for ${shortCodes.length} URLs`);

    try {
      const statisticsPromises = shortCodes.map(shortCode => 
        apiService.getURLStatistics(shortCode)
      );

      const results = await Promise.all(statisticsPromises);
      const successfulResults = results
        .filter(result => result.success && result.data)
        .map(result => result.data!);

      setStatistics(successfulResults);
      
      if (successfulResults.length === 0) {
        setError('No statistics available for the provided URLs');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.error('frontend', 'StatisticsPage', `Failed to fetch statistics: ${errorMessage}`);
      setError('Failed to load statistics');
    }

    setLoading(false);
  };

  const getMockStatistics = (): URLStatistics[] => {
    return [
      {
        shortCode: 'abc123',
        originalUrl: 'https://example.com/very-long-url-that-was-shortened',
        shortUrl: 'http://hostname:port/abc123',
        totalClicks: 25,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        clickData: [
          {
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
            source: 'Direct',
            location: 'India'
          },
          {
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            source: 'Social Media',
            location: 'India'
          },
          {
            timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
            source: 'Email',
            location: 'India'
          }
        ]
      },
      {
        shortCode: 'def456',
        originalUrl: 'https://github.com/your-username/project-repository',
        shortUrl: 'http://hostname:port/def456',
        totalClicks: 12,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        clickData: [
          {
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            source: 'Direct',
            location: 'India'
          },
          {
            timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
            source: 'Referral',
            location: 'India'
          }
        ]
      },
      {
        shortCode: 'ghi789',
        originalUrl: 'https://docs.google.com/presentation/d/1234567890/edit',
        shortUrl: 'http://hostname:port/ghi789',
        totalClicks: 8,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        clickData: [
          {
            timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
            source: 'Direct',
            location: 'India'
          }
        ]
      }
    ];
  };

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return 'Invalid date';
    }
  };

  const getSourceCounts = (clickData: { source: string }[]) => {
    const counts: { [key: string]: number } = {};
    clickData.forEach(click => {
      counts[click.source] = (counts[click.source] || 0) + 1;
    });
    return counts;
  };

  const getTotalClicks = () => {
    return statistics.reduce((total, stat) => total + stat.totalClicks, 0);
  };

  if (loading) {
    return (
      <div className="stats-container">
        <div className="header">
          <h1>URL Statistics</h1>
          <button onClick={onBackToMain} className="back-button">
            ← Back to URL Shortener
          </button>
        </div>
        
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-container">
      <div className="header">
        <h1>URL Statistics</h1>
        <button onClick={onBackToMain} className="back-button">
          ← Back to URL Shortener
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {statistics.length > 0 && (
        <div className="stats-summary">
          <div className="summary-cards">
            <div className="summary-card">
              <h4>Total URLs</h4>
              <div className="summary-value">{statistics.length}</div>
            </div>
            <div className="summary-card">
              <h4>Total Clicks</h4>
              <div className="summary-value">{getTotalClicks()}</div>
            </div>
            <div className="summary-card">
              <h4>Average Clicks</h4>
              <div className="summary-value">
                {statistics.length > 0 ? Math.round(getTotalClicks() / statistics.length) : 0}
              </div>
            </div>
          </div>
        </div>
      )}

      {statistics.length > 0 ? (
        <div className="stats-grid">
          {statistics.map((stat, index) => (
            <div key={stat.shortCode} className="stat-card">
              <h4>
                Short URL #{index + 1}
                <span className="click-count">{stat.totalClicks} clicks</span>
              </h4>
              
              <div className="stat-item">
                <strong>Short URL:</strong>
                <div>
                  <a 
                    href={stat.shortUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="short-url"
                  >
                    {stat.shortUrl}
                  </a>
                </div>
              </div>

              <div className="stat-item">
                <strong>Original URL:</strong>
                <div className="original-url-stats" title={stat.originalUrl}>
                  {stat.originalUrl.length > 50 
                    ? `${stat.originalUrl.substring(0, 50)}...`
                    : stat.originalUrl
                  }
                </div>
              </div>

              <div className="stat-item">
                <strong>Created:</strong>
                <span>{formatDate(stat.createdAt)}</span>
              </div>

              <div className="stat-item">
                <strong>Expires:</strong>
                <span>{formatDate(stat.expiryDate)}</span>
              </div>

              <div className="stat-item">
                <strong>Click Sources:</strong>
                <div className="click-sources">
                  {Object.entries(getSourceCounts(stat.clickData)).map(([source, count]) => (
                    <span key={source} className="source-badge">
                      {source}: {count}
                    </span>
                  ))}
                </div>
              </div>

              {stat.clickData.length > 0 && (
                <div className="stat-item">
                  <strong>Recent Clicks:</strong>
                  <div className="recent-clicks">
                    {stat.clickData.slice(0, 3).map((click, clickIndex) => (
                      <div key={clickIndex} className="click-entry">
                        <span className="click-time">{formatDate(click.timestamp)}</span>
                        <span className="click-source">{click.source}</span>
                        <span className="click-location">{click.location}</span>
                      </div>
                    ))}
                    {stat.clickData.length > 3 && (
                      <div className="more-clicks">
                        ... and {stat.clickData.length - 3} more clicks
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        !loading && !error && (
          <div className="empty-state">
            <h3>No Statistics Available</h3>
            <p>Create some shortened URLs first to see detailed statistics and analytics.</p>
          </div>
        )
      )}
    </div>
  );
};

export default StatisticsPage;
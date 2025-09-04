import { 
  RegistrationData, 
  LoginCredentials, 
  URLShortenRequest, 
  AuthResponse, 
  RegistrationResponse,
  URLShortenResponse,
  URLStatistics,
  ApiResponse 
} from '../types';
import { logger } from './logger';

/**
 * API Service for URL Shortener Microservice
 * Handles all HTTP communications with the backend service
 */
class APIService {
  private baseURL: string;
  private token: string | null;

  constructor() {
    // Using the API endpoint from the specification
    this.baseURL = 'http://20.244.56.144/evaluation-service';
    this.token = localStorage.getItem('access_token');
    
    logger.info('frontend', 'APIService', 'API Service initialized');
  }

  /**
   * Registration API (POST)
   * http://20.244.56.144/evaluation-service/register
   */
  async register(userData: RegistrationData): Promise<ApiResponse<RegistrationResponse>> {
    try {
      logger.info('frontend', 'APIService', 'Attempting user registration');

      const response = await fetch(`${this.baseURL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          name: userData.name,
          mobileNo: userData.mobileNo,
          githubUsername: userData.githubUsername,
          rollNo: userData.rollNo,
          accessCode: userData.accessCode
        })
      });

      const data = await response.json();

      if (response.ok) {
        logger.info('frontend', 'APIService', 'User registration successful');
        
        // Save client credentials as mentioned in requirements
        // "You can register only once. Do not forget to save your clientID and clientSecret; you cannot retrieve them again."
        if (data.clientID && data.clientSecret) {
          localStorage.setItem('clientID', data.clientID);
          localStorage.setItem('clientSecret', data.clientSecret);
          logger.info('frontend', 'APIService', 'Client credentials saved to localStorage');
        }

        return { success: true, data };
      } else {
        logger.error('frontend', 'APIService', `Registration failed: ${data.message || response.statusText}`);
        return { success: false, error: data.message || 'Registration failed' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.fatal('frontend', 'APIService', `Registration error: ${errorMessage}`);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Authentication API (POST)
   * http://20.244.56.144/evaluation-service/auth
   */
  async authenticate(credentials: LoginCredentials): Promise<ApiResponse<string>> {
    try {
      logger.info('frontend', 'APIService', 'Attempting user authentication');

      const response = await fetch(`${this.baseURL}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials)
      });

      const data: AuthResponse = await response.json();

      if (response.ok && response.status === 200) {
        this.token = data.access_token;
        localStorage.setItem('access_token', data.access_token);
        
        logger.info('frontend', 'APIService', 'Authentication successful');
        return { success: true, data: data.access_token };
      } else {
        logger.error('frontend', 'APIService', 'Authentication failed');
        return { success: false, error: 'Authentication failed - invalid credentials' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.fatal('frontend', 'APIService', `Authentication error: ${errorMessage}`);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Create Short URL API (POST)
   * http://hostname:port/shorturl
   */
  async createShortURL(urlData: URLShortenRequest): Promise<ApiResponse<URLShortenResponse>> {
    try {
      logger.info('frontend', 'APIService', 'Creating shortened URL');

      if (!this.token) {
        logger.error('frontend', 'APIService', 'No authentication token available');
        return { success: false, error: 'Authentication required' };
      }

      // Validate URL format as required
      try {
        new URL(urlData.url);
      } catch {
        logger.error('frontend', 'APIService', 'Invalid URL format provided');
        return { success: false, error: 'Invalid URL format' };
      }

      const requestBody: any = {
        url: urlData.url,
        validity: urlData.validity
      };

      // Add shortCode only if provided (optional field)
      if (urlData.shortCode) {
        requestBody.shortCode = urlData.shortCode;
      }

      const response = await fetch(`${this.baseURL}/shorturl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (response.ok && response.status === 201) {
        logger.info('frontend', 'APIService', 'URL shortened successfully');
        return { success: true, data };
      } else {
        logger.error('frontend', 'APIService', `URL shortening failed: ${data.message || response.statusText}`);
        return { success: false, error: data.message || 'Failed to create short URL' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.fatal('frontend', 'APIService', `URL shortening error: ${errorMessage}`);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Retrieve Short URL Statistics (GET)
   * http://hostname:port/shorturl/:shortCode
   */
  async getURLStatistics(shortCode: string): Promise<ApiResponse<URLStatistics>> {
    try {
      logger.info('frontend', 'APIService', `Retrieving statistics for shortCode: ${shortCode}`);

      if (!this.token) {
        logger.error('frontend', 'APIService', 'No authentication token available');
        return { success: false, error: 'Authentication required' };
      }

      const response = await fetch(`${this.baseURL}/shorturl/${shortCode}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        logger.info('frontend', 'APIService', 'Statistics retrieved successfully');
        return { success: true, data };
      } else {
        logger.error('frontend', 'APIService', `Failed to retrieve statistics: ${response.statusText}`);
        return { success: false, error: 'Failed to retrieve statistics' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.fatal('frontend', 'APIService', `Statistics retrieval error: ${errorMessage}`);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Update authentication token
   */
  setToken(token: string): void {
    this.token = token;
    localStorage.setItem('access_token', token);
    logger.info('frontend', 'APIService', 'Authentication token updated');
  }

  /**
   * Clear authentication token
   */
  clearToken(): void {
    this.token = null;
    localStorage.removeItem('access_token');
    logger.info('frontend', 'APIService', 'Authentication token cleared');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.token;
  }

  /**
   * Get stored client credentials
   */
  getStoredCredentials(): { clientID: string | null; clientSecret: string | null } {
    return {
      clientID: localStorage.getItem('clientID'),
      clientSecret: localStorage.getItem('clientSecret')
    };
  }
}

// Export singleton instance
export const apiService = new APIService();
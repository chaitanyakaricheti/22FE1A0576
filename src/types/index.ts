// User and Authentication Types
export interface User {
  email: string;
  name: string;
  rollNo: string;
  mobileNo?: string;
  githubUsername?: string;
}

export interface RegistrationData extends User {
  mobileNo: string;
  githubUsername: string;
  accessCode: string;
}

export interface LoginCredentials extends User {
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

export interface AuthResponse {
  token_type: string;
  access_token: string;
  expires_in: string;
}

export interface RegistrationResponse {
  email: string;
  name: string;
  rollNo: string;
  clientID: string;
  clientSecret: string;
}

// URL Shortener Types
export interface URLShortenRequest {
  url: string;
  validity: number;
  shortCode?: string;
}

export interface URLShortenResponse {
  shorturl: string;
  expiry: string;
}

export interface ShortenedURL {
  id: string;
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  createdAt: string;
  expiryDate: string;
  clicks: number;
  isActive: boolean;
}

// Statistics Types
export interface URLStatistics {
  shortCode: string;
  originalUrl: string;
  shortUrl: string;
  totalClicks: number;
  createdAt: string;
  expiryDate: string;
  clickData: ClickData[];
}

export interface ClickData {
  timestamp: string;
  source: string;
  location: string;
}

// Logger Types
export interface LogEntry {
  timestamp: string;
  stack: string;
  level: 'info' | 'error' | 'fatal' | 'debug' | 'warn';
  package: string;
  message: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Component Props Types
export interface AuthFormProps {
  onSuccess: (data: any) => void;
  onSwitchForm: () => void;
  loading?: boolean;
  error?: string;
}

export interface URLShortenerProps {
  onLogout: () => void;
}

export interface StatisticsProps {
  onBackToMain: () => void;
}
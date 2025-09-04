import React, { useState, useEffect } from 'react';
import { LoginCredentials } from '../../types';
import { apiService } from '../../services/api';
import { logger } from '../../services/logger';

interface LoginFormProps {
  onSuccess: (token: string) => void;
  onSwitchToRegister: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, onSwitchToRegister }) => {
  const [formData, setFormData] = useState<LoginCredentials>({
    email: '',
    name: '',
    rollNo: '',
    accessCode: '',
    clientID: '',
    clientSecret: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    // Load stored client credentials
    const storedCredentials = apiService.getStoredCredentials();
    
    if (storedCredentials.clientID && storedCredentials.clientSecret) {
      setFormData(prev => ({
        ...prev,
        clientID: storedCredentials.clientID || '',
        clientSecret: storedCredentials.clientSecret || ''
      }));
      logger.info('frontend', 'LoginForm', 'Loaded stored client credentials');
    }
  }, []);

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    // Email validation
    if (!formData.email || !formData.email.includes('@')) {
      errors.email = 'Please enter a valid email address';
    }

    // Name validation
    if (!formData.name || formData.name.trim().length < 2) {
      errors.name = 'Please enter your name';
    }

    // Roll number validation
    if (!formData.rollNo || formData.rollNo.trim().length === 0) {
      errors.rollNo = 'Please enter your roll number';
    }

    // Access code validation
    if (!formData.accessCode || formData.accessCode.trim().length === 0) {
      errors.accessCode = 'Please enter the access code';
    }

    // Client ID validation
    if (!formData.clientID || formData.clientID.trim().length === 0) {
      errors.clientID = 'Please enter your Client ID';
    }

    // Client Secret validation
    if (!formData.clientSecret || formData.clientSecret.trim().length === 0) {
      errors.clientSecret = 'Please enter your Client Secret';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      logger.warn('frontend', 'LoginForm', 'Form validation failed');
      return;
    }

    setLoading(true);
    setError('');
    setValidationErrors({});

    logger.info('frontend', 'LoginForm', 'Attempting user login');

    const result = await apiService.authenticate(formData);
    
    if (result.success && result.data) {
      logger.info('frontend', 'LoginForm', 'Login successful');
      onSuccess(result.data);
    } else {
      logger.error('frontend', 'LoginForm', `Login failed: ${result.error}`);
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear specific field error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login to URL Shortener</h2>
        <p className="auth-subtitle">Access your account to manage shortened URLs</p>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={validationErrors.email ? 'error' : ''}
              placeholder="your-email@domain.com"
              required
            />
            {validationErrors.email && (
              <span className="field-error">{validationErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={validationErrors.name ? 'error' : ''}
              placeholder="Your full name"
              required
            />
            {validationErrors.name && (
              <span className="field-error">{validationErrors.name}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="rollNo">Roll Number *</label>
            <input
              type="text"
              id="rollNo"
              name="rollNo"
              value={formData.rollNo}
              onChange={handleChange}
              className={validationErrors.rollNo ? 'error' : ''}
              placeholder="Your roll number"
              required
            />
            {validationErrors.rollNo && (
              <span className="field-error">{validationErrors.rollNo}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="accessCode">Access Code *</label>
            <input
              type="text"
              id="accessCode"
              name="accessCode"
              value={formData.accessCode}
              onChange={handleChange}
              className={validationErrors.accessCode ? 'error' : ''}
              placeholder="Code from email"
              required
            />
            {validationErrors.accessCode && (
              <span className="field-error">{validationErrors.accessCode}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="clientID">Client ID *</label>
            <input
              type="text"
              id="clientID"
              name="clientID"
              value={formData.clientID}
              onChange={handleChange}
              className={validationErrors.clientID ? 'error' : ''}
              placeholder="Your Client ID from registration"
              required
            />
            {validationErrors.clientID && (
              <span className="field-error">{validationErrors.clientID}</span>
            )}
            <small className="form-helper">
              {formData.clientID ? 'Loaded from storage' : 'Enter Client ID received after registration'}
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="clientSecret">Client Secret *</label>
            <input
              type="password"
              id="clientSecret"
              name="clientSecret"
              value={formData.clientSecret}
              onChange={handleChange}
              className={validationErrors.clientSecret ? 'error' : ''}
              placeholder="Your Client Secret from registration"
              required
            />
            {validationErrors.clientSecret && (
              <span className="field-error">{validationErrors.clientSecret}</span>
            )}
            <small className="form-helper">
              {formData.clientSecret ? 'Loaded from storage' : 'Enter Client Secret received after registration'}
            </small>
          </div>

          <button
            type="submit"
            className="auth-button primary"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-switch">
          <p>Don't have an account?</p>
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="auth-button secondary"
          >
            Register Here
          </button>
        </div>

        <div className="auth-note">
          <p><strong>Note:</strong> If you don't have your Client ID and Secret, you'll need to register first.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
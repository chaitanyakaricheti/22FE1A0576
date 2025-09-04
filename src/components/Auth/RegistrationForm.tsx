import React, { useState } from 'react';
import { RegistrationData } from '../../types';
import { apiService } from '../../services/api';
import { logger } from '../../services/logger';

interface RegistrationFormProps {
  onSuccess: (data: any) => void;
  onSwitchToLogin: () => void;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess, onSwitchToLogin }) => {
  const [formData, setFormData] = useState<RegistrationData>({
    email: '',
    name: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    // Email validation - must be university/college email
    if (!formData.email || !formData.email.includes('@')) {
      errors.email = 'Please enter a valid university/college email address';
    }

    // Name validation
    if (!formData.name || formData.name.trim().length < 2) {
      errors.name = 'Please enter your full name';
    }

    // Mobile number validation
    if (!formData.mobileNo || !/^\d{10}$/.test(formData.mobileNo)) {
      errors.mobileNo = 'Please enter a valid 10-digit mobile number';
    }

    // GitHub username validation (not full URL, just username)
    if (!formData.githubUsername || formData.githubUsername.includes('/') || formData.githubUsername.includes('github.com')) {
      errors.githubUsername = 'Please enter only your GitHub username (not the full URL)';
    }

    // Roll number validation
    if (!formData.rollNo || formData.rollNo.trim().length === 0) {
      errors.rollNo = 'Please enter your roll number';
    }

    // Access code validation
    if (!formData.accessCode || formData.accessCode.trim().length === 0) {
      errors.accessCode = 'Please enter the access code from your email';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      logger.warn('frontend', 'RegistrationForm', 'Form validation failed');
      return;
    }

    setLoading(true);
    setError('');
    setValidationErrors({});

    logger.info('frontend', 'RegistrationForm', 'Submitting registration form');

    const result = await apiService.register(formData);
    
    if (result.success) {
      logger.info('frontend', 'RegistrationForm', 'Registration successful');
      onSuccess(result.data);
    } else {
      logger.error('frontend', 'RegistrationForm', `Registration failed: ${result.error}`);
      setError(result.error || 'Registration failed');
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
        <h2>Register for URL Shortener</h2>
        <p className="auth-subtitle">Create your account to start shortening URLs</p>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">University/College Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={validationErrors.email ? 'error' : ''}
              placeholder="student@university.edu"
              required
            />
            {validationErrors.email && (
              <span className="field-error">{validationErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={validationErrors.name ? 'error' : ''}
              placeholder="John Doe"
              required
            />
            {validationErrors.name && (
              <span className="field-error">{validationErrors.name}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="mobileNo">Mobile Number *</label>
            <input
              type="tel"
              id="mobileNo"
              name="mobileNo"
              value={formData.mobileNo}
              onChange={handleChange}
              className={validationErrors.mobileNo ? 'error' : ''}
              placeholder="9999999999"
              maxLength={10}
              required
            />
            {validationErrors.mobileNo && (
              <span className="field-error">{validationErrors.mobileNo}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="githubUsername">GitHub Username *</label>
            <input
              type="text"
              id="githubUsername"
              name="githubUsername"
              value={formData.githubUsername}
              onChange={handleChange}
              className={validationErrors.githubUsername ? 'error' : ''}
              placeholder="username (not full URL)"
              required
            />
            {validationErrors.githubUsername && (
              <span className="field-error">{validationErrors.githubUsername}</span>
            )}
            <small className="form-helper">
              Enter only your username, not the full GitHub URL
            </small>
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
            <small className="form-helper">
              Use the access code shared via email
            </small>
          </div>

          <button
            type="submit"
            className="auth-button primary"
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="auth-switch">
          <p>Already have an account?</p>
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="auth-button secondary"
          >
            Login Here
          </button>
        </div>

        <div className="auth-note">
          <p><strong>Important:</strong> You can register only once. Make sure to save your Client ID and Client Secret after registration.</p>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
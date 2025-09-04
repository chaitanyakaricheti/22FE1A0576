import React, { useState } from 'react';
import { URLShortenRequest, URLShortenResponse } from '../../types';
import { apiService } from '../../services/api';
import { logger } from '../../services/logger';

interface URLShortenerFormProps {
  onURLCreated: (data: URLShortenResponse & { originalUrl: string }) => void;
}

const URLShortenerForm: React.FC<URLShortenerFormProps> = ({ onURLCreated }) => {
  const [formData, setFormData] = useState<URLShortenRequest>({
    url: '',
    validity: 30,
    shortCode: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    // URL validation
    if (!formData.url) {
      errors.url = 'URL is required';
    } else {
      try {
        const urlObj = new URL(formData.url);
        if (!urlObj.protocol.startsWith('http')) {
          errors.url = 'URL must start with http:// or https://';
        }
      } catch {
        errors.url = 'Please enter a valid URL (e.g., https://example.com)';
      }
    }

    // Validity validation
    if (!formData.validity || formData.validity < 1 || formData.validity > 1440) {
      errors.validity = 'Validity must be between 1 and 1440 minutes';
    }

    // Short code validation (optional but must be valid if provided)
    if (formData.shortCode && formData.shortCode.trim() !== '') {
      if (!/^[a-zA-Z0-9-_]+$/.test(formData.shortCode)) {
        errors.shortCode = 'Short code can only contain letters, numbers, hyphens, and underscores';
      } else if (formData.shortCode.length < 3 || formData.shortCode.length > 20) {
        errors.shortCode = 'Short code must be between 3 and 20 characters';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      logger.warn('frontend', 'URLShortenerForm', 'Form validation failed');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setValidationErrors({});

    logger.info('frontend', 'URLShortenerForm', `Creating short URL for: ${formData.url}`);

    // Prepare request data - only include shortCode if it's not empty
    const requestData: URLShortenRequest = {
      url: formData.url,
      validity: formData.validity,
      ...(formData.shortCode && formData.shortCode.trim() && { shortCode: formData.shortCode.trim() })
    };

    const result = await apiService.createShortURL(requestData);
    
    if (result.success && result.data) {
      logger.info('frontend', 'URLShortenerForm', 'URL shortened successfully');
      setSuccess('URL shortened successfully!');
      
      // Pass the result to parent component with original URL
      onURLCreated({
        ...result.data,
        originalUrl: formData.url
      });

      // Reset form
      setFormData({
        url: '',
        validity: 30,
        shortCode: ''
      });

      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } else {
      logger.error('frontend', 'URLShortenerForm', `URL shortening failed: ${result.error}`);
      setError(result.error || 'Failed to create short URL');
    }
    
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    // Special handling for validity field
    if (name === 'validity') {
      processedValue = Math.max(1, Math.min(1440, parseInt(value) || 1)).toString();
    }

    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Clear specific field error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear general error when user makes changes
    if (error) {
      setError('');
    }
  };

  return (
    <div className="url-shortener-form">
      <h3>Shorten Your URL</h3>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="url-form-group">
          <label htmlFor="url">Original URL *</label>
          <input
            type="url"
            id="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            className={`url-input ${validationErrors.url ? 'error' : ''}`}
            placeholder="https://example.com/very-long-url-that-needs-shortening"
            required
          />
          {validationErrors.url && (
            <span className="field-error">{validationErrors.url}</span>
          )}
          <small className="form-helper">
            Enter a valid URL starting with http:// or https://
          </small>
        </div>

        <div className="url-row">
          <div className="url-form-group">
            <label htmlFor="shortCode">Custom Short Code (Optional)</label>
            <input
              type="text"
              id="shortCode"
              name="shortCode"
              value={formData.shortCode}
              onChange={handleChange}
              className={`url-input ${validationErrors.shortCode ? 'error' : ''}`}
              placeholder="my-custom-link"
              pattern="[a-zA-Z0-9-_]+"
              title="Only letters, numbers, hyphens, and underscores allowed"
            />
            {validationErrors.shortCode && (
              <span className="field-error">{validationErrors.shortCode}</span>
            )}
            <small className="form-helper">
              Leave blank for auto-generated code. 3-20 characters, letters/numbers/hyphens/underscores only.
            </small>
          </div>

          <div className="url-form-group">
            <label htmlFor="validity">Validity Period (Minutes) *</label>
            <input
              type="number"
              id="validity"
              name="validity"
              value={formData.validity}
              onChange={handleChange}
              className={`url-input ${validationErrors.validity ? 'error' : ''}`}
              min="1"
              max="1440"
              required
            />
            {validationErrors.validity && (
              <span className="field-error">{validationErrors.validity}</span>
            )}
            <small className="form-helper">
              Duration for which the short link remains valid (1-1440 minutes, default: 30)
            </small>
          </div>
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={loading}
        >
          {loading ? 'Creating Short URL...' : 'Shorten URL'}
        </button>
      </form>

      <div className="form-info">
        <h4>How it works:</h4>
        <ul>
          <li>Enter a long URL you want to shorten</li>
          <li>Optionally provide a custom short code</li>
          <li>Set validity period (how long the link stays active)</li>
          <li>Click "Shorten URL" to generate your shortened link</li>
          <li>Share the shortened URL - it will redirect to your original URL</li>
        </ul>
      </div>
    </div>
  );
};

export default URLShortenerForm;
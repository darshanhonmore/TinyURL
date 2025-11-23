import React, { useState } from 'react';
import './LinkForm.css';

function LinkForm({ onLinkCreated, showToast }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create short link' }));
        throw new Error(errorData.error || 'Failed to create short link');
      }

      const data = await response.json();

      setSuccess(data);
      setUrl('');
      onLinkCreated(data);
      // Auto-clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      const errorMessage = err.message || 'An error occurred. Please try again.';
      setError(errorMessage);
      if (showToast) {
        showToast(errorMessage, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      if (showToast) {
        showToast('Copied to clipboard!', 'success');
      }
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      if (showToast) {
        showToast('Failed to copy to clipboard', 'error');
      }
    });
  };

  return (
    <div className="link-form-container">
      <h3>✨ Create Your Short Link</h3>
      <form onSubmit={handleSubmit} className="link-form">
        <div className="form-group">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter a long URL to shorten..."
            className="url-input"
            disabled={loading}
          />
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
        </div>
        {error && <div className="error-message">{error}</div>}
        {success && (
          <div className="success-message">
            <p>Short URL created!</p>
            <div className="short-url-display">
              <a 
                href={success.short_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="short-url-link"
              >
                {success.short_url}
              </a>
              <button
                onClick={() => copyToClipboard(success.short_url)}
                className={`copy-btn ${copied ? 'copied' : ''}`}
              >
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default LinkForm;


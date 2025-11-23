import React, { useState } from 'react';
import './LinkList.css';
import LoadingSkeleton from './LoadingSkeleton';

function LinkList({ links, loading, error, onLinkDeleted, onLinkUpdated, onRefresh, showToast }) {
  const [deleting, setDeleting] = useState(null);
  const [copiedCodes, setCopiedCodes] = useState(new Set());
  const [editing, setEditing] = useState(null);
  const [editUrl, setEditUrl] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleDelete = async (shortCode) => {
    if (!window.confirm('Are you sure you want to delete this link?')) {
      return;
    }

    try {
      console.log('[Frontend] Deleting link:', shortCode);
      setDeleting(shortCode);
      
      const response = await fetch(`/api/links/${shortCode}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('[Frontend] Delete response status:', response.status);
      console.log('[Frontend] Delete response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to delete link' }));
        console.error('[Frontend] Delete error:', errorData);
        throw new Error(errorData.error || 'Failed to delete link');
      }

      const result = await response.json();
      console.log('[Frontend] Delete success:', result);
      
      onLinkDeleted(shortCode);
    } catch (err) {
      console.error('[Frontend] Delete exception:', err);
      if (showToast) {
        showToast('Error deleting link: ' + err.message, 'error');
      }
    } finally {
      setDeleting(null);
    }
  };

  const handleEdit = (link) => {
    setEditing(link.short_code);
    setEditUrl(link.original_url);
  };

  const handleCancelEdit = () => {
    setEditing(null);
    setEditUrl('');
  };

  const handleUpdate = async (shortCode) => {
    if (!editUrl.trim()) {
      if (showToast) {
        showToast('Please enter a URL', 'error');
      }
      return;
    }

    try {
      console.log('[Frontend] Updating link:', shortCode, 'with URL:', editUrl.trim());
      setUpdating(true);
      
      const response = await fetch(`/api/links/${shortCode}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: editUrl.trim() }),
      });

      console.log('[Frontend] Update response status:', response.status);
      console.log('[Frontend] Update response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to update link' }));
        console.error('[Frontend] Update error:', errorData);
        throw new Error(errorData.error || 'Failed to update link');
      }

      const data = await response.json();
      console.log('[Frontend] Update success:', data);

      if (onLinkUpdated) {
        onLinkUpdated(data);
      }
      // Toast is shown by parent component (App.js)
      setEditing(null);
      setEditUrl('');
    } catch (err) {
      console.error('[Frontend] Update exception:', err);
      if (showToast) {
        showToast('Error updating link: ' + err.message, 'error');
      }
    } finally {
      setUpdating(false);
    }
  };

  const copyToClipboard = (text, shortCode) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCodes(new Set([...copiedCodes, shortCode]));
      if (showToast) {
        showToast('Copied to clipboard!', 'success');
      }
      setTimeout(() => {
        setCopiedCodes(new Set([...copiedCodes].filter(code => code !== shortCode)));
      }, 2000);
    }).catch(() => {
      if (showToast) {
        showToast('Failed to copy to clipboard', 'error');
      }
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading && links.length === 0) {
    return (
      <div className="link-list-container">
        <div className="link-list-header">
          <h2>Your Links</h2>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="link-list-container">
        <div className="error-message">
          Error: {error}
          <button onClick={onRefresh} className="retry-btn">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="link-list-container">
      <div className="link-list-header">
        <h2>Your Links ({links.length})</h2>
        <button onClick={onRefresh} className="refresh-btn">Refresh</button>
      </div>
      
      {links.length === 0 ? (
        <div className="empty-state">
          <p>No links yet. Create your first short link above!</p>
        </div>
      ) : (
        <div className="links-grid">
          {links.map((link) => (
            <div key={link.id} className="link-card">
              <div className="link-card-header">
                <span className="link-code">{link.short_code}</span>
                <div className="link-actions">
                  {editing !== link.short_code && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('[Frontend] Edit button clicked for:', link.short_code);
                      handleEdit(link);
                    }}
                    className="edit-btn"
                    title="Edit URL"
                  >
                    ✏️ Edit
                  </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('[Frontend] Delete button clicked for:', link.short_code);
                      handleDelete(link.short_code);
                    }}
                    className="delete-btn"
                    disabled={deleting === link.short_code}
                  >
                    {deleting === link.short_code ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
              
              <div className="link-card-body">
                <div className="link-url-section">
                  <label>Short URL:</label>
                  <div className="url-display">
                    <a
                      href={link.short_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="short-url"
                      onClick={(e) => {
                        console.log('[Frontend] Short URL clicked:', link.short_url);
                        // Let the default behavior happen (open in new tab)
                      }}
                    >
                      {link.short_url}
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[Frontend] Copy button clicked for:', link.short_code);
                        copyToClipboard(link.short_url, link.short_code);
                      }}
                      className={`copy-icon-btn ${copiedCodes.has(link.short_code) ? 'copied' : ''}`}
                      title={copiedCodes.has(link.short_code) ? 'Copied!' : 'Copy'}
                    >
                      {copiedCodes.has(link.short_code) ? '✓' : '📋'}
                    </button>
                  </div>
                </div>
                
                <div className="link-url-section">
                  <label>Original URL:</label>
                  {editing === link.short_code ? (
                    <div className="edit-form">
                      <input
                        type="url"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="edit-url-input"
                        disabled={updating}
                        placeholder="Enter new URL"
                      />
                      <div className="edit-actions">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('[Frontend] Save button clicked for:', link.short_code);
                            handleUpdate(link.short_code);
                          }}
                          className="save-btn"
                          disabled={updating || !editUrl.trim()}
                        >
                          {updating ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('[Frontend] Cancel button clicked');
                            handleCancelEdit();
                          }}
                          className="cancel-btn"
                          disabled={updating}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="original-url">{link.original_url}</div>
                  )}
                </div>
                
                <div className="link-stats">
                  <span className="stat">
                    <strong>Clicks:</strong> {link.click_count}
                  </span>
                  <span className="stat">
                    <strong>Created:</strong> {formatDate(link.created_at)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LinkList;


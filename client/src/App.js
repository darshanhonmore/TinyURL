import React, { useState, useEffect } from 'react';
import './App.css';
import LinkForm from './components/LinkForm';
import LinkList from './components/LinkList';
import Header from './components/Header';
import Toast from './components/Toast';
import Stats from './components/Stats';
import FeatureCards from './components/FeatureCards';
import Particles from './components/Particles';

function App() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Fetch all links on component mount
  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/links');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to fetch links' }));
        throw new Error(errorData.error || 'Failed to fetch links');
      }
      
      const data = await response.json();
      setLinks(data || []);
      setError(null);
    } catch (err) {
      const errorMessage = err.message || 'Failed to load links. Please check if the server is running.';
      setError(errorMessage);
      console.error('Error fetching links:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkCreated = (newLink) => {
    setLinks([newLink, ...links]);
    showToast('Short link created successfully!', 'success');
  };

  const handleLinkDeleted = (shortCode) => {
    setLinks(links.filter(link => link.short_code !== shortCode));
    showToast('Link deleted successfully!', 'success');
  };

  const handleLinkUpdated = (updatedLink) => {
    setLinks(links.map(link => 
      link.short_code === updatedLink.short_code ? updatedLink : link
    ));
    showToast('Link updated successfully!', 'success');
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  return (
    <div className="App">
      <Particles />
      <Header />
      <div className="container">
        {links.length === 0 && <FeatureCards />}
        {links.length > 0 && <Stats links={links} />}
        <LinkForm onLinkCreated={handleLinkCreated} showToast={showToast} />
        <LinkList 
          links={links} 
          loading={loading}
          error={error}
          onLinkDeleted={handleLinkDeleted}
          onLinkUpdated={handleLinkUpdated}
          onRefresh={fetchLinks}
          showToast={showToast}
        />
      </div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;


import React from 'react';
import './Stats.css';

function Stats({ links }) {
  const totalLinks = links.length;
  const totalClicks = links.reduce((sum, link) => sum + (link.click_count || 0), 0);
  const avgClicks = totalLinks > 0 ? (totalClicks / totalLinks).toFixed(1) : 0;

  return (
    <div className="stats-container">
      <div className="stat-card">
        <div className="stat-icon">🔗</div>
        <div className="stat-info">
          <div className="stat-value">{totalLinks}</div>
          <div className="stat-label">Total Links</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">👆</div>
        <div className="stat-info">
          <div className="stat-value">{totalClicks}</div>
          <div className="stat-label">Total Clicks</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">📊</div>
        <div className="stat-info">
          <div className="stat-value">{avgClicks}</div>
          <div className="stat-label">Avg Clicks</div>
        </div>
      </div>
    </div>
  );
}

export default Stats;




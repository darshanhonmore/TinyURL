import React from 'react';
import './LoadingSkeleton.css';

function LoadingSkeleton({ count = 3 }) {
  return (
    <div className="skeleton-container">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-header">
            <div className="skeleton-line short"></div>
            <div className="skeleton-line short"></div>
          </div>
          <div className="skeleton-body">
            <div className="skeleton-line"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line medium"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoadingSkeleton;




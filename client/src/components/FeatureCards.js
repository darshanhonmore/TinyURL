import React from 'react';
import './FeatureCards.css';

function FeatureCards() {
  const features = [
    {
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Instant URL shortening with zero delays'
    },
    {
      icon: '📊',
      title: 'Track Analytics',
      description: 'Monitor clicks and performance metrics'
    },
    {
      icon: '🔒',
      title: 'Secure & Private',
      description: 'Your links are safe and encrypted'
    },
    {
      icon: '🎯',
      title: 'Easy to Use',
      description: 'Simple interface, powerful features'
    }
  ];

  return (
    <div className="feature-cards-container">
      {features.map((feature, index) => (
        <div key={index} className="feature-card" style={{ animationDelay: `${index * 0.1}s` }}>
          <div className="feature-icon">{feature.icon}</div>
          <h3 className="feature-title">{feature.title}</h3>
          <p className="feature-description">{feature.description}</p>
        </div>
      ))}
    </div>
  );
}

export default FeatureCards;




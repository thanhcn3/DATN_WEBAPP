import React from 'react';

const Loading: React.FC<{ text?: string }> = ({ text = 'Đang tải...' }) => (
  <div className="loading-wrapper">
    <div className="spinner" />
    <p>{text}</p>
  </div>
);

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="product-card skeleton-card">
        <div className="skeleton-image" />
        <div className="skeleton-body">
          <div className="skeleton-line" style={{ width: '40%', height: '12px' }} />
          <div className="skeleton-line" style={{ width: '90%', height: '14px' }} />
          <div className="skeleton-line" style={{ width: '60%', height: '18px' }} />
        </div>
      </div>
    ))}
  </div>
);

export default Loading;

import React from 'react';

const MagicBento = ({ children, className = '', ...props }) => {
  return (
    <div className={`magic-bento ${className}`} {...props}>
      <div className="bento-grid">
        {React.Children.map(children, (child, index) => (
          <div 
            key={index}
            className={`bento-item bento-item-${index + 1}`}
            style={{
              '--delay': `${index * 0.1}s`,
              opacity: 0,
              transform: 'translateY(20px)',
              animation: `slideInItem 0.6s ease-out var(--delay) forwards`
            }}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MagicBento;

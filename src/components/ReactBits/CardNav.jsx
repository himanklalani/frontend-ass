import React, { useState } from 'react';

const CardNav = ({ items, onSelect, className = '' }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSelect = (index, item) => {
    setActiveIndex(index);
    onSelect && onSelect(item, index);
  };

  return (
    <div className={`card-nav ${className}`}>
      {items.map((item, index) => (
        <div
          key={index}
          className={`card-nav-item ${index === activeIndex ? 'active' : ''}`}
          onClick={() => handleSelect(index, item)}
          style={{
            padding: '1rem',
            margin: '0.5rem',
            borderRadius: '12px',
            background: index === activeIndex ? 
              'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
              '#f8fafc',
            color: index === activeIndex ? 'white' : '#2d3748',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            transform: index === activeIndex ? 'scale(1.05)' : 'scale(1)',
            boxShadow: index === activeIndex ? 
              '0 8px 25px rgba(102, 126, 234, 0.3)' : 
              '0 2px 10px rgba(0, 0, 0, 0.1)'
          }}
        >
          {typeof item === 'object' ? (
            <>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </>
          ) : (
            item
          )}
        </div>
      ))}
    </div>
  );
};

export default CardNav;

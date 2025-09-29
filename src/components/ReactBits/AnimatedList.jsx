import React, { useState, useEffect } from 'react';

const AnimatedList = ({ items, className = '', itemClassName = '', ...props }) => {
  const [visibleItems, setVisibleItems] = useState([]);

  useEffect(() => {
    items.forEach((_, index) => {
      setTimeout(() => {
        setVisibleItems(prev => [...prev, index]);
      }, index * 100);
    });

    return () => setVisibleItems([]);
  }, [items]);

  return (
    <div className={`animated-list ${className}`} {...props}>
      {items.map((item, index) => (
        <div
          key={index}
          className={`animated-list-item ${itemClassName} ${
            visibleItems.includes(index) ? 'visible' : ''
          }`}
          style={{
            transform: visibleItems.includes(index) ? 'translateY(0)' : 'translateY(20px)',
            opacity: visibleItems.includes(index) ? 1 : 0,
            transition: 'all 0.5s ease-in-out'
          }}
        >
          {typeof item === 'object' ? (
            <div className="list-item-content">
              <h3>{item.name}</h3>
              <p>{item.email}</p>
              <span className="category">{item.category}</span>
            </div>
          ) : (
            item
          )}
        </div>
      ))}
    </div>
  );
};

export default AnimatedList;

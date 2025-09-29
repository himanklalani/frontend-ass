import React, { useState, useEffect } from 'react';

const ScrollFloat = ({ children, className = '', threshold = 100 }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsVisible(scrollY > threshold);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  return (
    <div
      className={`scroll-float ${className} ${isVisible ? 'visible' : ''}`}
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        transform: isVisible ? 'translateY(0)' : 'translateY(100px)',
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.4s ease',
        zIndex: 1000,
        pointerEvents: isVisible ? 'all' : 'none'
      }}
    >
      {children}
    </div>
  );
};

export default ScrollFloat;

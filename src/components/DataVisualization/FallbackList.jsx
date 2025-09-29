import React from 'react';

const FallbackList = ({ items = [], height = 600, itemHeight = 80 }) => {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (safeItems.length === 0) {
    return (
      <div style={{ 
        height, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: '#666'
      }}>
        No data to display
      </div>
    );
  }

  return (
    <div style={{ height, overflow: 'auto' }}>
      {safeItems.map((item, index) => (
        <div 
          key={item.id || index}
          style={{ 
            height: itemHeight,
            padding: '10px',
            borderBottom: '1px solid #eee',
            display: 'flex',
            alignItems: 'center'
          }}
          className="virtual-row"
        >
          <div className="row-content">
            <div className="row-header">
              <h3>{item.name || 'Unnamed'}</h3>
              <span className={`status ${item.isActive ? 'active' : 'inactive'}`}>
                {item.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="row-details">
              <span className="email">{item.email || 'N/A'}</span>
              <span className="category">{item.category || 'N/A'}</span>
              <span className="age">Age: {item.age ?? 'N/A'}</span>
              <span className="salary">
                ${item.salary?.toLocaleString?.() || 'N/A'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FallbackList;

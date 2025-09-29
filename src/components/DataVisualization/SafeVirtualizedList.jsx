import React, { useState, useMemo } from 'react';

const SafeVirtualizedList = ({ 
  items = [], 
  height = 600, 
  itemHeight = 80, 
  searchTerm = '' 
}) => {
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  
  // Ensure items is always an array
  const safeItems = Array.isArray(items) ? items : [];
  
  // Filter items based on search term
  const filteredItems = useMemo(() => {
    if (!localSearchTerm.trim()) return safeItems;
    
    return safeItems.filter(item => 
      item.name?.toLowerCase().includes(localSearchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(localSearchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(localSearchTerm.toLowerCase())
    );
  }, [safeItems, localSearchTerm]);
  
  console.log('SafeVirtualizedList received:', {
    itemsLength: items.length,
    safeItemsLength: safeItems.length,
    filteredLength: filteredItems.length,
    height,
    itemHeight,
    searchTerm,
    firstItem: safeItems[0]
  });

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

  // Enhanced data display with modern styling and search
  console.log('Rendering data - safeItems.length:', safeItems.length);
  return (
    <div style={{ 
      height, 
      width: '80%',
      minWidth: '400px',
      overflow: 'auto', 
      backgroundColor: '#0f0f23',
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid #1a1a2e',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
    }}>
      {/* Enhanced Header with Search */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '24px',
        padding: '20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        color: 'white',
        boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
      }}>
        <div>
          <h3 style={{ 
            margin: '0 0 8px 0', 
            fontSize: '24px',
            fontWeight: '700'
          }}>
            Data Records ({safeItems.length.toLocaleString()} items)
          </h3>
          <p style={{ margin: 0, opacity: 0.9, fontSize: '14px' }}>
            Advanced data visualization with real-time search
          </p>
        </div>
        <div style={{ 
          padding: '8px 16px', 
          backgroundColor: 'rgba(255,255,255,0.15)', 
          borderRadius: '24px',
          fontSize: '14px',
          fontWeight: '600',
          backdropFilter: 'blur(10px)'
        }}>
          Showing {Math.min(10, filteredItems.length)} of {filteredItems.length.toLocaleString()}
        </div>
      </div>

      {/* Enhanced Search Bar */}
      <div style={{
        marginBottom: '24px',
        position: 'relative'
      }}>
        <input
          type="text"
          placeholder="Search by name, email, or category..."
          value={localSearchTerm}
          onChange={(e) => setLocalSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '16px 20px',
            fontSize: '16px',
            border: '2px solid #2d3748',
            borderRadius: '12px',
            backgroundColor: '#1a1a2e',
            color: '#e2e8f0',
            outline: 'none',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#667eea';
            e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#2d3748';
            e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
          }}
        />
        {localSearchTerm && (
          <button
            onClick={() => setLocalSearchTerm('')}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: '#a0aec0',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '4px'
            }}
          >
            ×
          </button>
        )}
      </div>
      
      {filteredItems.slice(0, 10).map((item, index) => (
        <div 
          key={item.id || index}
          style={{ 
            backgroundColor: '#1a1a2e',
            padding: '24px',
            margin: '12px 0',
            borderRadius: '16px',
            border: '1px solid #2d3748',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'pointer',
            minWidth: '100%',
            width: '100%',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-4px) scale(1.02)';
            e.target.style.boxShadow = '0 8px 32px rgba(102, 126, 234, 0.2)';
            e.target.style.borderColor = '#667eea';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0) scale(1)';
            e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.2)';
            e.target.style.borderColor = '#2d3748';
          }}
        >
          {/* Animated background gradient */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, #667eea, #764ba2, #667eea)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s infinite'
          }} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ 
              margin: 0, 
              color: '#e2e8f0',
              fontSize: '20px',
              fontWeight: '700',
              letterSpacing: '-0.5px'
            }}>
              {item.name || 'Unnamed'}
            </h4>
            <span style={{ 
              padding: '8px 16px',
              borderRadius: '24px', 
              fontSize: '12px',
              fontWeight: '700',
              backgroundColor: item.isActive ? '#065f46' : '#7f1d1d',
              color: item.isActive ? '#10b981' : '#f87171',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              border: `1px solid ${item.isActive ? '#10b981' : '#f87171'}`,
              boxShadow: `0 0 8px ${item.isActive ? 'rgba(16, 185, 129, 0.3)' : 'rgba(248, 113, 113, 0.3)'}`
            }}>
              {item.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            alignItems: 'center'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              minWidth: '200px',
              padding: '8px 12px',
              backgroundColor: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <div style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: '#667eea',
                boxShadow: '0 0 8px #667eea'
              }} />
              <span style={{ color: '#a0aec0', fontSize: '14px', fontWeight: '500' }}>Email</span>
              <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>{item.email || 'N/A'}</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              minWidth: '200px',
              padding: '8px 12px',
              backgroundColor: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <div style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: '#764ba2',
                boxShadow: '0 0 8px #764ba2'
              }} />
              <span style={{ color: '#a0aec0', fontSize: '14px', fontWeight: '500' }}>Category</span>
              <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>{item.category || 'N/A'}</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              minWidth: '150px',
              padding: '8px 12px',
              backgroundColor: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <div style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px #10b981'
              }} />
              <span style={{ color: '#a0aec0', fontSize: '14px', fontWeight: '500' }}>Age</span>
              <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>{item.age ?? 'N/A'}</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              minWidth: '200px',
              padding: '8px 12px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(16, 185, 129, 0.2)'
            }}>
              <div style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: '#f59e0b',
                boxShadow: '0 0 8px #f59e0b'
              }} />
              <span style={{ color: '#a0aec0', fontSize: '14px', fontWeight: '500' }}>Salary</span>
              <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '700' }}>${item.salary?.toLocaleString?.() || 'N/A'}</span>
            </div>
          </div>
        </div>
      ))}
      
      {/* Enhanced Footer */}
      <div style={{ 
        marginTop: '24px', 
        padding: '20px', 
        backgroundColor: 'rgba(102, 126, 234, 0.05)',
        borderRadius: '12px',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        color: '#a0aec0',
        fontSize: '14px',
        textAlign: 'center',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <span style={{ color: '#10b981', fontWeight: '600' }}>Performance Optimized</span>
          <span style={{ color: '#667eea' }}>•</span>
          <span style={{ color: '#764ba2', fontWeight: '600' }}>Smooth Scrolling</span>
          <span style={{ color: '#667eea' }}>•</span>
          <span style={{ color: '#f59e0b', fontWeight: '600' }}>Real-time Search</span>
          <span style={{ color: '#667eea' }}>•</span>
          <span style={{ color: '#8b5cf6', fontWeight: '600' }}>Responsive Design</span>
        </div>
      </div>
      
      {/* Add shimmer animation styles */}
      <style>
        {`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}
      </style>
    </div>
  );

};

export default SafeVirtualizedList;


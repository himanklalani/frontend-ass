import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AutoSizer from 'react-virtualized-auto-sizer';
import { useIndexedDB } from '../../hooks/useIndexedDB';
import VirtualizationErrorBoundary from './VirtualizationErrorBoundary';
import SafeVirtualizedList from './SafeVirtualizedList';

const VirtualizedList = ({ height = 600, itemHeight = 80 }) => {
  const { getRecords, totalRecords, searchRecords, isInitialized } = useIndexedDB();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  // Add error state to handle any remaining issues
  const [hasError, setHasError] = useState(false);

  const loadItems = useCallback(
    async (startIndex = 0) => {
      if (!isInitialized) return;
      setLoading(true);
      setHasError(false);
      try {
        const data = await getRecords(startIndex, 1000);
        const records = Array.isArray(data?.records) ? data.records : [];
        setItems(prev =>
          startIndex === 0 ? records : [...(Array.isArray(prev) ? prev : []), ...records]
        );
      } catch (error) {
        console.error('Error loading items:', error);
        setItems([]);
        setHasError(true);
      } finally {
        setLoading(false);
      }
    },
    [getRecords, isInitialized]
  );

  const handleSearch = useCallback(
    async term => {
      if (!isInitialized) return;
      if (term.trim()) {
        const results = await searchRecords(term, 'name');
        setFilteredItems(Array.isArray(results) ? results : []);
      } else {
        setFilteredItems([]);
      }
    },
    [searchRecords, isInitialized]
  );

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      handleSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, handleSearch]);

  // Memoize display items to prevent unnecessary re-renders
  const displayItems = useMemo(() => {
    const rawItems = searchTerm ? filteredItems : items;
    const result = Array.isArray(rawItems) ? rawItems : [];
    
    console.log('VirtualizedList - displayItems:', {
      searchTerm,
      itemsLength: items.length,
      filteredItemsLength: filteredItems.length,
      displayItemsLength: result.length,
      isInitialized,
      loading
    });
    
    return result;
  }, [searchTerm, filteredItems, items, isInitialized, loading]);


  if (!isInitialized) {
    return <div>Loading database...</div>;
  }

  if (hasError) {
    return (
      <div className="virtualized-list-container">
        <div className="list-controls">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <div className="list-stats">
            <span>Total: {totalRecords?.toLocaleString?.() || 0}</span>
            <span>Showing: 0</span>
            <span className="loading">Error loading data</span>
          </div>
        </div>
        <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#666' }}>
            <h3>⚠️ Data Loading Error</h3>
            <p>Unable to load data. Please try refreshing the page.</p>
            <button 
              onClick={() => loadItems()} 
              className="btn-primary"
              style={{ marginTop: '1rem' }}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="virtualized-list-container">
      <div className="list-controls">
        <div className="list-stats">
          <span>Total: {totalRecords?.toLocaleString?.() || 0}</span>
          <span>Showing: {displayItems.length.toLocaleString()}</span>
          {loading && <span className="loading">Loading...</span>}
        </div>
      </div>

      {/* Enhanced virtualization with error boundary */}
      <VirtualizationErrorBoundary>
        <div style={{ height }}>
          <AutoSizer>
            {({ width, height }) => (
              <SafeVirtualizedList
                items={displayItems}
                height={height}
                itemHeight={itemHeight}
                searchTerm={searchTerm}
              />
            )}
          </AutoSizer>
        </div>
      </VirtualizationErrorBoundary>
    </div>
  );
};

export default VirtualizedList;

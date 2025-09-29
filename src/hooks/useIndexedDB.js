import { useState, useEffect, useCallback } from 'react';
import IndexedDBService from '../services/indexedDBService';

export const useIndexedDB = () => {
  const [dbService] = useState(() => new IndexedDBService());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);  // Added state here

  const initializeDB = useCallback(async () => {
    try {
      setIsLoading(true);
      await dbService.initDB();
      const count = await dbService.getTotalCount();
      setTotalRecords(count);
      setIsInitialized(true);  // Set initialization flag here
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [dbService]);

  const insertLargeDataset = useCallback(async (dataGenerator, totalCount = 1000000) => {
    try {
      setIsLoading(true);
      setProgress(0);
      setError(null);

      const batchSize = 1000;
      const totalBatches = Math.ceil(totalCount / batchSize);

      for (let batch = 0; batch < totalBatches; batch++) {
        const startIndex = batch * batchSize;
        const currentBatchSize = Math.min(batchSize, totalCount - startIndex);
        const batchData = dataGenerator(startIndex, currentBatchSize);

        await dbService.optimizedBulkInsert(batchData, 100);

        const currentProgress = ((batch + 1) / totalBatches) * 100;
        setProgress(currentProgress);

        const count = await dbService.getTotalCount();
        setTotalRecords(count);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  }, [dbService]);

  const getRecords = useCallback(async (offset = 0, limit = 100) => {
    try {
      if (!isInitialized) {
        return { records: [], total: 0, hasMore: false };
      }
      const result = await dbService.getRecords(offset, limit);
      // Ensure the result has the expected structure
      return {
        records: Array.isArray(result?.records) ? result.records : [],
        total: typeof result?.total === 'number' ? result.total : 0,
        hasMore: Boolean(result?.hasMore)
      };
    } catch (err) {
      console.error('Error getting records:', err);
      setError(err.message);
      return { records: [], total: 0, hasMore: false };
    }
  }, [dbService, isInitialized]);

  const searchRecords = useCallback(async (searchTerm, field = 'name') => {
    try {
      if (!isInitialized || !searchTerm || typeof searchTerm !== 'string') {
        return [];
      }
      const results = await dbService.searchRecords(searchTerm, field);
      return Array.isArray(results) ? results : [];
    } catch (err) {
      console.error('Error searching records:', err);
      setError(err.message);
      return [];
    }
  }, [dbService, isInitialized]);

  const clearData = useCallback(async () => {
    try {
      setIsLoading(true);
      await dbService.clearStore();
      setTotalRecords(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [dbService]);

  useEffect(() => {
    initializeDB();
  }, [initializeDB]);

  return {
    isLoading,
    error,
    progress,
    totalRecords,
    insertLargeDataset,
    getRecords,
    searchRecords,
    clearData,
    initializeDB,
    isInitialized  // Added to returned object
  };
};

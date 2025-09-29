/**
 * Data Persistence Utility
 * Optimizes dataset creation and access with caching and validation
 */

class DataPersistenceManager {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    this.isGenerating = false;
  }

  /**
   * Generate and cache dataset with validation
   * @param {Function} generator - Data generation function
   * @param {number} count - Number of records to generate
   * @param {string} cacheKey - Unique cache key
   * @returns {Promise<Array>} Generated and validated data
   */
  async generateDataset(generator, count, cacheKey = 'default') {
    // Check if we're already generating
    if (this.isGenerating) {
      console.log('Dataset generation already in progress...');
      return this.waitForGeneration();
    }

    // Check cache first
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      console.log(`Using cached dataset: ${cached.length} records`);
      return cached;
    }

    this.isGenerating = true;
    
    try {
      console.log(`Generating ${count} records...`);
      const startTime = performance.now();
      
      const data = generator(count);
      
      // Validate data integrity
      const validatedData = this.validateData(data);
      
      // Cache the validated data
      this.setCache(cacheKey, validatedData);
      
      const endTime = performance.now();
      console.log(`Dataset generated in ${(endTime - startTime).toFixed(2)}ms`);
      
      return validatedData;
    } catch (error) {
      console.error('Error generating dataset:', error);
      throw error;
    } finally {
      this.isGenerating = false;
    }
  }

  /**
   * Validate data integrity and structure
   * @param {Array} data - Data to validate
   * @returns {Array} Validated data
   */
  validateData(data) {
    if (!Array.isArray(data)) {
      throw new Error('Data must be an array');
    }

    return data.filter(item => {
      // Basic validation checks
      return item && 
             typeof item === 'object' && 
             item.id !== undefined &&
             item.name &&
             typeof item.name === 'string' &&
             item.email &&
             typeof item.email === 'string';
    }).map((item, index) => ({
      ...item,
      // Ensure all required fields exist with defaults
      id: item.id || index,
      name: item.name || 'Unknown',
      email: item.email || 'unknown@example.com',
      category: item.category || 'Uncategorized',
      age: typeof item.age === 'number' ? item.age : 25,
      salary: typeof item.salary === 'number' ? item.salary : 50000,
      isActive: typeof item.isActive === 'boolean' ? item.isActive : true,
      createdAt: item.createdAt || new Date().toISOString(),
      score: typeof item.score === 'number' ? item.score : 0,
      department: item.department || 'General',
      location: item.location || 'Unknown'
    }));
  }

  /**
   * Get data from cache if valid
   * @param {string} key - Cache key
   * @returns {Array|null} Cached data or null
   */
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.cacheExpiry) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Set data in cache
   * @param {string} key - Cache key
   * @param {Array} data - Data to cache
   */
  setCache(key, data) {
    this.cache.set(key, {
      data: [...data], // Create a copy
      timestamp: Date.now()
    });
  }

  /**
   * Wait for ongoing generation to complete
   * @returns {Promise<Array>} Generated data
   */
  async waitForGeneration() {
    return new Promise((resolve) => {
      const checkGeneration = () => {
        if (!this.isGenerating) {
          // Return the most recent cached data
          const latestCache = Array.from(this.cache.values())
            .sort((a, b) => b.timestamp - a.timestamp)[0];
          resolve(latestCache ? latestCache.data : []);
        } else {
          setTimeout(checkGeneration, 100);
        }
      };
      checkGeneration();
    });
  }

  /**
   * Clear cache
   * @param {string} key - Specific key to clear, or all if not provided
   */
  clearCache(key = null) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getCacheStats() {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    return {
      totalEntries: entries.length,
      validEntries: entries.filter(([_, value]) => 
        now - value.timestamp <= this.cacheExpiry
      ).length,
      totalSize: entries.reduce((sum, [_, value]) => 
        sum + value.data.length, 0
      ),
      isGenerating: this.isGenerating
    };
  }

  /**
   * Preload common datasets
   * @param {Object} configs - Configuration for datasets to preload
   */
  async preloadDatasets(configs) {
    const promises = Object.entries(configs).map(([key, config]) => 
      this.generateDataset(config.generator, config.count, key)
    );
    
    try {
      await Promise.all(promises);
      console.log('All datasets preloaded successfully');
    } catch (error) {
      console.error('Error preloading datasets:', error);
    }
  }
}

// Create singleton instance
const dataPersistenceManager = new DataPersistenceManager();

export default dataPersistenceManager;

// Export utility functions
export const createOptimizedGenerator = (baseGenerator, options = {}) => {
  const { 
    batchSize = 1000, 
    validation = true, 
    caching = true 
  } = options;

  return async (count, cacheKey = 'optimized') => {
    if (caching) {
      const cached = dataPersistenceManager.getFromCache(cacheKey);
      if (cached) return cached;
    }

    const batches = [];
    for (let i = 0; i < count; i += batchSize) {
      const currentBatchSize = Math.min(batchSize, count - i);
      const batch = baseGenerator(i, currentBatchSize);
      
      if (validation) {
        const validatedBatch = dataPersistenceManager.validateData(batch);
        batches.push(...validatedBatch);
      } else {
        batches.push(...batch);
      }
    }

    if (caching) {
      dataPersistenceManager.setCache(cacheKey, batches);
    }

    return batches;
  };
};

export const createDataValidator = (schema) => {
  return (data) => {
    return data.filter(item => {
      return Object.entries(schema).every(([key, validator]) => {
        return validator(item[key]);
      });
    });
  };
};



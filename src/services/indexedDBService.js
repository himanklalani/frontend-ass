class IndexedDBService {
  constructor() {
    this.dbName = 'AssessmentDB';
    this.version = 1;
    this.storeName = 'records';
    this.db = null;
  }

  async initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, {
            keyPath: 'id',
            autoIncrement: true
          });

          // Create indexes for better performance
          store.createIndex('name', 'name', { unique: false });
          store.createIndex('email', 'email', { unique: false });
          store.createIndex('category', 'category', { unique: false });
          store.createIndex('date', 'createdAt', { unique: false });
        }
      };
    });
  }

  async bulkInsert(records) {
    if (!this.db) return Promise.reject(new Error('Database not initialized'));

    const transaction = this.db.transaction([this.storeName], 'readwrite');
    const store = transaction.objectStore(this.storeName);

    const promises = records.map(record => {
      return new Promise((resolve, reject) => {
        const request = store.add(record);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    });

    return Promise.all(promises);
  }

  async optimizedBulkInsert(records, chunkSize = 1000) {
    if (!this.db) throw new Error('Database not initialized');

    const chunks = [];
    for (let i = 0; i < records.length; i += chunkSize) {
      chunks.push(records.slice(i, i + chunkSize));
    }

    for (const chunk of chunks) {
      await this.bulkInsert(chunk);
      // Allow UI to breathe between chunks
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }

  async getRecords(offset = 0, limit = 100) {
    if (!this.db) {
      return { records: [], total: 0, hasMore: false };
    }

    const transaction = this.db.transaction([this.storeName], 'readonly');
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        try {
          const allRecords = request.result;
          // Add null safety checks
          if (!Array.isArray(allRecords)) {
            resolve({ records: [], total: 0, hasMore: false });
            return;
          }
          
          // Ensure all records are valid objects
          const validRecords = allRecords.filter(record => 
            record && typeof record === 'object' && record.id !== undefined
          );
          
          const paginatedRecords = validRecords.slice(offset, offset + limit);
          resolve({
            records: paginatedRecords,
            total: validRecords.length,
            hasMore: offset + limit < validRecords.length,
          });
        } catch (error) {
          console.error('Error processing records:', error);
          resolve({ records: [], total: 0, hasMore: false });
        }
      };
      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        resolve({ records: [], total: 0, hasMore: false });
      };
    });
  }

  async searchRecords(searchTerm, field = 'name') {
    if (!this.db || !searchTerm || typeof searchTerm !== 'string') return [];

    const transaction = this.db.transaction([this.storeName], 'readonly');
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        try {
          const allRecords = request.result;
          if (!Array.isArray(allRecords)) {
            resolve([]);
            return;
          }
          
          const filtered = allRecords.filter(record => {
            if (!record || typeof record !== 'object') return false;
            const fieldValue = record[field];
            return fieldValue && 
                   typeof fieldValue === 'string' && 
                   fieldValue.toLowerCase().includes(searchTerm.toLowerCase());
          });
          resolve(filtered);
        } catch (error) {
          console.error('Error filtering records:', error);
          resolve([]);
        }
      };
      request.onerror = () => {
        console.error('IndexedDB search error:', request.error);
        resolve([]);
      };
    });
  }

  async getTotalCount() {
    if (!this.db) return 0;

    const transaction = this.db.transaction([this.storeName], 'readonly');
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async clearStore() {
    if (!this.db) return;

    const transaction = this.db.transaction([this.storeName], 'readwrite');
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

export default IndexedDBService;

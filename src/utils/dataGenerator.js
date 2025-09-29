import dataPersistenceManager from './dataPersistence';

export const generateMockData = (count = 1000000) => {
  const categories = ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing'];
  const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Emily', 'Chris', 'Lisa', 'Tom', 'Anna'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'company.com'];

  const data = [];
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    
    data.push({
      id: i + 1, // Ensure unique ID
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@${domain}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      age: Math.floor(Math.random() * 50) + 18,
      salary: Math.floor(Math.random() * 100000) + 30000,
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      isActive: Math.random() > 0.3,
      score: Math.floor(Math.random() * 100),
      department: categories[Math.floor(Math.random() * categories.length)],
      location: ['New York', 'California', 'Texas', 'Florida', 'Illinois'][Math.floor(Math.random() * 5)]
    });
  }
  
  return data;
};

export const generateBatchData = (startIndex, batchSize) => {
  return generateMockData(batchSize).map((item, index) => ({
    ...item,
    id: startIndex + index + 1 // Ensure unique IDs across batches
  }));
};

// Optimized batch generator with persistence
export const generateOptimizedBatchData = async (startIndex, batchSize, cacheKey = 'batch') => {
  try {
    return await dataPersistenceManager.generateDataset(
      (count) => generateMockData(count),
      batchSize,
      `${cacheKey}_${startIndex}_${batchSize}`
    );
  } catch (error) {
    console.error('Error generating optimized batch data:', error);
    // Fallback to regular generation
    return generateBatchData(startIndex, batchSize);
  }
};

// Preload common datasets
export const preloadCommonDatasets = async () => {
  const configs = {
    'small_dataset': {
      generator: generateMockData,
      count: 1000
    },
    'medium_dataset': {
      generator: generateMockData,
      count: 10000
    },
    'large_dataset': {
      generator: generateMockData,
      count: 100000
    }
  };

  await dataPersistenceManager.preloadDatasets(configs);
  console.log('Common datasets preloaded');
};

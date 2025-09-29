import React from 'react';
import Dashboard from './components/Layout/Dashboard';
import ErrorBoundary from './components/ErrorBoundary'; // Adjust path as needed
import './styles/global.css';

function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <Dashboard />
      </div>
    </ErrorBoundary>
  );
}

export default App;

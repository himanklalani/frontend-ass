import React from 'react';

class VirtualizationErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      retryCount: 0 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("VirtualizationErrorBoundary caught an error:", error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="virtualization-error-fallback">
          <div className="error-content">
            <h3>🚨 Virtualization Error</h3>
            <p>The data list encountered an error and couldn't render properly.</p>
            <details className="error-details">
              <summary>Error Details</summary>
              <pre>{this.state.error?.message || "Unknown error"}</pre>
              {this.state.errorInfo && (
                <pre>{this.state.errorInfo.componentStack}</pre>
              )}
            </details>
            <div className="error-actions">
              <button 
                onClick={this.handleRetry}
                className="retry-button"
              >
                🔄 Retry ({this.state.retryCount} attempts)
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="reload-button"
              >
                🔄 Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default VirtualizationErrorBoundary;



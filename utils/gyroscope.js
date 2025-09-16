import { Gyroscope } from 'expo-sensors';

class GyroscopeManager {
  constructor() {
    this.subscription = null;
    this.isActive = false;
    this.callbacks = [];
  }

  // Subscribe to gyroscope updates
  subscribe(callback) {
    this.callbacks.push(callback);
    
    if (!this.isActive) {
      this.start();
    }
    
    // Return unsubscribe function
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
      if (this.callbacks.length === 0) {
        this.stop();
      }
    };
  }

  // Start gyroscope monitoring
  async start() {
    try {
      // Set update interval (in milliseconds)
      Gyroscope.setUpdateInterval(100); // 10 updates per second
      
      this.subscription = Gyroscope.addListener(this.handleGyroscopeUpdate.bind(this));
      this.isActive = true;
    } catch (error) {
      console.error('Failed to start gyroscope:', error);
      this.notifyCallbacks({ error: 'Failed to start gyroscope. Please check permissions.' });
    }
  }

  // Stop gyroscope monitoring
  stop() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    this.isActive = false;
  }

  // Handle gyroscope data updates
  handleGyroscopeUpdate(gyroscopeData) {
    const formattedData = this.formatGyroscopeData(gyroscopeData);
    this.notifyCallbacks(formattedData);
  }

  // Format gyroscope data for display
  formatGyroscopeData(data) {
    return {
      x: this.roundToDecimals(data.x, 3),
      y: this.roundToDecimals(data.y, 3),
      z: this.roundToDecimals(data.z, 3),
      timestamp: Date.now(),
    };
  }

  // Round number to specified decimal places
  roundToDecimals(num, decimals) {
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }

  // Notify all registered callbacks
  notifyCallbacks(data) {
    this.callbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in gyroscope callback:', error);
      }
    });
  }

  // Check if gyroscope is available
  async isAvailable() {
    try {
      // Check if Gyroscope is available
      const isAvailable = await Gyroscope.isAvailableAsync();
      return isAvailable;
    } catch (error) {
      console.error('Error checking gyroscope availability:', error);
      return false;
    }
  }

  // Cleanup method
  cleanup() {
    this.stop();
    this.callbacks = [];
  }
}

// Export singleton instance
export default new GyroscopeManager(); 
class WebSocketClient {
    constructor() {
      this.websocket = null;
      this.isConnected = false;
      this.playerName = null;
      this.reconnectAttempts = 0;
      this.maxReconnectAttempts = 5;
      this.reconnectDelay = 1000; // 1 second
    }
  
    // Connect to the web server
    connect(playerName, serverUrl = 'ws://172.26.45.148:8000') {
      this.playerName = playerName;
      const wsUrl = `${serverUrl}/ws/${playerName}`;
      
      console.log(`🔌 Connecting to web server: ${wsUrl}`);
      
      try {
        this.websocket = new WebSocket(wsUrl);
        
        this.websocket.onopen = () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          console.log(`✅ Connected to web server as player: ${playerName}`);
        };
        
        this.websocket.onmessage = (event) => {
          console.log('📨 Message from server:', event.data);
        };
        
        this.websocket.onclose = () => {
          this.isConnected = false;
          console.log('❌ Disconnected from web server');
          this.attemptReconnect();
        };
        
        this.websocket.onerror = (error) => {
          console.error('🚨 WebSocket error:', error);
        };
        
      } catch (error) {
        console.error('�� Failed to create WebSocket connection:', error);
      }
    }
  
    // Send gyroscope data to server
    sendGyroscopeData(gyroData) {
      if (this.isConnected && this.websocket) {
        try {
          const message = JSON.stringify(gyroData);
          this.websocket.send(message);
        } catch (error) {
          console.error('�� Failed to send gyroscope data:', error);
        }
      }
    }
  
    // Attempt to reconnect
    attemptReconnect() {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
        
        setTimeout(() => {
          if (this.playerName) {
            this.connect(this.playerName);
          }
        }, this.reconnectDelay * this.reconnectAttempts);
      } else {
        console.log('❌ Max reconnection attempts reached');
      }
    }
  
    // Disconnect from server
    disconnect() {
      if (this.websocket) {
        this.websocket.close();
        this.websocket = null;
      }
      this.isConnected = false;
      this.playerName = null;
      console.log('�� Disconnected from web server');
    }
  
    // Check if connected
    getConnectionStatus() {
      return {
        isConnected: this.isConnected,
        playerName: this.playerName
      };
    }
  }
  
  // Export singleton instance
  export default new WebSocketClient();
class GameClient {
    constructor() {
      this.gameCommandListeners = [];
    }
  
    // Add listener for game commands
    addGameCommandListener(listener) {
      this.gameCommandListeners.push(listener);
    }
  
    // Remove listener for game commands
    removeGameCommandListener(listener) {
      this.gameCommandListeners = this.gameCommandListeners.filter(l => l !== listener);
    }
  
    // Send game event to web app
    sendGameEvent(eventData) {
      // Use the existing WebSocket client to send game events
      if (window.WebSocketClient && window.WebSocketClient.isConnected) {
        window.WebSocketClient.sendGameEvent(eventData);
      }
    }
  
    // Notify all listeners of game commands
    notifyGameCommand(command) {
      this.gameCommandListeners.forEach(listener => {
        try {
          listener(command);
        } catch (error) {
          console.error('Error in game command listener:', error);
        }
      });
    }
  }
  
  // Export singleton instance
  export default new GameClient();
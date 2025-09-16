class WIIWebApp {
    constructor() {
        this.websocket = null;
        this.currentPlayer = null;
        this.isConnected = false;
        this.cursorPosition = { x: 50, y: 50 }; // Percentage position
        this.cursorRotation = 0; // Rotation in degrees
        this.sensitivity = 2; // Sensitivity levels: 1=Low, 2=Medium, 3=High
        this.sensitivityValues = { 1: 'Low', 2: 'Medium', 3: 'High' };
        
        this.initializeElements();
        this.bindEvents();
        this.loadPlayers();
        
        // Refresh players list every 5 seconds
        setInterval(() => this.loadPlayers(), 5000);
    }
    
    initializeElements() {
        this.playerNameInput = document.getElementById('playerName');
        this.connectBtn = document.getElementById('connectBtn');
        this.connectionStatus = document.getElementById('connectionStatus');
        this.statusText = document.getElementById('statusText');
        this.dataDisplay = document.getElementById('dataDisplay');
        this.xValue = document.getElementById('xValue');
        this.yValue = document.getElementById('yValue');
        this.zValue = document.getElementById('zValue');
        this.lastUpdate = document.getElementById('lastUpdate');
        this.playersList = document.getElementById('playersList');
        
        // Cursor mode elements
        this.cursorBtn = document.getElementById('cursorBtn');
        this.cursorModal = document.getElementById('cursorModal');
        this.closeCursorBtn = document.getElementById('closeCursorBtn');
        this.cursor = document.getElementById('cursor');
        this.cursorPlayerName = document.getElementById('cursorPlayerName');
        this.cursorX = document.getElementById('cursorX');
        this.cursorY = document.getElementById('cursorY');
        this.cursorZ = document.getElementById('cursorZ');
        this.resetCursorBtn = document.getElementById('resetCursorBtn');
        this.toggleSensitivityBtn = document.getElementById('toggleSensitivityBtn');
        this.sensitivityValue = document.getElementById('sensitivityValue');
    }
    
    bindEvents() {
        this.connectBtn.addEventListener('click', () => this.toggleConnection());
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.toggleConnection();
            }
        });
        
        // Cursor mode events
        this.cursorBtn.addEventListener('click', () => this.openCursorMode());
        this.closeCursorBtn.addEventListener('click', () => this.closeCursorMode());
        this.resetCursorBtn.addEventListener('click', () => this.resetCursorPosition());
        this.toggleSensitivityBtn.addEventListener('click', () => this.toggleSensitivity());
        
        // Close modal when clicking outside
        this.cursorModal.addEventListener('click', (e) => {
            if (e.target === this.cursorModal) {
                this.closeCursorMode();
            }
        });
    }
    
    async loadPlayers() {
        try {
            const response = await fetch('/players');
            const data = await response.json();
            this.updatePlayersList(data.players);
        } catch (error) {
            console.error('Failed to load players:', error);
        }
    }
    
    updatePlayersList(players) {
        this.playersList.innerHTML = '';
        
        if (players.length === 0) {
            this.playersList.innerHTML = '<p style="text-align: center; color: #666;">No players connected</p>';
            return;
        }
        
        players.forEach(player => {
            const playerCard = document.createElement('div');
            playerCard.className = `player-card ${player.connected ? 'connected' : 'disconnected'}`;
            playerCard.innerHTML = `
                <h4>${player.name}</h4>
                <div class="status">${player.connected ? ' Connected' : '🔴 Disconnected'}</div>
                <small>Last update: ${new Date(player.last_update).toLocaleTimeString()}</small>
            `;
            
            playerCard.addEventListener('click', () => {
                if (player.connected) {
                    this.playerNameInput.value = player.name;
                    this.connectToPlayer(player.name);
                }
            });
            
            this.playersList.appendChild(playerCard);
        });
    }
    
    toggleConnection() {
        const playerName = this.playerNameInput.value.trim();
        
        if (!playerName) {
            alert('Please enter a player name');
            return;
        }
        
        if (this.isConnected) {
            this.disconnect();
        } else {
            this.connectToPlayer(playerName);
        }
    }
    
    connectToPlayer(playerName) {
        if (this.isConnected) {
            this.disconnect();
        }
        
        this.currentPlayer = playerName;
        this.connectBtn.disabled = true;
        this.connectBtn.textContent = 'Connecting...';
        
        // Connect to WebSocket
        const wsUrl = `ws://localhost:8000/ws/web/${playerName}`;
        this.websocket = new WebSocket(wsUrl);
        
        this.websocket.onopen = () => {
            this.isConnected = true;
            this.updateConnectionStatus(true);
            this.connectBtn.textContent = 'Disconnect';
            this.connectBtn.disabled = false;
            this.dataDisplay.classList.remove('hidden');
            console.log(`Connected to player: ${playerName}`);
        };
        
        this.websocket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'gyroscope_data') {
                this.updateGyroscopeData(message.data);
                this.updateCursorPosition(message.data);
            }
        };
        
        this.websocket.onclose = () => {
            this.isConnected = false;
            this.updateConnectionStatus(false);
            this.connectBtn.textContent = 'Connect';
            this.connectBtn.disabled = false;
            this.dataDisplay.classList.add('hidden');
            console.log('Disconnected from player');
        };
        
        this.websocket.onerror = (error) => {
            console.error('WebSocket error:', error);
            alert('Failed to connect to player. Make sure the player is connected and the server is running.');
            this.connectBtn.textContent = 'Connect';
            this.connectBtn.disabled = false;
        };
    }
    
    disconnect() {
        if (this.websocket) {
            this.websocket.close();
            this.websocket = null;
        }
        this.isConnected = false;
        this.currentPlayer = null;
        this.updateConnectionStatus(false);
        this.connectBtn.textContent = 'Connect';
        this.connectBtn.disabled = false;
        this.dataDisplay.classList.add('hidden');
        this.closeCursorMode();
    }
    
    updateConnectionStatus(connected) {
        this.connectionStatus.classList.remove('hidden');
        this.connectionStatus.className = `status ${connected ? 'connected' : 'disconnected'}`;
        this.statusText.textContent = connected 
            ? `🟢 Connected to ${this.currentPlayer}` 
            : '🔴 Not connected';
    }
    
    updateGyroscopeData(data) {
        this.xValue.textContent = `${data.x} rad/s`;
        this.yValue.textContent = `${data.y} rad/s`;
        this.zValue.textContent = `${data.z} rad/s`;
        this.lastUpdate.textContent = new Date(data.timestamp).toLocaleTimeString();
    }
    
    updateCursorPosition(data) {
        // Only update cursor if cursor mode is open
        if (this.cursorModal.classList.contains('hidden')) return;
        
        // Update cursor info display
        this.cursorX.textContent = data.x.toFixed(3);
        this.cursorY.textContent = data.y.toFixed(3);
        this.cursorZ.textContent = data.z.toFixed(3);
        
        // Calculate new position based on gyroscope data
        const sensitivityMultiplier = this.sensitivity * 10;
        

        this.cursorPosition.x += -data.z * sensitivityMultiplier; // Inverted Z for horizontal (left/right)
        this.cursorPosition.y += -data.x * sensitivityMultiplier; // Inverted X for vertical (up/down)
        
        // Update rotation based on roll (Y-axis)
        this.cursorRotation += data.y * sensitivityMultiplier * 10; // Convert to degrees
        
        // Keep cursor within bounds
        this.cursorPosition.x = Math.max(0, Math.min(100, this.cursorPosition.x));
        this.cursorPosition.y = Math.max(0, Math.min(100, this.cursorPosition.y));
        
        // Update cursor position and rotation
        this.cursor.style.left = `${this.cursorPosition.x}%`;
        this.cursor.style.top = `${this.cursorPosition.y}%`;
        this.cursor.style.transform = `rotate(${this.cursorRotation}deg)`;
    }
    
    openCursorMode() {
        if (!this.isConnected) {
            alert('Please connect to a player first');
            return;
        }
        
        this.cursorPlayerName.textContent = this.currentPlayer;
        this.cursorModal.classList.remove('hidden');
        this.resetCursorPosition();
    }
    
    closeCursorMode() {
        this.cursorModal.classList.add('hidden');
    }
    
    resetCursorPosition() {
        this.cursorPosition = { x: 50, y: 50 };
        this.cursorRotation = 0;
        this.cursor.style.left = '50%';
        this.cursor.style.top = '50%';
        this.cursor.style.transform = 'rotate(0deg)';
    }
    
    toggleSensitivity() {
        this.sensitivity = this.sensitivity === 3 ? 1 : this.sensitivity + 1;
        this.sensitivityValue.textContent = this.sensitivityValues[this.sensitivity];
        
        // Update button appearance
        this.toggleSensitivityBtn.classList.toggle('active', this.sensitivity === 2);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new WIIWebApp();
});
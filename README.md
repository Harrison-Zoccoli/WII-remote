# WII Remote - Real-time Gyroscope Data Streaming

A cross-platform mobile application that transforms smartphones into wireless gyroscope controllers, streaming real-time motion data to a web-based monitoring dashboard. Built with React Native and Expo for mobile, FastAPI for the backend, and vanilla JavaScript for the web interface.

## Architecture Overview

The system consists of three main components:

- **Mobile App**: React Native application using Expo sensors to capture gyroscope data
- **Backend Server**: FastAPI-based WebSocket server handling real-time data streaming
- **Web Dashboard**: Browser-based interface for monitoring connected players and visualizing motion data

## Technical Implementation

### Mobile Application (React Native + Expo)

The mobile app leverages Expo's sensor APIs to access device gyroscope data at 10Hz sampling rate. The application implements a clean separation of concerns with dedicated utility modules:

- **GyroscopeManager**: Singleton class managing sensor subscriptions and data formatting
- **WebSocketClient**: Handles persistent connections to the backend with automatic reconnection logic
- **Navigation**: React Navigation stack for seamless screen transitions

Key features include real-time data streaming, connection status monitoring, and graceful error handling for sensor unavailability.

### Backend Server (FastAPI + WebSockets)

The Python backend provides a robust WebSocket infrastructure supporting multiple concurrent connections:

- **Dual WebSocket Endpoints**: Separate channels for mobile clients and web dashboard connections
- **Player Management**: Dynamic player registration with connection state tracking
- **Data Broadcasting**: Efficient message distribution to multiple web clients
- **REST API**: Additional endpoints for player status queries and data retrieval

The server maintains player state in memory with automatic cleanup on disconnection, ensuring efficient resource management.

### Web Dashboard

The browser interface provides real-time visualization of gyroscope data with advanced features:

- **Live Data Display**: Real-time updates of X, Y, Z rotation values
- **Player Management**: Dynamic list of connected players with status indicators
- **Cursor Mode**: Interactive cursor control using gyroscope data for precise movement
- **Sensitivity Controls**: Adjustable sensitivity levels for different use cases

## Project Structure

```
WII/
├── App.js                 # Main application entry point
├── screens/               # React Native screen components
│   ├── HomeScreen.js      # Player name input and navigation
│   └── GyroscopeScreen.js # Gyroscope data display
├── components/            # Reusable UI components
│   └── GyroscopeDisplay.js # Main gyroscope visualization
├── utils/                 # Core functionality modules
│   ├── gyroscope.js       # Sensor data management
│   ├── websocketClient.js # WebSocket communication
│   └── gameClient.js      # Game-specific logic
└── webapp/                # Backend server and web interface
    ├── main.py            # FastAPI application
    ├── models.py          # Pydantic data models
    ├── requirements.txt   # Python dependencies
    └── static/            # Web dashboard assets
        ├── index.html     # Main dashboard page
        ├── script.js      # Frontend JavaScript
        └── style.css      # Dashboard styling
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator or Android Emulator (for mobile testing)

### Mobile Application Setup

```bash
# Install dependencies
npm install

# Start the Expo development server
npm start

# Run on specific platform
npm run ios     # iOS Simulator
npm run android # Android Emulator
npm run web     # Web browser
```

### Backend Server Setup

```bash
cd webapp

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

The server will be available at `http://localhost:8000` with API documentation at `http://localhost:8000/docs`.

### Configuration

Update the WebSocket server URL in `utils/websocketClient.js` to match your backend server address:

```javascript
connect(playerName, serverUrl = 'ws://YOUR_SERVER_IP:8000')
```

## API Endpoints

### WebSocket Endpoints

- `ws://localhost:8000/ws/{player_name}` - Mobile client connection
- `ws://localhost:8000/ws/web/{player_name}` - Web dashboard connection

### REST Endpoints

- `GET /players` - List all connected players
- `GET /player/{player_name}` - Get specific player data
- `GET /` - Serve web dashboard

## Data Flow

1. Mobile app captures gyroscope data at 10Hz using Expo sensors
2. Data is formatted and timestamped before transmission
3. WebSocket client streams data to backend server
4. Server broadcasts updates to all connected web clients
5. Web dashboard displays real-time motion visualization

## Performance Considerations

- Gyroscope sampling rate optimized for battery life vs. responsiveness
- WebSocket connections include automatic reconnection with exponential backoff
- Server implements efficient message broadcasting to minimize latency
- Client-side data formatting reduces server processing overhead

## Future Enhancements

- Multi-player game modes with collision detection
- Data recording and playback functionality
- Custom gesture recognition algorithms
- Integration with popular game engines
- Advanced filtering and smoothing for motion data

## Dependencies

### Mobile App
- React Native 0.81.4
- Expo SDK 54
- React Navigation 7.x
- Expo Sensors 15.x

### Backend
- FastAPI 0.104.1
- Uvicorn 0.24.0
- Pydantic 2.5.0
- WebSockets 12.0

## License

This project is available for educational and development purposes.

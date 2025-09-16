from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import Dict, List
import json
import asyncio
from datetime import datetime
import uvicorn

app = FastAPI(title="WII Remote Web App", version="1.0.0")

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Data models
class GyroscopeData(BaseModel):
    x: float
    y: float
    z: float
    timestamp: int

class PlayerInfo(BaseModel):
    name: str
    connected: bool
    last_update: datetime
    gyroscope_data: GyroscopeData = None

# Global storage
connected_players: Dict[str, PlayerInfo] = {}
active_connections: Dict[str, List[WebSocket]] = {}

@app.get("/")
async def get_homepage():
    """Serve the main HTML page"""
    with open("static/index.html", "r") as f:
        return HTMLResponse(content=f.read())

@app.get("/players")
async def get_players():
    """Get list of all connected players"""
    return {
        "players": [
            {
                "name": name,
                "connected": player.connected,
                "last_update": player.last_update.isoformat(),
                "has_data": player.gyroscope_data is not None
            }
            for name, player in connected_players.items()
        ]
    }

@app.get("/player/{player_name}")
async def get_player_data(player_name: str):
    """Get specific player's current gyroscope data"""
    if player_name not in connected_players:
        raise HTTPException(status_code=404, detail="Player not found")
    
    player = connected_players[player_name]
    if not player.connected:
        raise HTTPException(status_code=400, detail="Player not connected")
    
    return {
        "name": player_name,
        "connected": player.connected,
        "last_update": player.last_update.isoformat(),
        "gyroscope_data": player.gyroscope_data
    }

@app.websocket("/ws/{player_name}")
async def websocket_endpoint(websocket: WebSocket, player_name: str):
    """WebSocket endpoint for real-time gyroscope data"""
    await websocket.accept()
    
    # Add connection to active connections
    if player_name not in active_connections:
        active_connections[player_name] = []
    active_connections[player_name].append(websocket)
    
    # Initialize player if not exists
    if player_name not in connected_players:
        connected_players[player_name] = PlayerInfo(
            name=player_name,
            connected=True,
            last_update=datetime.now()
        )
    else:
        connected_players[player_name].connected = True
        connected_players[player_name].last_update = datetime.now()
    
    print(f"🎮 Player '{player_name}' connected to web app")
    
    try:
        while True:
            # Wait for data from client
            data = await websocket.receive_text()
            gyro_data = json.loads(data)
            
            # Validate and store gyroscope data
            gyro_obj = GyroscopeData(**gyro_data)
            connected_players[player_name].gyroscope_data = gyro_obj
            connected_players[player_name].last_update = datetime.now()
            
            # Broadcast to all web clients watching this player
            await broadcast_to_web_clients(player_name, gyro_obj)
            
    except WebSocketDisconnect:
        # Handle disconnection
        if player_name in active_connections:
            active_connections[player_name].remove(websocket)
            if not active_connections[player_name]:
                del active_connections[player_name]
                if player_name in connected_players:
                    connected_players[player_name].connected = False
        
        print(f"🎮 Player '{player_name}' disconnected from web app")

@app.websocket("/ws/web/{player_name}")
async def web_client_websocket(websocket: WebSocket, player_name: str):
    """WebSocket endpoint for web clients to receive real-time data"""
    await websocket.accept()
    
    # Add to web client connections
    if f"web_{player_name}" not in active_connections:
        active_connections[f"web_{player_name}"] = []
    active_connections[f"web_{player_name}"].append(websocket)
    
    print(f"🎮 Web client connected to watch player '{player_name}'")
    
    try:
        # Send current data if available
        if player_name in connected_players and connected_players[player_name].gyroscope_data:
            current_data = connected_players[player_name].gyroscope_data
            await websocket.send_text(json.dumps({
                "type": "gyroscope_data",
                "data": current_data.dict()
            }))
        
        # Keep connection alive
        while True:
            await websocket.receive_text()
            
    except WebSocketDisconnect:
        if f"web_{player_name}" in active_connections:
            active_connections[f"web_{player_name}"].remove(websocket)
            if not active_connections[f"web_{player_name}"]:
                del active_connections[f"web_{player_name}"]
        
        print(f"🎮 Web client disconnected from player '{player_name}'")

async def broadcast_to_web_clients(player_name: str, gyro_data: GyroscopeData):
    """Broadcast gyroscope data to all web clients watching this player"""
    web_key = f"web_{player_name}"
    if web_key in active_connections:
        message = json.dumps({
            "type": "gyroscope_data",
            "data": gyro_data.dict()
        })
        
        # Send to all web clients
        disconnected_clients = []
        for websocket in active_connections[web_key]:
            try:
                await websocket.send_text(message)
            except:
                disconnected_clients.append(websocket)
        
        # Remove disconnected clients
        for websocket in disconnected_clients:
            active_connections[web_key].remove(websocket)

if __name__ == "__main__":
    print("🚀 Starting WII Remote Web App...")
    print("📱 Phone app should connect to: ws://localhost:8000/ws/{player_name}")
    print("🌐 Web app available at: http://localhost:8000")
    print("📚 API docs available at: http://localhost:8000/docs")
    
    uvicorn.run(app, host="0.0.0.0", port=8000) 
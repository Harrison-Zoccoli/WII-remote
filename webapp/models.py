from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class GyroscopeData(BaseModel):
    x: float
    y: float
    z: float
    timestamp: int

class PlayerInfo(BaseModel):
    name: str
    connected: bool
    last_update: datetime
    gyroscope_data: Optional[GyroscopeData] = None

class PlayerStatus(BaseModel):
    name: str
    connected: bool
    last_update: str
    has_data: bool
"""WebSocket routes for real-time updates."""

from fastapi import APIRouter, WebSocket, WebSocketException
from app.services.websocket_manager import manager
import logging

logger = logging.getLogger(__name__)

router = APIRouter(tags=["websocket"])


@router.websocket("/ws/kds")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for KDS (Kitchen Display System) real-time updates."""
    await manager.connect(websocket)
    try:
        while True:
            # Keep the connection open and handle incoming messages if needed
            data = await websocket.receive_text()
            # You can handle incoming messages from clients here if needed
            logger.debug(f"Received message from KDS: {data}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        manager.disconnect(websocket)

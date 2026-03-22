"""Routes module."""

from app.routes.menu import router as menu_router
from app.routes.orders import router as orders_router
from app.routes.websocket import router as websocket_router

__all__ = ["menu_router", "orders_router", "websocket_router"]

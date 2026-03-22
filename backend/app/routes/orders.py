"""Order routes."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import OrderCreate, OrderWithItems
from app.services.order_service import OrderService
from app.services.websocket_manager import manager

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("/list", response_model=List[OrderWithItems])
def list_orders(db: Session = Depends(get_db)):
    """Get all orders with items."""
    try:
        return OrderService.get_all_orders(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{order_id}", response_model=OrderWithItems)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Get a specific order by ID."""
    order = OrderService.get_order_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.post("/create", response_model=OrderWithItems, status_code=201)
async def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    """Create a new order."""
    try:
        new_order = OrderService.create_order(db, order)
        # Broadcast to KDS via WebSocket
        await manager.broadcast("order_created", {
            "id": new_order.id,
            "order_number": new_order.order_number,
            "status": new_order.status,
            "total_amount": new_order.total_amount,
            "notes": new_order.notes,
            "created_at": new_order.created_at.isoformat(),
            "items": [
                {
                    "id": item.id,
                    "order_id": item.order_id,
                    "menu_item_id": item.menu_item_id,
                    "name": item.name,
                    "quantity": item.quantity,
                    "price": item.price,
                }
                for item in new_order.items
            ]
        })
        return new_order
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{order_id}/status")
async def update_order_status(
    order_id: int,
    status_update: dict,
    db: Session = Depends(get_db)
):
    """Update order status."""
    try:
        status = status_update.get("status")
        if not status:
            raise HTTPException(status_code=400, detail="Status field is required")

        updated_order = OrderService.update_order_status(db, order_id, status)
        if not updated_order:
            raise HTTPException(status_code=404, detail="Order not found")

        # Broadcast update to KDS via WebSocket
        await manager.broadcast("order_updated", {
            "id": updated_order.id,
            "order_number": updated_order.order_number,
            "status": updated_order.status,
            "total_amount": updated_order.total_amount,
            "notes": updated_order.notes,
            "created_at": updated_order.created_at.isoformat(),
            "items": [
                {
                    "id": item.id,
                    "order_id": item.order_id,
                    "menu_item_id": item.menu_item_id,
                    "name": item.name,
                    "quantity": item.quantity,
                    "price": item.price,
                }
                for item in updated_order.items
            ]
        })
        return updated_order
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

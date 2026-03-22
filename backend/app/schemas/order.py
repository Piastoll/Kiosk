"""Order schemas."""

from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.order_item import OrderItemResponse


class OrderCreate(BaseModel):
    """Schema for creating an order."""

    items: List[dict] = Field(..., min_items=1)  # List of order items
    total_amount: int = Field(..., ge=0)  # Total in cents
    notes: Optional[str] = None


class OrderResponse(BaseModel):
    """Schema for order response."""

    id: int
    order_number: str
    status: str
    total_amount: int
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class OrderWithItems(BaseModel):
    """Schema for order with items."""

    id: int
    order_number: str
    status: str
    total_amount: int
    notes: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True

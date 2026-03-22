"""Order item schemas."""

from pydantic import BaseModel, Field


class OrderItemCreate(BaseModel):
    """Schema for creating an order item."""

    menu_item_id: int
    name: str = Field(..., min_length=1)
    quantity: int = Field(..., gt=0)
    price: int = Field(..., ge=0)  # Price in cents


class OrderItemResponse(BaseModel):
    """Schema for order item response."""

    id: int
    order_id: int
    menu_item_id: int
    name: str
    quantity: int
    price: int

    class Config:
        from_attributes = True

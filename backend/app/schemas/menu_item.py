"""Menu item schemas."""

from typing import Optional
from pydantic import BaseModel, Field


class MenuItemCreate(BaseModel):
    """Schema for creating a menu item."""

    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    price: int = Field(..., gt=0)  # Price in cents
    category: str = Field(..., min_length=1, max_length=100)
    image_url: Optional[str] = None
    available: bool = True


class MenuItemResponse(BaseModel):
    """Schema for menu item response."""

    id: int
    name: str
    description: Optional[str] = None
    price: int
    category: str
    image_url: Optional[str] = None
    available: bool

    class Config:
        from_attributes = True

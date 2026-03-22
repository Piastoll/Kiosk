"""Menu routes."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import MenuItemCreate, MenuItemResponse
from app.services.menu_service import MenuService

router = APIRouter(prefix="/api/menu", tags=["menu"])


@router.get("/list", response_model=List[MenuItemResponse])
def list_menu(db: Session = Depends(get_db)):
    """Get all menu items."""
    try:
        return MenuService.get_menu_items(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/create", response_model=MenuItemResponse, status_code=201)
def create_menu_item(item: MenuItemCreate, db: Session = Depends(get_db)):
    """Create a new menu item."""
    try:
        return MenuService.create_menu_item(db, item)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

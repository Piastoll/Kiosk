"""Menu service for business logic."""

from typing import List
from sqlalchemy.orm import Session
from app.models.menu_item import MenuItem
from app.schemas.menu_item import MenuItemCreate


class MenuService:
    """Service for menu operations."""

    @staticmethod
    def get_menu_items(db: Session) -> List[MenuItem]:
        """Get all menu items."""
        return db.query(MenuItem).all()

    @staticmethod
    def create_menu_item(db: Session, item: MenuItemCreate) -> MenuItem:
        """Create a new menu item."""
        db_item = MenuItem(
            name=item.name,
            description=item.description,
            price=item.price,
            category=item.category,
            image_url=item.image_url,
            available=item.available,
        )
        db.add(db_item)
        db.commit()
        db.refresh(db_item)
        return db_item

    @staticmethod
    def seed_menu_items(db: Session) -> None:
        """Seed the database with sample menu items."""
        # # Check if menu already exists
        # if db.query(MenuItem).count() > 0:
        #     return
        # Clear old menu and reseed
        db.query(MenuItem).delete()

        sample_menu = [
            MenuItem(
                name="Majtek",
                price=3500,
                category="Burgers",
                description="Mieso, warzywa, sos",
                image_url="/pics/majtek.jpg",
                available=True,
            ),
            MenuItem(
                name="Oficer",
                price=3500,
                category="Burgers",
                description="Mieso, warzywa, sos",
                image_url="/pics/majtek.jpg",
                available=True,
            ),
            MenuItem(
                name="Bosman",
                price=4000,
                category="Burgers",
                description="Mieso, ser, bekon, warzywa, sos",
                image_url="/pics/bosman.jpg",
                available=True,
            ),
            MenuItem(
                name="Fries",
                price=1300,
                category="Sides",
                description="Cudownie opalone frytunie",
                image_url="/pics/frytki.jpg",
                available=True,
            ),
            MenuItem(
                name="Piwo",
                price=1500,
                category="Drinks",
                description="Żubr",
                image_url="/pics/piwo-zubr.jpg",
                available=True,
            ),
            MenuItem(
                name="Kapitan",
                price=4500,
                category="Burgers",
                description="Special Kapitan burger",
                image_url="/pics/kapitan.jpg",
                available=True,
            ),
        ]

        db.add_all(sample_menu)
        db.commit()

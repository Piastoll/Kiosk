"""Order service for business logic."""

from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models.order import Order
from app.models.order_item import OrderItem
from app.schemas.order import OrderCreate


class OrderService:
    """Service for order operations."""

    @staticmethod
    def get_all_orders(db: Session) -> List[Order]:
        """Get all orders with items, ordered by creation date (newest first)."""
        return db.query(Order).order_by(desc(Order.created_at)).all()

    @staticmethod
    def get_order_by_id(db: Session, order_id: int) -> Optional[Order]:
        """Get a specific order by ID."""
        return db.query(Order).filter(Order.id == order_id).first()

    @staticmethod
    def generate_order_number(db: Session) -> str:
        """Generate a daily incrementing order number."""
        # Get the count of orders created today
        today_count = db.query(Order).count()
        return f"#{today_count + 1:04d}"

    @staticmethod
    def create_order(db: Session, order_data: OrderCreate) -> Order:
        """Create a new order with items."""
        try:
            # Generate order number
            order_number = OrderService.generate_order_number(db)

            # Create order
            db_order = Order(
                order_number=order_number,
                status="new",
                total_amount=order_data.total_amount,
                notes=order_data.notes,
            )
            db.add(db_order)
            db.flush()  # Flush to get the order ID

            # Create order items
            for item_data in order_data.items:
                order_item = OrderItem(
                    order_id=db_order.id,
                    menu_item_id=item_data.get("menuItemId"),
                    name=item_data.get("name"),
                    quantity=item_data.get("quantity"),
                    price=item_data.get("price"),
                )
                db.add(order_item)

            db.commit()
            db.refresh(db_order)
            return db_order
        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def update_order_status(db: Session, order_id: int, status: str) -> Optional[Order]:
        """Update order status."""
        valid_statuses = ["new", "in_progress", "ready", "completed"]
        if status not in valid_statuses:
            raise ValueError(f"Invalid status. Must be one of: {valid_statuses}")

        order = db.query(Order).filter(Order.id == order_id).first()
        if order:
            order.status = status
            db.commit()
            db.refresh(order)

        return order

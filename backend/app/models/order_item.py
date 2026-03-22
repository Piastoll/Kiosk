"""Order Item model."""

from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class OrderItem(Base):
    """Order item database model."""

    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False, index=True)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"), nullable=False)
    name = Column(String(255), nullable=False)  # Snapshot of name at time of order
    quantity = Column(Integer, nullable=False)
    price = Column(Integer, nullable=False)  # Snapshot of price at time of order

    # Relationships
    order = relationship("Order", back_populates="items")
    menu_item = relationship("MenuItem")

    def __repr__(self) -> str:
        return f"<OrderItem(id={self.id}, order_id={self.order_id}, quantity={self.quantity})>"

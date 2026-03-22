"""Menu Item model."""

from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database import Base


class MenuItem(Base):
    """Menu item database model."""

    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    price = Column(Integer, nullable=False)  # Stored in cents
    category = Column(String(100), nullable=False, index=True)
    image_url = Column(String(500), nullable=True)
    available = Column(Boolean, default=True, nullable=False)

    def __repr__(self) -> str:
        return f"<MenuItem(id={self.id}, name={self.name}, price={self.price})>"

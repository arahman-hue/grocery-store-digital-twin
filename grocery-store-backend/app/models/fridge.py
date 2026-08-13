from sqlalchemy import String, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime
from app.database import Base

class Fridge(Base):
    __tablename__ = "fridges"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    temp_threshold: Mapped[float] = mapped_column(Float, nullable=False)
    current_temp: Mapped[float] = mapped_column(Float, default=0.0)
    current_humidity: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String, default="ok")
    breach_started_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    last_updated: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    products: Mapped[list["Product"]] = relationship(back_populates="fridge")
    alerts: Mapped[list["Alert"]] = relationship(back_populates="fridge")

from datetime import datetime

from pydantic import BaseModel


class SaleCreate(BaseModel):
    product_id: int
    quantity: int


class SaleResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    total: float
    sold_at: datetime

    model_config = {
        "from_attributes": True
    }

from pydantic import BaseModel
from datetime import datetime

class FridgeCreate(BaseModel):
    name: str
    temp_threshold: float

class FridgeReading(BaseModel):
    current_temp: float
    current_humidity: float

class FridgeResponse(BaseModel):
    id: int
    name: str
    temp_threshold: float
    current_temp: float
    current_humidity: float
    status: str
    breach_started_at: datetime | None
    last_updated: datetime

    model_config = {"from_attributes": True}
class AssignProductRequest(BaseModel):
    product_id: int

class AssignCategoryRequest(BaseModel):
    category_id: int

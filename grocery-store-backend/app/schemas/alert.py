from pydantic import BaseModel
from datetime import datetime

class AlertResponse(BaseModel):
    id: int
    fridge_id: int
    fridge_name: str
    message: str
    severity: str
    resolved: bool
    created_at: datetime
    resolved_at: datetime | None

    model_config = {"from_attributes": True}

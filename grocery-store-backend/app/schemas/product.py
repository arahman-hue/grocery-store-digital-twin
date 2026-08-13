from pydantic import BaseModel


class ProductCreate(BaseModel):
    name: str
    price: float
    category_id: int
    stock: int = 0
    fridge_id: int | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    price: float
    category_id: int
    stock: int
    fridge_id: int | None = None

    model_config = {
        "from_attributes": True
    }

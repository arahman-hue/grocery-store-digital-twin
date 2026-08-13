from pydantic import BaseModel


class EmployeeCreate(BaseModel):
    name: str
    role: str
    email: str
    password: str


class EmployeeResponse(BaseModel):
    id: int
    name: str
    role: str
    email: str

    model_config = {
        "from_attributes": True
    }

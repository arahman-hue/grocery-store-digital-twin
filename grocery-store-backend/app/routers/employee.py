from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeResponse
from app.auth import hash_password, verify_password, create_access_token


router = APIRouter(
    prefix="/employees",
    tags=["Employees"]
)


class LoginRequest(BaseModel):
    email: str
    password: str


def get_db():
    with Session(engine) as session:
        yield session


@router.post("/", response_model=EmployeeResponse)
def create_employee(
    employee: EmployeeCreate,
    db: Session = Depends(get_db)
):
    new_employee = Employee(
        name=employee.name,
        role=employee.role,
        email=employee.email,
        password_hash=hash_password(employee.password)
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)

    return new_employee


@router.get("/", response_model=list[EmployeeResponse])
def get_employees(
    db: Session = Depends(get_db)
):
    return db.query(Employee).all()


@router.delete("/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    existing_employee = db.get(Employee, employee_id)

    if not existing_employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    db.delete(existing_employee)
    db.commit()

    return {"message": "Employee deleted successfully"}


@router.post("/login")
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.email == credentials.email).first()

    if not employee or not verify_password(credentials.password, employee.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": employee.email, "role": employee.role})

    return {"access_token": token, "token_type": "bearer"}

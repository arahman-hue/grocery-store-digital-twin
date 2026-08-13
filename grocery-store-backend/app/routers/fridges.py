from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.database import engine
from app.models.fridge import Fridge
from app.models.alert import Alert
from app.models.product import Product
from app.schemas.fridge import (
    FridgeCreate,
    FridgeReading,
    FridgeResponse,
    AssignProductRequest,
    AssignCategoryRequest,
)
from app.schemas.product import ProductResponse

router = APIRouter(prefix="/fridges", tags=["Fridges"])

def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=FridgeResponse)
def create_fridge(fridge: FridgeCreate, db: Session = Depends(get_db)):
    new_fridge = Fridge(
        name=fridge.name,
        temp_threshold=fridge.temp_threshold,
        current_temp=0.0,
        current_humidity=0.0,
        status="ok",
        last_updated=datetime.utcnow(),
    )
    db.add(new_fridge)
    db.commit()
    db.refresh(new_fridge)
    return new_fridge

@router.get("/", response_model=list[FridgeResponse])
def list_fridges(db: Session = Depends(get_db)):
    return db.query(Fridge).all()

@router.get("/{fridge_id}/products", response_model=list[ProductResponse])
def fridge_products(fridge_id: int, db: Session = Depends(get_db)):
    fridge = db.query(Fridge).filter(Fridge.id == fridge_id).first()
    if not fridge:
        raise HTTPException(status_code=404, detail="Fridge not found")
    return db.query(Product).filter(Product.fridge_id == fridge_id).all()

@router.patch("/{fridge_id}/reading", response_model=FridgeResponse)
def push_reading(fridge_id: int, reading: FridgeReading, db: Session = Depends(get_db)):
    fridge = db.query(Fridge).filter(Fridge.id == fridge_id).first()
    if not fridge:
        raise HTTPException(status_code=404, detail="Fridge not found")

    fridge.current_temp = reading.current_temp
    fridge.current_humidity = reading.current_humidity
    fridge.last_updated = datetime.utcnow()

    is_breach = reading.current_temp > fridge.temp_threshold

    if is_breach and fridge.status != "breach":
        fridge.status = "breach"
        fridge.breach_started_at = datetime.utcnow()
        alert = Alert(
            fridge_id=fridge.id,
            message=f"{fridge.name} exceeded threshold: {reading.current_temp}°C (limit {fridge.temp_threshold}°C)",
            severity="critical",
            resolved=False,
            created_at=datetime.utcnow(),
        )
        db.add(alert)

    elif not is_breach and fridge.status == "breach":
        fridge.status = "ok"
        fridge.breach_started_at = None
        open_alerts = db.query(Alert).filter(
            Alert.fridge_id == fridge.id,
            Alert.resolved == False,
        ).all()
        for alert in open_alerts:
            alert.resolved = True
            alert.resolved_at = datetime.utcnow()

    db.commit()
    db.refresh(fridge)
    return fridge
@router.patch("/{fridge_id}/assign-product", response_model=ProductResponse)
def assign_product(fridge_id: int, payload: AssignProductRequest, db: Session = Depends(get_db)):
    fridge = db.query(Fridge).filter(Fridge.id == fridge_id).first()
    if not fridge:
        raise HTTPException(status_code=404, detail="Fridge not found")

    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.fridge_id = fridge_id
    db.commit()
    db.refresh(product)
    return product


@router.patch("/{fridge_id}/assign-category")
def assign_category(fridge_id: int, payload: AssignCategoryRequest, db: Session = Depends(get_db)):
    fridge = db.query(Fridge).filter(Fridge.id == fridge_id).first()
    if not fridge:
        raise HTTPException(status_code=404, detail="Fridge not found")

    products = db.query(Product).filter(Product.category_id == payload.category_id).all()
    for product in products:
        product.fridge_id = fridge_id
    db.commit()

    return {"assigned_count": len(products), "fridge_id": fridge_id, "category_id": payload.category_id}

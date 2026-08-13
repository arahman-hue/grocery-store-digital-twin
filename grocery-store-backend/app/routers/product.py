from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models.product import Product
from app.models.category import Category
from app.schemas.product import ProductCreate, ProductResponse


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


def get_db():
    with Session(engine) as session:
        yield session


class RestockRequest(BaseModel):
    quantity: int


@router.post("/", response_model=ProductResponse)
def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db)
):
    category = db.get(Category, product.category_id)

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    new_product = Product(
        name=product.name,
        price=product.price,
        category_id=product.category_id,
        stock=product.stock
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product


@router.get("/", response_model=list[ProductResponse])
def get_products(
    db: Session = Depends(get_db)
):
    products = db.query(Product).all()

    return products


@router.get("/{id}", response_model=ProductResponse)
def get_product(id: int, db: Session = Depends(get_db)):
    product = db.get(Product, id)

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return product


@router.put("/{id}", response_model=ProductResponse)
def update_product(id: int, product: ProductCreate, db: Session = Depends(get_db)):
    existing_product = db.get(Product, id)

    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing_product.name = product.name
    existing_product.price = product.price
    existing_product.category_id = product.category_id
    existing_product.stock = product.stock

    db.commit()
    db.refresh(existing_product)

    return existing_product


@router.patch("/{id}/restock", response_model=ProductResponse)
def restock_product(id: int, payload: RestockRequest, db: Session = Depends(get_db)):
    product = db.get(Product, id)

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if payload.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than zero")

    product.stock += payload.quantity

    db.commit()
    db.refresh(product)

    return product


@router.delete("/{id}")
def delete_product(id: int, db: Session = Depends(get_db)):
    existing_product = db.get(Product, id)

    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db.delete(existing_product)
    db.commit()

    return {"message": "Product deleted successfully"}

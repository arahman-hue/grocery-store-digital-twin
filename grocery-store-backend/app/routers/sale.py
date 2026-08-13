from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import engine
from app.models.sale import Sale
from app.models.product import Product
from app.schemas.sale import SaleCreate, SaleResponse


router = APIRouter(
    prefix="/sales",
    tags=["Sales"]
)


def get_db():
    with Session(engine) as session:
        yield session


@router.post("/", response_model=SaleResponse)
def create_sale(
    sale: SaleCreate,
    db: Session = Depends(get_db)
):
    product = db.get(Product, sale.product_id)

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if sale.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than zero")

    if product.stock < sale.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock for this sale")

    product.stock -= sale.quantity

    new_sale = Sale(
        product_id=product.id,
        quantity=sale.quantity,
        total=product.price * sale.quantity
    )

    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)

    return SaleResponse(
        id=new_sale.id,
        product_id=product.id,
        product_name=product.name,
        quantity=new_sale.quantity,
        total=new_sale.total,
        sold_at=new_sale.sold_at
    )


@router.get("/", response_model=list[SaleResponse])
def get_sales(
    db: Session = Depends(get_db)
):
    sales = db.query(Sale).order_by(Sale.sold_at.desc()).all()

    result = []
    for s in sales:
        product = db.get(Product, s.product_id)
        result.append(SaleResponse(
            id=s.id,
            product_id=s.product_id,
            product_name=product.name if product else "Deleted product",
            quantity=s.quantity,
            total=s.total,
            sold_at=s.sold_at
        ))

    return result

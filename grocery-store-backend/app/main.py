from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import Category, Product
from app.models.fridge import Fridge
from app.models.alert import Alert

from app.routers.category import router as category_router
from app.routers.product import router as product_router
from app.routers.employee import router as employee_router
from app.routers.sale import router as sale_router
from app.routers.fridges import router as fridges_router
from app.routers.alerts import router as alerts_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(category_router)
app.include_router(product_router)
app.include_router(employee_router)
app.include_router(sale_router)
app.include_router(fridges_router)
app.include_router(alerts_router)

@app.get("/")
def home():
    return {"message": "Grocery Store Backend is running"}

from app.database import engine
from app.models.category import Category
from app.models.product import Product
from app.models.fridge import Fridge
from app.models.alert import Alert
from sqlalchemy.orm import Session

db = Session(engine)

# ---------- Categories ----------
category_names = ["Fruits", "Vegetables", "Dairy", "Bakery", "Beverages", "Snacks", "Frozen"]
categories = {}

for name in category_names:
    existing = db.query(Category).filter(Category.name == name).first()
    if existing:
        categories[name] = existing
    else:
        new_category = Category(name=name)
        db.add(new_category)
        db.commit()
        db.refresh(new_category)
        categories[name] = new_category

print("Categories ready:", list(categories.keys()))

# ---------- Fridges ----------
# Reuses fridges you already created (Dairy Fridge, Vegetable Fridge).
# If you want this script to also create them when missing, let me know.
fridges = db.query(Fridge).all()
fridge_by_name = {f.name.lower(): f for f in fridges}

dairy_fridge = fridge_by_name.get("dairy fridge")
veg_fridge = fridge_by_name.get("vegetable fridge")

# ---------- Products ----------
# (name, price, category, stock, fridge)
products_to_add = [
    ("Apple", 120, "Fruits", 40, None),
    ("Banana", 40, "Fruits", 60, None),
    ("Orange", 90, "Fruits", 35, None),
    ("Tomato", 30, "Vegetables", 8, veg_fridge),
    ("Spinach", 25, "Vegetables", 15, veg_fridge),
    ("Carrot", 35, "Vegetables", 50, veg_fridge),
    ("Milk", 60, "Dairy", 20, dairy_fridge),
    ("Cheese", 250, "Dairy", 12, dairy_fridge),
    ("Butter", 180, "Dairy", 18, dairy_fridge),
    ("Yogurt", 45, "Dairy", 30, dairy_fridge),
    ("Bread", 55, "Bakery", 25, None),
    ("Croissant", 70, "Bakery", 10, None),
    ("Orange Juice", 110, "Beverages", 22, None),
    ("Cola", 45, "Beverages", 80, None),
    ("Potato Chips", 35, "Snacks", 65, None),
    ("Chocolate Bar", 60, "Snacks", 40, None),
    ("Frozen Peas", 75, "Frozen", 5, None),
    ("Ice Cream", 150, "Frozen", 3, None),
]

added_count = 0
for name, price, category_name, stock, fridge in products_to_add:
    existing = db.query(Product).filter(Product.name == name).first()
    if existing:
        continue
    new_product = Product(
        name=name,
        price=price,
        category_id=categories[category_name].id,
        stock=stock,
        fridge_id=fridge.id if fridge else None,
    )
    db.add(new_product)
    added_count += 1

db.commit()
print(f"Added {added_count} new products.")
db.close()

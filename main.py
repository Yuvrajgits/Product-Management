from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import database_models
from model import Product, ProductCreate
from database import session , engine
from database_models import Base
from sqlalchemy.orm import Session
app = FastAPI()

@app.on_event("startup")
def startup_event():
    init_db()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database_models.Base.metadata.create_all(bind=engine)

@app.get("/")
def greet():
    return "Hello, World!"

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()


def init_db():
    db = session()
    try:
        count = db.query(database_models.Product).count()
        # db connection
        #query
        if count == 0:
            initial_products = [
                {"id": 1, "name": "Product A", "description": "Description A", "price": 10.0, "quantity": 5},
                {"id": 2, "name": "Product B", "description": "Description B", "price": 20.0, "quantity": 3},
                {"id": 3, "name": "Product C", "description": "Description C", "price": 30.0, "quantity": 7}
            ]
            for product in initial_products:
                db.add(database_models.Product(**product))
        db.commit()
    except Exception as e:
        print(f"Error initializing DB: {e}")
        db.rollback()
    finally:
        db.close()

@app.get("/products")
def get_products(db: Session = Depends(get_db)):
    return db.query(database_models.Product).all()

@app.get("/products/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if db_product:
        return db_product
    return {"error": "Product not found"}

@app.post("/products")
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    try:
        new_product = database_models.Product(**product.model_dump())
        db.add(new_product)
        db.commit()
        db.refresh(new_product)
        return new_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"DB error: {e}")

@app.put("/products/{product_id}")
def update_product(product_id: int, updated_product: ProductCreate, db: Session = Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if not db_product:
        return {"error": "Product not found"}
    try:
        db.query(database_models.Product).filter(database_models.Product.id == product_id).update(updated_product.model_dump())
        db.commit()
        db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"DB error: {e}")

@app.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if db_product:
        try:
            db.delete(db_product)
            db.commit()
            return {"message": "Product deleted successfully"}
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=500, detail=f"DB error: {e}")
    return {"error": "Product not found"}
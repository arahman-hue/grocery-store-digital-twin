from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import engine
from app.models.alert import Alert
from app.models.fridge import Fridge
from app.schemas.alert import AlertResponse

router = APIRouter(prefix="/alerts", tags=["Alerts"])

def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[AlertResponse])
def list_alerts(db: Session = Depends(get_db)):
    rows = (
        db.query(Alert, Fridge.name)
        .join(Fridge, Alert.fridge_id == Fridge.id)
        .order_by(Alert.created_at.desc())
        .all()
    )
    return [
        {
            "id": alert.id,
            "fridge_id": alert.fridge_id,
            "fridge_name": fridge_name,
            "message": alert.message,
            "severity": alert.severity,
            "resolved": alert.resolved,
            "created_at": alert.created_at,
            "resolved_at": alert.resolved_at,
        }
        for alert, fridge_name in rows
    ]

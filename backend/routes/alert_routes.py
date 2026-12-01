from fastapi import APIRouter, HTTPException
from typing import Optional
from services.firestore_service import firestore_service

router = APIRouter(prefix="/alerts", tags=["Early Warning Alerts"])

@router.post("")
def create_alert(payload: dict):
    student_id = payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=400, detail="student_id is required")

    alert = firestore_service.create_alert(payload)
    return {"message": "Early warning alert created", "alert": alert}

@router.get("")
def list_alerts(student_id: Optional[str] = None, status: Optional[str] = None):
    alerts = firestore_service.list_alerts(student_id, status)
    return {"alerts": alerts, "total": len(alerts)}

@router.put("/{alert_id}/resolve")
def resolve_alert(alert_id: str):
    success = firestore_service.update_alert_status(alert_id, "Resolved")
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"message": "Alert resolved successfully", "alert_id": alert_id}

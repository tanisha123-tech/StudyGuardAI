from fastapi import APIRouter, HTTPException
from typing import Optional
from services.firestore_service import firestore_service

router = APIRouter(prefix="/interventions", tags=["Intervention Plans"])

@router.post("")
def create_intervention(payload: dict):
    student_id = payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=400, detail="student_id is required")

    intervention = firestore_service.create_intervention(payload)
    return {"message": "Intervention plan initialized", "intervention": intervention}

@router.get("")
def list_interventions(student_id: Optional[str] = None):
    interventions = firestore_service.list_interventions(student_id)
    return {"interventions": interventions, "total": len(interventions)}

@router.get("/{student_id}")
def get_student_interventions(student_id: str):
    interventions = firestore_service.list_interventions(student_id)
    return {"student_id": student_id, "interventions": interventions, "total": len(interventions)}

@router.put("/{intervention_id}")
def update_intervention(intervention_id: str, updates: dict):
    updated = firestore_service.update_intervention(intervention_id, updates)
    if not updated:
        raise HTTPException(status_code=404, detail="Intervention plan not found")
    return {"message": "Intervention plan updated", "intervention": updated}

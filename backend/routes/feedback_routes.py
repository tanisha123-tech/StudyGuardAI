from fastapi import APIRouter, HTTPException
from typing import Optional
from services.firestore_service import firestore_service

router = APIRouter(prefix="/feedback", tags=["Faculty Feedback"])

@router.post("")
def create_feedback(payload: dict):
    student_id = payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=400, detail="student_id is required")

    feedback = firestore_service.create_feedback(payload)
    return {"message": "Feedback submitted successfully", "feedback": feedback}

@router.get("")
def list_feedback(student_id: Optional[str] = None):
    items = firestore_service.list_feedback(student_id)
    return {"feedback": items, "total": len(items)}

@router.get("/{student_id}")
def get_student_feedback(student_id: str):
    items = firestore_service.list_feedback(student_id)
    return {"student_id": student_id, "feedback": items, "total": len(items)}

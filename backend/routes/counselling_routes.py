from fastapi import APIRouter, HTTPException
from typing import Optional
from services.firestore_service import firestore_service

router = APIRouter(prefix="/counselling", tags=["Counselling Management"])

@router.post("")
def create_counselling_session(payload: dict):
    student_id = payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=400, detail="student_id is required")

    session = firestore_service.create_counselling_session(payload)
    return {"message": "Counselling session recorded", "session": session}

@router.get("")
def list_counselling_sessions(student_id: Optional[str] = None):
    sessions = firestore_service.list_counselling_sessions(student_id)
    return {"sessions": sessions, "total": len(sessions)}

@router.get("/{student_id}")
def get_student_counselling(student_id: str):
    sessions = firestore_service.list_counselling_sessions(student_id)
    return {"student_id": student_id, "sessions": sessions, "total": len(sessions)}

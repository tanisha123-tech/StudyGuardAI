from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from services.firestore_service import firestore_service
from services.behavior_service import analyze_behavior

router = APIRouter(prefix="/students", tags=["Students"])

@router.post("")
def create_student(payload: dict):
    student_id = payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=400, detail="student_id is required")
    student = firestore_service.create_or_update_student(student_id, payload)
    return {"message": "Student created successfully", "student": student}

@router.get("")
def list_students(
    search: Optional[str] = Query(None, description="Search by name, ID or email"),
    risk: Optional[str] = Query(None, description="Filter by risk category: High, Moderate, Low"),
    department: Optional[str] = Query(None, description="Filter by department")
):
    students = firestore_service.list_students()

    # In-memory filtering for flexible queries
    filtered = []
    for s in students:
        if search:
            q = search.lower()
            name_match = q in str(s.get("name", "")).lower()
            id_match = q in str(s.get("student_id", "")).lower()
            email_match = q in str(s.get("email", "")).lower()
            if not (name_match or id_match or email_match):
                continue

        if risk:
            r_str = str(s.get("current_risk_level", "")).lower()
            if risk.lower() not in r_str:
                continue

        if department:
            d_str = str(s.get("department", "")).lower()
            if department.lower() not in d_str:
                continue

        filtered.append(s)

    return {"students": filtered, "total": len(filtered)}

@router.get("/{student_id}")
def get_student_profile(student_id: str):
    student = firestore_service.get_student(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    predictions = firestore_service.get_student_predictions(student_id)
    behavior = firestore_service.get_behavioral_data(student_id)
    counselling = firestore_service.list_counselling_sessions(student_id)
    interventions = firestore_service.list_interventions(student_id)
    feedback = firestore_service.list_feedback(student_id)
    alerts = firestore_service.list_alerts(student_id=student_id)

    # Compile comprehensive 360-degree profile
    profile = {
        "student": student,
        "behavioral_profile": behavior or analyze_behavior(student.get("behavioral_data", {})),
        "latest_prediction": predictions[0] if predictions else None,
        "prediction_history": predictions,
        "counselling_sessions": counselling,
        "interventions": interventions,
        "feedback": feedback,
        "alerts": alerts
    }

    return profile

@router.put("/{student_id}")
def update_student(student_id: str, updates: dict):
    student = firestore_service.get_student(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    updated = firestore_service.create_or_update_student(student_id, updates)
    return {"message": "Student updated successfully", "student": updated}

@router.get("/{student_id}/behavior")
def get_student_behavior(student_id: str):
    student = firestore_service.get_student(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    raw_beh = firestore_service.get_behavioral_data(student_id)
    if not raw_beh:
        raw_beh = student.get("behavioral_data", {})

    analysis = analyze_behavior(raw_beh)
    return {"student_id": student_id, "behavior_analysis": analysis}

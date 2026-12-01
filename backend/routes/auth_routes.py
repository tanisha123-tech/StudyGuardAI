from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional
from services.firestore_service import firestore_service
from services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "Student"  # "Student", "Faculty", "Admin"
    student_id: Optional[str] = None
    department: Optional[str] = "Computer Science"

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register")
def register(req: RegisterRequest):
    normalized_email = req.email.strip().lower()
    if "@" not in normalized_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Valid email required"
        )
    existing = firestore_service.get_user_by_email(normalized_email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    pwd_hash = hash_password(req.password)
    user_data = {
        "email": normalized_email,
        "name": req.name,
        "password_hash": pwd_hash,
        "role": req.role.capitalize(),
        "student_id": req.student_id or (f"STU-{normalized_email.split('@')[0].upper()}" if req.role.lower() == "student" else None),
        "department": req.department
    }

    user = firestore_service.create_user(user_data)
    
    # If registering as a student, ensure student profile exists
    if user["role"] == "Student" and user.get("student_id"):
        firestore_service.create_or_update_student(user["student_id"], {
            "name": user["name"],
            "email": user["email"],
            "department": user.get("department", "Computer Science"),
            "current_risk_level": "Unassessed",
            "current_risk_probability": 0.0
        })

    token = create_access_token({
        "uid": user["uid"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "student_id": user.get("student_id")
    })

    safe_user = {k: v for k, v in user.items() if k != "password_hash"}
    return {
        "token": token,
        "user": safe_user,
        "message": "Registration successful"
    }

@router.post("/login")
def login(req: LoginRequest):
    normalized_email = req.email.strip().lower()
    user = firestore_service.get_user_by_email(normalized_email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(req.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = create_access_token({
        "uid": user["uid"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "student_id": user.get("student_id")
    })

    safe_user = {k: v for k, v in user.items() if k != "password_hash"}
    return {
        "token": token,
        "user": safe_user,
        "message": "Login successful"
    }

@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    user = firestore_service.get_user_by_id(current_user["uid"])
    if not user:
        return current_user
    safe_user = {k: v for k, v in user.items() if k != "password_hash"}
    return safe_user

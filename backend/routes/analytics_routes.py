import json
import pandas as pd
from pathlib import Path
from fastapi import APIRouter
from services.analytics_service import compute_analytics
from services.firestore_service import firestore_service
from services.ml_service import ml_service
from services.shap_service import shap_service
from services.behavior_service import analyze_behavior
from services.recommendation_service import generate_recommendations
from services.auth_service import hash_password
from config import BASE_DIR, METADATA_PATH, EVALUATION_PATH

router = APIRouter(tags=["Analytics & Seed"])

@router.get("/analytics")
def get_analytics():
    return compute_analytics()

@router.get("/reports")
def get_reports():
    analytics = compute_analytics()
    model_eval = {}
    if EVALUATION_PATH.exists():
        with open(EVALUATION_PATH, "r") as f:
            model_eval = json.load(f)

    return {
        "title": "StudyGuard AI - Student Dropout & Intervention Comprehensive Report",
        "generated_date": "2026-09-10",
        "analytics_summary": analytics,
        "model_performance": model_eval.get("XGBoost", {}),
        "methodology": {
            "model": "XGBoost Classifier with multimodal academic & behavioral feature engineering",
            "explainability": "SHAP (SHapley Additive exPlanations) TreeExplainer",
            "dataset_sources": [
                "Polytechnic Institute of Portalegre Academic Success Dataset (UCI/Kaggle)",
                "Kalboard 360 LMS Behavioral Telemetry Dataset (xAPI-Edu-Data, UCI/Kaggle)"
            ],
            "fusion_technique": "Observable academic tier matching without target leakage"
        }
    }

@router.post("/seed")
def seed_database():
    """
    Seeds representative student profiles, predictions, counselling sessions,
    and interventions into Firestore for immediate exploration and testing.
    """
    # 1. Seed demo accounts
    demo_users = [
        {
            "uid": "usr_faculty_01",
            "email": "faculty@studyguard.edu",
            "name": "Dr. Sarah Jenkins",
            "role": "Faculty",
            "department": "Computer Science & Engineering",
            "password_hash": hash_password("faculty123")
        },
        {
            "uid": "usr_admin_01",
            "email": "admin@studyguard.edu",
            "name": "Prof. David Vance",
            "role": "Admin",
            "department": "Dean of Academic Affairs",
            "password_hash": hash_password("admin123")
        },
        {
            "uid": "usr_student_01",
            "email": "alex.morgan@studyguard.edu",
            "name": "Alex Morgan",
            "role": "Student",
            "student_id": "STU-1001",
            "department": "Computer Science",
            "password_hash": hash_password("student123")
        }
    ]
    for u in demo_users:
        if not firestore_service.get_user_by_email(u["email"]):
            firestore_service.create_user(u)

    # 2. Seed student cohort
    students_data = [
        {
            "student_id": "STU-1001",
            "name": "Alex Morgan",
            "email": "alex.morgan@studyguard.edu",
            "department": "Computer Science",
            "semester": 2,
            "Curricular units 1st sem (enrolled)": 6,
            "Curricular units 1st sem (approved)": 2,
            "Curricular units 1st sem (grade)": 8.5,
            "Curricular units 2nd sem (enrolled)": 6,
            "Curricular units 2nd sem (approved)": 1,
            "Curricular units 2nd sem (grade)": 7.0,
            "Tuition fees up to date": 0,
            "Debtor": 1,
            "Scholarship holder": 0,
            "Age at enrollment": 21,
            "raisedhands": 12,
            "VisITedResources": 18,
            "AnnouncementsView": 8,
            "Discussion": 10,
            "StudentAbsenceDays": "Above-7"
        },
        {
            "student_id": "STU-1002",
            "name": "Elena Rostova",
            "email": "elena.rostova@studyguard.edu",
            "department": "Software Engineering",
            "semester": 2,
            "Curricular units 1st sem (enrolled)": 6,
            "Curricular units 1st sem (approved)": 6,
            "Curricular units 1st sem (grade)": 15.5,
            "Curricular units 2nd sem (enrolled)": 6,
            "Curricular units 2nd sem (approved)": 6,
            "Curricular units 2nd sem (grade)": 16.0,
            "Tuition fees up to date": 1,
            "Debtor": 0,
            "Scholarship holder": 1,
            "Age at enrollment": 19,
            "raisedhands": 85,
            "VisITedResources": 92,
            "AnnouncementsView": 70,
            "Discussion": 65,
            "StudentAbsenceDays": "Under-7"
        },
        {
            "student_id": "STU-1003",
            "name": "Carlos Gomez",
            "email": "carlos.gomez@studyguard.edu",
            "department": "Information Systems",
            "semester": 2,
            "Curricular units 1st sem (enrolled)": 6,
            "Curricular units 1st sem (approved)": 4,
            "Curricular units 1st sem (grade)": 11.5,
            "Curricular units 2nd sem (enrolled)": 6,
            "Curricular units 2nd sem (approved)": 3,
            "Curricular units 2nd sem (grade)": 10.5,
            "Tuition fees up to date": 1,
            "Debtor": 0,
            "Scholarship holder": 0,
            "Age at enrollment": 22,
            "raisedhands": 45,
            "VisITedResources": 55,
            "AnnouncementsView": 35,
            "Discussion": 30,
            "StudentAbsenceDays": "Under-7"
        },
        {
            "student_id": "STU-1004",
            "name": "Priya Sharma",
            "email": "priya.sharma@studyguard.edu",
            "department": "Data Science",
            "semester": 2,
            "Curricular units 1st sem (enrolled)": 6,
            "Curricular units 1st sem (approved)": 1,
            "Curricular units 1st sem (grade)": 6.0,
            "Curricular units 2nd sem (enrolled)": 6,
            "Curricular units 2nd sem (approved)": 0,
            "Curricular units 2nd sem (grade)": 4.5,
            "Tuition fees up to date": 1,
            "Debtor": 0,
            "Scholarship holder": 0,
            "Age at enrollment": 24,
            "raisedhands": 8,
            "VisITedResources": 10,
            "AnnouncementsView": 5,
            "Discussion": 2,
            "StudentAbsenceDays": "Above-7"
        },
        {
            "student_id": "STU-1005",
            "name": "Liam Johnson",
            "email": "liam.johnson@studyguard.edu",
            "department": "Computer Science",
            "semester": 2,
            "Curricular units 1st sem (enrolled)": 6,
            "Curricular units 1st sem (approved)": 5,
            "Curricular units 1st sem (grade)": 13.0,
            "Curricular units 2nd sem (enrolled)": 6,
            "Curricular units 2nd sem (approved)": 5,
            "Curricular units 2nd sem (grade)": 12.8,
            "Tuition fees up to date": 1,
            "Debtor": 0,
            "Scholarship holder": 0,
            "Age at enrollment": 20,
            "raisedhands": 60,
            "VisITedResources": 68,
            "AnnouncementsView": 50,
            "Discussion": 48,
            "StudentAbsenceDays": "Under-7"
        }
    ]

    seeded_students = []
    for s_info in students_data:
        sid = s_info["student_id"]
        # Run prediction pipeline
        ml_res = ml_service.predict(s_info)
        shap_res = shap_service.explain_prediction(ml_res["input_df"])
        beh_res = analyze_behavior(s_info)
        rec_res = generate_recommendations(s_info, ml_res, shap_res)

        pred_rec = {
            "prediction_id": f"seed_pred_{sid}",
            "student_id": sid,
            "student_name": s_info["name"],
            "prediction": ml_res["prediction"],
            "risk_level": ml_res["risk_level"],
            "risk_category": ml_res["risk_category"],
            "risk_probability": ml_res["risk_probability"],
            "risk_percentage": ml_res["risk_percentage"],
            "academic_features": {
                "enrolled_1": s_info["Curricular units 1st sem (enrolled)"],
                "approved_1": s_info["Curricular units 1st sem (approved)"],
                "grade_1": s_info["Curricular units 1st sem (grade)"],
                "enrolled_2": s_info["Curricular units 2nd sem (enrolled)"],
                "approved_2": s_info["Curricular units 2nd sem (approved)"],
                "grade_2": s_info["Curricular units 2nd sem (grade)"],
                "tuition_fees_up_to_date": s_info["Tuition fees up to date"],
                "debtor": s_info["Debtor"],
                "scholarship_holder": s_info["Scholarship holder"]
            },
            "behavioral_features": beh_res,
            "important_factors": shap_res.get("top_factors", []),
            "shap_explanation": shap_res,
            "recommendations": rec_res,
            "alert_status": "Active" if rec_res.get("alert_required") else "None",
            "model_version": "2.0.0-XGBoost",
            "timestamp": "2026-09-08T10:00:00Z"
        }
        firestore_service.save_prediction(pred_rec)

        firestore_service.create_or_update_student(sid, {
            "name": s_info["name"],
            "email": s_info["email"],
            "department": s_info["department"],
            "semester": s_info["semester"],
            "current_risk_level": ml_res["risk_level"],
            "current_risk_probability": ml_res["risk_probability"],
            "academic_data": pred_rec["academic_features"],
            "behavioral_data": beh_res
        })
        firestore_service.save_behavioral_data(sid, beh_res)

        if rec_res.get("alert_required"):
            firestore_service.create_alert({
                "alert_id": f"alert_{sid}",
                "student_id": sid,
                "student_name": s_info["name"],
                "risk_level": ml_res["risk_level"],
                "risk_probability": ml_res["risk_probability"],
                "primary_factors": [f["display_name"] for f in shap_res.get("risk_increasing_factors", [])[:3]],
                "recommended_action": rec_res.get("counsellor_actions", [{}])[0].get("title", "Schedule Counselling Session"),
                "status": "Active",
                "created_at": "2026-09-08T10:30:00Z"
            })

        seeded_students.append(sid)

    # 3. Seed counselling sessions
    firestore_service.create_counselling_session({
        "session_id": "couns_1001",
        "student_id": "STU-1001",
        "student_name": "Alex Morgan",
        "counsellor_name": "Dr. Sarah Jenkins",
        "date": "2026-09-08",
        "session_type": "Academic & Behavioral Support",
        "identified_concern": "Severe decline in 2nd semester approved credits and chronic absenteeism.",
        "discussion_notes": "Alex reported balancing full-time night shift work with daytime lectures, leading to fatigue and missed classes.",
        "recommended_actions": "Transition to daytime/evening balance plan; weekly peer mentoring in Computer Architecture.",
        "goals": "Attend 90% of lectures in the coming month; complete unit recovery assignments.",
        "follow_up_date": "2026-09-22",
        "status": "Completed"
    })

    # 4. Seed interventions
    firestore_service.create_intervention({
        "intervention_id": "intv_1001",
        "student_id": "STU-1001",
        "student_name": "Alex Morgan",
        "problem": "Low curricular unit completion and elevated absenteeism",
        "goal": "Raise credit completion to 75% and LMS usage to >50 accesses/month",
        "action": "Weekly 1-on-1 academic mentoring + flexible LMS coursework access",
        "follow_up": "2 weeks",
        "status": "In Progress",
        "progress": 40,
        "milestones": [
            {"title": "Initial Advising & Schedule Restructuring", "completed": True},
            {"title": "Mid-Term Review & Attendance Audit", "completed": False},
            {"title": "End-of-Term Reassessment", "completed": False}
        ]
    })

    # 5. Seed feedback
    firestore_service.create_feedback({
        "feedback_id": "fb_1001",
        "student_id": "STU-1001",
        "faculty_name": "Dr. Sarah Jenkins",
        "message": "Alex showed noticeable improvement in attendance this past week. Please continue accessing the online lecture summaries regularly.",
        "category": "Academic Progress",
        "timestamp": "2026-09-09T14:30:00Z",
        "status": "Active"
    })

    # 6. Seed a 2nd Longitudinal Reassessment prediction for STU-1001 to demonstrate risk delta!
    # Reassessment after intervention: improved attendance, higher LMS visits!
    reassessment_payload = students_data[0].copy()
    reassessment_payload["raisedhands"] = 40
    reassessment_payload["VisITedResources"] = 55
    reassessment_payload["Discussion"] = 35
    reassessment_payload["StudentAbsenceDays"] = "Under-7"
    reassessment_payload["Curricular units 2nd sem (approved)"] = 3
    reassessment_payload["Curricular units 2nd sem (grade)"] = 11.0

    ml_re = ml_service.predict(reassessment_payload)
    shap_re = shap_service.explain_prediction(ml_re["input_df"])
    beh_re = analyze_behavior(reassessment_payload)
    rec_re = generate_recommendations(reassessment_payload, ml_re, shap_re)

    reassessment_record = {
        "prediction_id": "seed_pred_STU-1001_reassess",
        "student_id": "STU-1001",
        "student_name": "Alex Morgan",
        "prediction": ml_re["prediction"],
        "risk_level": ml_re["risk_level"],
        "risk_category": ml_re["risk_category"],
        "risk_probability": ml_re["risk_probability"],
        "risk_percentage": ml_re["risk_percentage"],
        "academic_features": {
            "enrolled_1": 6, "approved_1": 2, "grade_1": 8.5,
            "enrolled_2": 6, "approved_2": 3, "grade_2": 11.0,
            "tuition_fees_up_to_date": 0, "debtor": 1, "scholarship_holder": 0
        },
        "behavioral_features": beh_re,
        "important_factors": shap_re.get("top_factors", []),
        "shap_explanation": shap_re,
        "recommendations": rec_re,
        "alert_status": "Monitored",
        "model_version": "2.0.0-XGBoost",
        "timestamp": "2026-09-10T08:00:00Z"
    }
    firestore_service.save_prediction(reassessment_record)

    return {
        "message": "Database seeded with demo users, student cohort, interventions, and reassessment records successfully",
        "students": seeded_students,
        "demo_accounts": [
            {"role": "Faculty", "email": "faculty@studyguard.edu", "password": "faculty123"},
            {"role": "Admin", "email": "admin@studyguard.edu", "password": "admin123"},
            {"role": "Student", "email": "alex.morgan@studyguard.edu", "password": "student123"}
        ]
    }

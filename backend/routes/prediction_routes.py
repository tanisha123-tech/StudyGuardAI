import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from services.ml_service import ml_service
from services.shap_service import shap_service
from services.behavior_service import analyze_behavior
from services.recommendation_service import generate_recommendations
from services.firestore_service import firestore_service

router = APIRouter(tags=["Prediction & SHAP"])

@router.post("/predict")
def predict_student_risk(payload: dict):
    try:
        student_id = payload.get("student_id", f"STU-{uuid.uuid4().hex[:6].upper()}")
        student_name = payload.get("student_name", payload.get("name", f"Student {student_id}"))

        # 1. ML Prediction
        ml_res = ml_service.predict(payload)
        input_df = ml_res["input_df"]

        # 2. Real SHAP TreeExplainer
        shap_res = shap_service.explain_prediction(input_df)

        # 3. Behavioral Profile
        behavior_res = analyze_behavior(payload)

        # 4. Recommendation & Early Warning Engine
        rec_res = generate_recommendations(payload, ml_res, shap_res)

        # 5. Build Comprehensive Prediction Record
        prediction_id = f"pred_{uuid.uuid4().hex[:12]}"
        timestamp = datetime.now(timezone.utc).isoformat()

        record = {
            "prediction_id": prediction_id,
            "student_id": student_id,
            "student_name": student_name,
            "prediction": ml_res["prediction"],
            "risk_level": ml_res["risk_level"],
            "risk_category": ml_res["risk_category"],
            "risk_probability": ml_res["risk_probability"],
            "risk_percentage": ml_res["risk_percentage"],
            "academic_features": {
                "enrolled_1": payload.get("Curricular units 1st sem (enrolled)", 6),
                "approved_1": payload.get("Curricular units 1st sem (approved)", 5),
                "grade_1": payload.get("Curricular units 1st sem (grade)", 13.0),
                "enrolled_2": payload.get("Curricular units 2nd sem (enrolled)", 6),
                "approved_2": payload.get("Curricular units 2nd sem (approved)", 5),
                "grade_2": payload.get("Curricular units 2nd sem (grade)", 13.0),
                "tuition_fees_up_to_date": payload.get("Tuition fees up to date", 1),
                "debtor": payload.get("Debtor", 0),
                "scholarship_holder": payload.get("Scholarship holder", 0)
            },
            "behavioral_features": {
                "raisedhands": behavior_res["raisedhands"],
                "VisITedResources": behavior_res["VisITedResources"],
                "AnnouncementsView": behavior_res["AnnouncementsView"],
                "Discussion": behavior_res["Discussion"],
                "StudentAbsenceDays": behavior_res["StudentAbsenceDays"],
                "engagement_score": behavior_res["engagement_score"],
                "behavior_risk_score": behavior_res["behavior_risk_score"],
                "behavior_risk_level": behavior_res["behavior_risk_level"]
            },
            "important_factors": shap_res.get("top_factors", []),
            "shap_explanation": shap_res,
            "recommendations": rec_res,
            "alert_status": "Active" if rec_res.get("alert_required") else "None",
            "model_version": "2.0.0-XGBoost",
            "timestamp": timestamp
        }

        # 6. Save to Firestore (Immutable prediction_history)
        saved_record = firestore_service.save_prediction(record)

        # 7. Also update Student & Behavioral store
        firestore_service.create_or_update_student(student_id, {
            "name": student_name,
            "current_risk_level": ml_res["risk_level"],
            "current_risk_probability": ml_res["risk_probability"],
            "last_prediction_id": prediction_id,
            "last_predicted_at": timestamp,
            "academic_data": record["academic_features"],
            "behavioral_data": record["behavioral_features"]
        })

        firestore_service.save_behavioral_data(student_id, behavior_res)

        # 8. If alert required, store in alerts collection
        if rec_res.get("alert_required"):
            firestore_service.create_alert({
                "student_id": student_id,
                "student_name": student_name,
                "risk_level": ml_res["risk_level"],
                "risk_probability": ml_res["risk_probability"],
                "primary_factors": [f["display_name"] for f in shap_res.get("risk_increasing_factors", [])[:3]],
                "recommended_action": rec_res.get("counsellor_actions", [{}])[0].get("title", "Schedule Counselling Session"),
                "status": "Active"
            })

        return saved_record

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@router.get("/students/{student_id}/predictions")
def get_student_prediction_history(student_id: str):
    history = firestore_service.get_student_predictions(student_id)
    return {"student_id": student_id, "predictions": history, "total": len(history)}


@router.get("/prediction-history")
def get_all_prediction_history(limit: int = 100):
    history = firestore_service.list_all_predictions(limit=limit)
    return {"predictions": history, "total": len(history)}


@router.get("/predictions/{prediction_id}")
def get_prediction_detail(prediction_id: str):
    record = firestore_service.get_prediction_by_id(prediction_id)
    if not record:
        raise HTTPException(status_code=404, detail="Prediction record not found")
    return record

import json
import joblib
import numpy as np
import pandas as pd
from config import MODEL_PATH, FEATURE_PATH, METADATA_PATH
from services.behavior_service import analyze_behavior

class MLService:
    def __init__(self):
        self.model = None
        self.feature_names = []
        self.metadata = {}
        self.load_model()

    def load_model(self):
        try:
            if MODEL_PATH.exists():
                self.model = joblib.load(MODEL_PATH)
                print(f"[MLService] Loaded champion model from {MODEL_PATH}")
            if FEATURE_PATH.exists():
                self.feature_names = joblib.load(FEATURE_PATH)
                print(f"[MLService] Loaded {len(self.feature_names)} feature names from {FEATURE_PATH}")
            if METADATA_PATH.exists():
                with open(METADATA_PATH, "r") as f:
                    self.metadata = json.load(f)
        except Exception as e:
            print(f"[MLService] Error loading model artifacts: {e}")

    def preprocess_student_input(self, raw_data: dict) -> pd.DataFrame:
        """
        Prepares raw input into full feature matrix matching the 48 training features.
        """
        # 1. Behavioral preprocessing
        beh = analyze_behavior(raw_data)

        # 2. Extract academic inputs with default fallback values
        enrolled_1 = float(raw_data.get("Curricular units 1st sem (enrolled)", 6.0))
        approved_1 = float(raw_data.get("Curricular units 1st sem (approved)", 5.0))
        grade_1 = float(raw_data.get("Curricular units 1st sem (grade)", 13.0))

        enrolled_2 = float(raw_data.get("Curricular units 2nd sem (enrolled)", 6.0))
        approved_2 = float(raw_data.get("Curricular units 2nd sem (approved)", 5.0))
        grade_2 = float(raw_data.get("Curricular units 2nd sem (grade)", 13.0))

        pass_rate_1 = approved_1 / max(1.0, enrolled_1)
        pass_rate_2 = approved_2 / max(1.0, enrolled_2)
        academic_pass_ratio = float(np.clip((pass_rate_1 + pass_rate_2) / 2.0, 0.0, 1.0))
        academic_avg_grade = float(np.clip((grade_1 + grade_2) / 2.0, 0.0, 20.0))

        academic_behavioral_risk_index = float(np.clip(
            (1.0 - academic_pass_ratio) * 50.0 +
            (beh["behavior_risk_score"] * 0.35) +
            (beh["StudentAbsenceDays"] * 15.0),
            0.0, 100.0
        ))

        # 3. Assemble dictionary mapping to exact feature set
        feature_dict = {
            "Marital status": float(raw_data.get("Marital status", 1)),
            "Application mode": float(raw_data.get("Application mode", 1)),
            "Application order": float(raw_data.get("Application order", 1)),
            "Course": float(raw_data.get("Course", 10)),
            "Daytime/evening attendance": float(raw_data.get("Daytime/evening attendance", 1)),
            "Previous qualification": float(raw_data.get("Previous qualification", 1)),
            "Nacionality": float(raw_data.get("Nacionality", 1)),
            "Mother's qualification": float(raw_data.get("Mother's qualification", 13)),
            "Father's qualification": float(raw_data.get("Father's qualification", 10)),
            "Mother's occupation": float(raw_data.get("Mother's occupation", 6)),
            "Father's occupation": float(raw_data.get("Father's occupation", 10)),
            "Displaced": float(raw_data.get("Displaced", 1)),
            "Educational special needs": float(raw_data.get("Educational special needs", 0)),
            "Debtor": float(raw_data.get("Debtor", 0)),
            "Tuition fees up to date": float(raw_data.get("Tuition fees up to date", 1)),
            "Gender": float(raw_data.get("Gender", 1)),
            "Scholarship holder": float(raw_data.get("Scholarship holder", 0)),
            "Age at enrollment": float(raw_data.get("Age at enrollment", 20)),
            "International": float(raw_data.get("International", 0)),
            
            "Curricular units 1st sem (credited)": float(raw_data.get("Curricular units 1st sem (credited)", 0)),
            "Curricular units 1st sem (enrolled)": enrolled_1,
            "Curricular units 1st sem (evaluations)": float(raw_data.get("Curricular units 1st sem (evaluations)", 6)),
            "Curricular units 1st sem (approved)": approved_1,
            "Curricular units 1st sem (grade)": grade_1,
            "Curricular units 1st sem (without evaluations)": float(raw_data.get("Curricular units 1st sem (without evaluations)", 0)),

            "Curricular units 2nd sem (credited)": float(raw_data.get("Curricular units 2nd sem (credited)", 0)),
            "Curricular units 2nd sem (enrolled)": enrolled_2,
            "Curricular units 2nd sem (evaluations)": float(raw_data.get("Curricular units 2nd sem (evaluations)", 6)),
            "Curricular units 2nd sem (approved)": approved_2,
            "Curricular units 2nd sem (grade)": grade_2,
            "Curricular units 2nd sem (without evaluations)": float(raw_data.get("Curricular units 2nd sem (without evaluations)", 0)),

            "Unemployment rate": float(raw_data.get("Unemployment rate", 10.8)),
            "Inflation rate": float(raw_data.get("Inflation rate", 1.4)),
            "GDP": float(raw_data.get("GDP", 1.74)),

            # Behavioral Telemetry
            "raisedhands": beh["raisedhands"],
            "VisITedResources": beh["VisITedResources"],
            "AnnouncementsView": beh["AnnouncementsView"],
            "Discussion": beh["Discussion"],
            "StudentAbsenceDays": beh["StudentAbsenceDays"],
            "ParentAnsweringSurvey": beh["ParentAnsweringSurvey"],
            "ParentschoolSatisfaction": beh["ParentschoolSatisfaction"],
            "engagement_score": beh["engagement_score"],
            "participation_score": beh["participation_score"],
            "activity_score": beh["activity_score"],
            "behavior_risk_score": beh["behavior_risk_score"],

            # Engineered Combined Metrics
            "academic_pass_ratio": academic_pass_ratio,
            "academic_avg_grade": academic_avg_grade,
            "academic_behavioral_risk_index": academic_behavioral_risk_index
        }

        # Build DataFrame aligned with feature_names
        df = pd.DataFrame([feature_dict])
        if self.feature_names:
            df = df[self.feature_names]
        return df

    def predict(self, raw_data: dict) -> dict:
        if not self.model:
            raise RuntimeError("Dropout prediction model is not loaded.")

        df = self.preprocess_student_input(raw_data)
        prediction = int(self.model.predict(df)[0])
        probabilities = self.model.predict_proba(df)[0]
        dropout_probability = float(probabilities[1])

        # Calibrated risk level categorization
        if dropout_probability >= 0.50:
            risk_level = "High Dropout Risk"
            risk_category = "High"
        elif dropout_probability >= 0.30:
            risk_level = "Moderate Dropout Risk"
            risk_category = "Moderate"
        else:
            risk_level = "Low Dropout Risk"
            risk_category = "Low"

        return {
            "prediction": prediction,
            "risk_probability": round(dropout_probability, 4),
            "risk_percentage": round(dropout_probability * 100.0, 1),
            "risk_level": risk_level,
            "risk_category": risk_category,
            "input_df": df
        }


ml_service = MLService()

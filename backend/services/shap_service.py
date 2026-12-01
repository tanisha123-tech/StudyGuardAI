import shap
import numpy as np
import pandas as pd
from services.ml_service import ml_service

class SHAPService:
    def __init__(self):
        self.explainer = None
        self._init_explainer()

    def _init_explainer(self):
        if ml_service.model is not None:
            try:
                self.explainer = shap.TreeExplainer(ml_service.model)
                print("[SHAPService] TreeExplainer initialized successfully.")
            except Exception as e:
                print(f"[SHAPService] Error initializing TreeExplainer: {e}")

    def explain_prediction(self, input_df: pd.DataFrame) -> dict:
        if self.explainer is None:
            self._init_explainer()
        if self.explainer is None:
            return {"error": "SHAP Explainer unavailable"}

        shap_values = self.explainer.shap_values(input_df)
        base_value = float(self.explainer.expected_value)

        # Handle binary classification shapes
        if isinstance(shap_values, list) and len(shap_values) == 2:
            values = shap_values[1][0]
        elif len(shap_values.shape) == 2:
            values = shap_values[0]
        else:
            values = shap_values.flatten()

        feature_names = input_df.columns.tolist()
        feature_values = input_df.iloc[0].to_dict()

        behavioral_cols = {
            "raisedhands", "VisITedResources", "AnnouncementsView", "Discussion",
            "StudentAbsenceDays", "ParentAnsweringSurvey", "ParentschoolSatisfaction",
            "engagement_score", "participation_score", "activity_score",
            "behavior_risk_score", "academic_behavioral_risk_index"
        }

        all_factors = []
        for feat, val in zip(feature_names, values):
            val_float = float(val)
            actual_val = feature_values.get(feat, 0)
            category = "Behavioral" if feat in behavioral_cols else "Academic"
            impact = "Increases Risk" if val_float > 0 else "Reduces Risk"

            all_factors.append({
                "feature": feat,
                "display_name": self._format_feature_name(feat),
                "actual_value": round(float(actual_val), 2),
                "shap_value": round(val_float, 4),
                "abs_importance": abs(round(val_float, 4)),
                "impact": impact,
                "category": category
            })

        # Sort by absolute SHAP impact
        all_factors.sort(key=lambda x: x["abs_importance"], reverse=True)

        # Separate into categories
        risk_increasing = [f for f in all_factors if f["shap_value"] > 0][:8]
        risk_reducing = [f for f in all_factors if f["shap_value"] < 0][:8]

        academic_top = [f for f in all_factors if f["category"] == "Academic"][:6]
        behavioral_top = [f for f in all_factors if f["category"] == "Behavioral"][:6]

        # Natural language summary
        narrative = self._generate_narrative(risk_increasing, risk_reducing)

        return {
            "base_value": round(base_value, 4),
            "top_factors": all_factors[:12],
            "risk_increasing_factors": risk_increasing,
            "risk_reducing_factors": risk_reducing,
            "academic_factors": academic_top,
            "behavioral_factors": behavioral_top,
            "narrative_explanation": narrative
        }

    def _format_feature_name(self, name: str) -> str:
        friendly = {
            "Curricular units 2nd sem (approved)": "2nd Sem Approved Units",
            "Curricular units 1st sem (approved)": "1st Sem Approved Units",
            "Curricular units 2nd sem (grade)": "2nd Sem Average Grade",
            "Curricular units 1st sem (grade)": "1st Sem Average Grade",
            "Tuition fees up to date": "Tuition Payment Status",
            "Debtor": "Outstanding Academic Debt",
            "Scholarship holder": "Scholarship Status",
            "Age at enrollment": "Age at Enrollment",
            "academic_pass_ratio": "Overall Course Pass Rate",
            "academic_avg_grade": "Cumulative Grade Point",
            "VisITedResources": "LMS Resource Accesses",
            "raisedhands": "In-Class Hand Raising",
            "AnnouncementsView": "Announcement Views",
            "Discussion": "Discussion Forum Activity",
            "StudentAbsenceDays": "Absenteeism Level",
            "engagement_score": "Composite Engagement Score",
            "behavior_risk_score": "Behavioral Inactivity Risk",
            "academic_behavioral_risk_index": "Academic-Behavioral Risk Index"
        }
        return friendly.get(name, name)

    def _generate_narrative(self, risk_increasing: list, risk_reducing: list) -> str:
        inc_names = [f["display_name"] for f in risk_increasing[:3]]
        red_names = [f["display_name"] for f in risk_reducing[:2]]

        narrative_parts = []
        if inc_names:
            narrative_parts.append(f"Dropout risk is driven upward primarily by {', '.join(inc_names)}.")
        if red_names:
            narrative_parts.append(f"Protective factors mitigating risk include {', '.join(red_names)}.")

        return " ".join(narrative_parts) if narrative_parts else "Student metrics are balanced around cohort baseline."


shap_service = SHAPService()

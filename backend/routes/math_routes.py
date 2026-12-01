"""
StudyGuard AI - Mathematical Formulations, Bounded Proofs & Priority Allotment Routes
Provides endpoints for mathematical formulas, Intervention Priority Score (IPS) calculations,
proof validations, and interactive sensitivity analysis.
"""

from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException

from services.math_service import math_service
from services.firestore_service import firestore_service

router = APIRouter(prefix="/api/math", tags=["Mathematical Formulations & Allotment"])


class PriorityCalculationRequest(BaseModel):
    dropout_prob: float = Field(..., ge=0.0, le=1.0, description="Model calibrated dropout risk probability")
    academic_deficit: float = Field(..., ge=0.0, le=1.0, description="Academic deficit index (1 - Academic Pass Ratio)")
    behavior_risk: float = Field(..., ge=0.0, le=1.0, description="LMS behavioral risk score (1 - Engagement Score)")
    absence_days_above_7: int = Field(0, ge=0, le=1, description="Chronic absenteeism indicator: 1 if >7 days, 0 otherwise")
    weights: Optional[Dict[str, float]] = Field(None, description="Optional custom convex weights dictionary")


class SensitivityRequest(BaseModel):
    dropout_prob: float = Field(0.72, ge=0.0, le=1.0)
    academic_deficit: float = Field(0.55, ge=0.0, le=1.0)
    behavior_risk: float = Field(0.60, ge=0.0, le=1.0)
    absence_days_above_7: int = Field(1, ge=0, le=1)


class NormalizationRequest(BaseModel):
    value: float
    min_val: float
    max_val: float


@router.get("/formulations")
async def get_mathematical_formulations():
    """
    Returns complete documentation of all mathematical formulas, theorems,
    boundedness proofs, and variable ranges used throughout StudyGuard AI.
    """
    return {
        "success": True,
        "title": "StudyGuard AI - Formal Mathematical Framework",
        "definitions": [
            {
                "name": "Bounded Min-Max Normalization",
                "symbol": "\\tilde{x}",
                "formula": "\\tilde{x} = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}",
                "domain": "x \\in [x_{\\min}, x_{\\max}]",
                "range": "\\tilde{x} \\in [0, 1]",
                "proof": "Since x >= x_min => numerator >= 0. Since x <= x_max => numerator <= denominator. Hence 0 <= x_tilde <= 1."
            },
            {
                "name": "Composite Behavioral Engagement Index",
                "symbol": "\\overline{ES}(\\mathbf{b})",
                "formula": "\\overline{ES}(\\mathbf{b}) = \\frac{0.30 \\cdot H + 0.40 \\cdot V + 0.20 \\cdot A + 0.10 \\cdot D}{100}",
                "domain": "H, V, A, D \\in [0, 100]",
                "range": "\\overline{ES} \\in [0, 1]",
                "proof": "Convex combination of normalized telemetry: 0.30 + 0.40 + 0.20 + 0.10 = 1.00."
            },
            {
                "name": "Academic Pass Ratio (APR)",
                "symbol": "APR(x)",
                "formula": "APR(x) = \\frac{1}{2} \\left[ \\frac{Approved_1}{\\max(1, Enrolled_1)} + \\frac{Approved_2}{\\max(1, Enrolled_2)} \\right]",
                "domain": "Approved_i \\le Enrolled_i",
                "range": "APR \\in [0, 1]",
                "proof": "Each semester ratio is in [0, 1]. The arithmetic mean of two [0,1] values is bounded in [0, 1]."
            },
            {
                "name": "Intervention Priority Score (IPS)",
                "symbol": "IPS(x)",
                "formula": "IPS(x) = \\sum_{i=1}^4 w_i X_i = w_1 \\hat{P} + w_2 AD + w_3 BRS + w_4 A",
                "domain": "X_i \\in [0, 1], \\; w_i \\ge 0, \\; \\sum_{i=1}^4 w_i = 1",
                "range": "IPS \\in [0, 1]",
                "proof": "Lower Bound: X_i >= 0 and w_i >= 0 => sum(w_i X_i) >= 0. Upper Bound: X_i <= 1 => w_i X_i <= w_i => sum(w_i X_i) <= sum(w_i) = 1. Hence 0 <= IPS <= 1. Strictly bounded and monotonic."
            },
            {
                "name": "Youden's J Statistic (Optimal Threshold)",
                "symbol": "\\tau^*",
                "formula": "\\tau^* = \\arg\\max_{\\tau \\in [0, 1]} \\Big[ \\text{Sensitivity}(\\tau) + \\text{Specificity}(\\tau) - 1 \\Big]",
                "domain": "\\tau \\in [0, 1]",
                "range": "J \\in [-1, 1]",
                "proof": "Maximizes difference between True Positive Rate and False Positive Rate. Yields optimal discriminant threshold."
            }
        ],
        "default_weights": math_service.DEFAULT_WEIGHTS,
        "triage_cutoffs": math_service.TRIAGE_CUTOFFS
    }


@router.post("/calculate-priority")
async def calculate_priority(payload: PriorityCalculationRequest):
    """
    Calculates the Intervention Priority Score (IPS) for an individual student,
    validates convex weight bounds, and assigns an intervention triage tier.
    """
    try:
        result = math_service.calculate_intervention_priority_score(
            dropout_prob=payload.dropout_prob,
            academic_deficit=payload.academic_deficit,
            behavior_risk=payload.behavior_risk,
            absence_days_above_7=payload.absence_days_above_7,
            weights=payload.weights
        )
        return {"success": True, "result": result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/sensitivity-analysis")
async def sensitivity_analysis(payload: SensitivityRequest):
    """
    Executes a multi-policy sensitivity simulation on the input risk vector
    to analyze the effect of varying policy weights.
    """
    try:
        result = math_service.simulate_weight_sensitivity(
            dropout_prob=payload.dropout_prob,
            academic_deficit=payload.academic_deficit,
            behavior_risk=payload.behavior_risk,
            absence_days_above_7=payload.absence_days_above_7
        )
        return {"success": True, "sensitivity": result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/normalize")
async def normalize_value(payload: NormalizationRequest):
    """
    Applies Bounded Min-Max Normalization with step-by-step mathematical proof output.
    """
    try:
        norm = math_service.min_max_normalize(
            value=payload.value,
            min_val=payload.min_val,
            max_val=payload.max_val
        )
        return {"success": True, "normalization": norm}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/allotment-queue")
async def get_allotment_queue():
    """
    Generates a triaged student intervention queue ranked strictly by Intervention Priority Score (IPS).
    Demonstrates capacity allocation across Counselor Allotment Tiers.
    """
    try:
        students = firestore_service.list_students()
        if not students:
            # Provide structured demonstration cohort if DB is empty
            students = [
                {"id": "STU-001", "name": "Elena Rostova", "course": "Informatics Engineering", "gpa": 8.2, "academic_risk": 0.85, "behavioral_risk": 0.90, "absence_days": "Above-7", "dropout_prob": 0.92},
                {"id": "STU-002", "name": "Marcus Vance", "course": "Management", "gpa": 11.4, "academic_risk": 0.60, "behavioral_risk": 0.70, "absence_days": "Above-7", "dropout_prob": 0.68},
                {"id": "STU-003", "name": "Aisha Patel", "course": "Nursing", "gpa": 13.5, "academic_risk": 0.35, "behavioral_risk": 0.45, "absence_days": "Under-7", "dropout_prob": 0.42},
                {"id": "STU-004", "name": "David Kim", "course": "Agronomy", "gpa": 9.8, "academic_risk": 0.75, "behavioral_risk": 0.50, "absence_days": "Above-7", "dropout_prob": 0.74},
                {"id": "STU-005", "name": "Sofia Rossi", "course": "Communication Design", "gpa": 15.2, "academic_risk": 0.10, "behavioral_risk": 0.15, "absence_days": "Under-7", "dropout_prob": 0.12},
                {"id": "STU-006", "name": "Lucas Silva", "course": "Social Service", "gpa": 12.0, "academic_risk": 0.45, "behavioral_risk": 0.30, "absence_days": "Under-7", "dropout_prob": 0.38},
                {"id": "STU-007", "name": "Chloe Dupont", "course": "Biofuel Production", "gpa": 7.5, "academic_risk": 0.90, "behavioral_risk": 0.85, "absence_days": "Above-7", "dropout_prob": 0.89},
                {"id": "STU-008", "name": "Tariq Mansour", "course": "Tourism", "gpa": 14.1, "academic_risk": 0.20, "behavioral_risk": 0.25, "absence_days": "Under-7", "dropout_prob": 0.22}
            ]

        queue = []
        for s in students:
            prob = float(s.get("dropout_prob", s.get("risk_score", 0.5)))
            acad_def = float(s.get("academic_risk", 0.5))
            beh_risk = float(s.get("behavioral_risk", 0.5))
            absent_7 = 1 if str(s.get("absence_days", "")).lower().find("above") != -1 else 0

            ips_res = math_service.calculate_intervention_priority_score(
                dropout_prob=prob,
                academic_deficit=acad_def,
                behavior_risk=beh_risk,
                absence_days_above_7=absent_7
            )

            queue.append({
                "student_id": s.get("id", s.get("student_id", "STU-UNKNOWN")),
                "name": s.get("name", "Student Record"),
                "course": s.get("course", "General Curriculum"),
                "gpa": s.get("gpa", 10.0),
                "dropout_prob": prob,
                "academic_deficit": acad_def,
                "behavior_risk": beh_risk,
                "absence_flag": absent_7,
                "ips_score": ips_res["ips_score"],
                "tier": ips_res["tier"],
                "urgency": ips_res["urgency"],
                "recommended_action": ips_res["recommended_action"],
                "badge_color": ips_res["badge_color"],
                "components": ips_res["components"]
            })

        # Strictly sort queue descending by IPS score
        queue.sort(key=lambda x: x["ips_score"], reverse=True)

        # Capacity allocation summary
        capacity_summary = {
            "Tier 1: Critical (Immediate)": sum(1 for q in queue if "Tier 1" in q["tier"]),
            "Tier 2: Targeted (7 Days)": sum(1 for q in queue if "Tier 2" in q["tier"]),
            "Tier 3: Preventative (14 Days)": sum(1 for q in queue if "Tier 3" in q["tier"]),
            "Tier 4: Low Risk (Routine)": sum(1 for q in queue if "Tier 4" in q["tier"]),
            "total_students_evaluated": len(queue)
        }

        return {
            "success": True,
            "queue": queue,
            "capacity_summary": capacity_summary,
            "mathematical_ranking_rule": "Rank = argmin_{i} ( - IPS_i ), strictly bounded in [0, 1]"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

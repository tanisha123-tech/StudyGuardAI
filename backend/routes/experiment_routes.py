"""
StudyGuard AI - Model Experimentation & Comparative Evaluation Routes
Provides endpoints for multi-model benchmark results, ROC/PR curves, 5-Fold CV metrics,
Youden's J statistics, and ablation studies.
"""

import json
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/experiments", tags=["Model Experiments"])

BASE_DIR = Path(__file__).resolve().parent.parent.parent
RESULTS_FILE = BASE_DIR / "saved_models" / "experimental_results.json"
METADATA_FILE = BASE_DIR / "saved_models" / "model_metadata.json"


def _load_results():
    if RESULTS_FILE.exists():
        with open(RESULTS_FILE, "r") as f:
            return json.load(f)
    elif METADATA_FILE.exists():
        with open(METADATA_FILE, "r") as f:
            meta = json.load(f)
            return {
                "status": "FALLBACK_METADATA",
                "test_evaluations": meta.get("all_model_results", {}),
                "statistical_justification": {
                    "note": "Full benchmark is processing; displaying serialized candidate models."
                }
            }
    raise HTTPException(status_code=404, detail="Experimental results not yet compiled.")


@router.get("/comparison")
async def get_model_comparison():
    """
    Returns comparative evaluation metrics across 6 candidate models:
    Baselines (Academic LR, Academic XGBoost), Alternatives (Behavior XGBoost,
    Multimodal RF, Multimodal LR), and Proposed Multimodal XGBoost.
    """
    data = _load_results()
    return {
        "success": True,
        "cross_validation_5fold": data.get("cross_validation_5fold", {}),
        "test_evaluations": data.get("test_evaluations", {}),
        "dataset_summary": data.get("dataset_summary", {}),
        "statistical_justification": data.get("statistical_justification", {})
    }


@router.get("/roc-curves")
async def get_roc_curves():
    """
    Returns sampled ROC and PR curves for all evaluated architectures.
    """
    data = _load_results()
    return {
        "success": True,
        "roc_curves": data.get("roc_curves", {}),
        "pr_curves": data.get("pr_curves", {})
    }


@router.get("/ablation")
async def get_ablation_studies():
    """
    Returns ablation study data measuring the marginal contribution of:
    - Behavioral telemetry
    - Cross-domain interaction features
    - Academic early indicators
    """
    data = _load_results()
    return {
        "success": True,
        "ablation_studies": data.get("ablation_studies", [])
    }


@router.get("/youden-j")
async def get_youden_analysis():
    """
    Returns Youden's J statistic threshold analysis:
    tau* = argmax [ Sensitivity(tau) + Specificity(tau) - 1 ]
    """
    data = _load_results()
    return {
        "success": True,
        "youden_j_analysis": data.get("youden_j_analysis", {})
    }

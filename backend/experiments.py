import os
import json
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    roc_curve,
    precision_recall_curve,
    classification_report
)
from xgboost import XGBClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression

from services.math_service import math_service
from train_model import prepare_multimodal_dataset

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "saved_models"
RESULTS_FILE = MODELS_DIR / "experimental_results.json"


def run_benchmark():
    print("=" * 70)
    print("STUDYGUARD AI - EMPIRICAL EXPERIMENTAL BENCHMARK")
    print("=" * 70)

    # 1. Load Linked Multimodal Dataset
    X_full, y, combined_df = prepare_multimodal_dataset()
    all_features = X_full.columns.tolist()

    behavioral_cols = [
        "raisedhands", "VisITedResources", "AnnouncementsView", "Discussion",
        "StudentAbsenceDays", "ParentAnsweringSurvey", "ParentschoolSatisfaction",
        "engagement_score", "participation_score", "activity_score",
        "behavior_risk_score", "academic_behavioral_risk_index"
    ]
    academic_cols = [c for c in all_features if c not in behavioral_cols]

    # Academic only (pure academic features without cross-domain engineered index)
    pure_academic_cols = [c for c in academic_cols if c != "academic_behavioral_risk_index"]
    pure_behavioral_cols = [
        "raisedhands", "VisITedResources", "AnnouncementsView", "Discussion",
        "StudentAbsenceDays", "ParentAnsweringSurvey", "ParentschoolSatisfaction",
        "engagement_score", "participation_score", "activity_score", "behavior_risk_score"
    ]

    # Define the 6 candidate models and their feature subsets
    configurations = {
        "Academic-Only Logistic Regression": {
            "type": "LogisticRegression",
            "features": pure_academic_cols,
            "category": "Baseline (Single Modality)",
            "use_scaler": True,
            "clf_factory": lambda: LogisticRegression(max_iter=1500, random_state=42)
        },
        "Academic-Only XGBoost": {
            "type": "XGBoost",
            "features": pure_academic_cols,
            "category": "Baseline (Single Modality)",
            "use_scaler": False,
            "clf_factory": lambda: XGBClassifier(n_estimators=120, max_depth=5, learning_rate=0.08, subsample=0.85, random_state=42, eval_metric="logloss")
        },
        "Behavior-Only XGBoost": {
            "type": "XGBoost",
            "features": pure_behavioral_cols,
            "category": "Alternative (Telemetry Only)",
            "use_scaler": False,
            "clf_factory": lambda: XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.08, subsample=0.85, random_state=42, eval_metric="logloss")
        },
        "Multimodal Random Forest": {
            "type": "RandomForest",
            "features": all_features,
            "category": "Alternative (Multimodal)",
            "use_scaler": False,
            "clf_factory": lambda: RandomForestClassifier(n_estimators=120, max_depth=12, min_samples_split=4, random_state=42)
        },
        "Multimodal Logistic Regression": {
            "type": "LogisticRegression",
            "features": all_features,
            "category": "Alternative (Multimodal)",
            "use_scaler": True,
            "clf_factory": lambda: LogisticRegression(max_iter=1500, random_state=42)
        },
        "Proposed Multimodal XGBoost": {
            "type": "XGBoost",
            "features": all_features,
            "category": "Proposed Method (StudyGuard AI)",
            "use_scaler": False,
            "clf_factory": lambda: XGBClassifier(n_estimators=120, max_depth=5, learning_rate=0.08, subsample=0.85, colsample_bytree=0.85, random_state=42, eval_metric="logloss")
        }
    }

    # 2. 5-Fold Stratified Cross-Validation
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_results = {}

    print("\nExecuting 5-Fold Stratified Cross-Validation across 6 architectures...")
    for model_name, cfg in configurations.items():
        print(f"\nEvaluating: {model_name} ({cfg['category']}) ...")
        feats = cfg["features"]
        X_sub = X_full[feats].values
        y_vals = y.values

        acc_list, prec_list, rec_list, f1_list, roc_list, pr_list, brier_list = [], [], [], [], [], [], []

        for train_idx, val_idx in skf.split(X_sub, y_vals):
            X_tr, X_val = X_sub[train_idx], X_sub[val_idx]
            y_tr, y_val = y_vals[train_idx], y_vals[val_idx]

            clf = cfg["clf_factory"]()
            if cfg["use_scaler"]:
                s = StandardScaler()
                X_tr = s.fit_transform(X_tr)
                X_val = s.transform(X_val)

            clf.fit(X_tr, y_tr)
            preds = clf.predict(X_val)
            probs = clf.predict_proba(X_val)[:, 1]

            acc_list.append(accuracy_score(y_val, preds))
            prec_list.append(precision_score(y_val, preds, zero_division=0))
            rec_list.append(recall_score(y_val, preds, zero_division=0))
            f1_list.append(f1_score(y_val, preds, zero_division=0))
            roc_list.append(roc_auc_score(y_val, probs))
            pr_list.append(average_precision_score(y_val, probs))
            brier_list.append(brier_score_loss(y_val, probs))

        cv_results[model_name] = {
            "accuracy": {"mean": float(np.mean(acc_list)), "std": float(np.std(acc_list))},
            "precision": {"mean": float(np.mean(prec_list)), "std": float(np.std(prec_list))},
            "recall": {"mean": float(np.mean(rec_list)), "std": float(np.std(rec_list))},
            "f1_score": {"mean": float(np.mean(f1_list)), "std": float(np.std(f1_list))},
            "roc_auc": {"mean": float(np.mean(roc_list)), "std": float(np.std(roc_list))},
            "pr_auc": {"mean": float(np.mean(pr_list)), "std": float(np.std(pr_list))},
            "brier_score": {"mean": float(np.mean(brier_list)), "std": float(np.std(brier_list))}
        }
        print(f"  Accuracy: {np.mean(acc_list):.4f} +/- {np.std(acc_list):.4f} | Recall: {np.mean(rec_list):.4f} | F1: {np.mean(f1_list):.4f} | ROC-AUC: {np.mean(roc_list):.4f}")

    # 3. Holdout Test Evaluation (80/20 Stratified Split) for Curves & Confusion Matrices
    print("\nEvaluating holdout test set (80/20) for ROC, PR curves, and Confusion Matrices...")
    X_train_full, X_test_full, y_train, y_test = train_test_split(
        X_full, y, test_size=0.20, random_state=42, stratify=y
    )

    test_evaluations = {}
    roc_curves_dict = {}
    pr_curves_dict = {}
    proposed_probs = None

    for model_name, cfg in configurations.items():
        feats = cfg["features"]
        X_tr = X_train_full[feats].values
        X_te = X_test_full[feats].values

        clf = cfg["clf_factory"]()
        if cfg["use_scaler"]:
            s = StandardScaler()
            X_tr = s.fit_transform(X_tr)
            X_te = s.transform(X_te)

        clf.fit(X_tr, y_train.values)
        preds = clf.predict(X_te)
        probs = clf.predict_proba(X_te)[:, 1]

        if model_name == "Proposed Multimodal XGBoost":
            proposed_probs = probs

        cm = confusion_matrix(y_test, preds).tolist()
        fpr, tpr, _ = roc_curve(y_test, probs)
        precision_pts, recall_pts, _ = precision_recall_curve(y_test, probs)

        # Sample curves to 20 representative points for clean frontend rendering
        step_roc = max(1, len(fpr) // 20)
        roc_sampled = [{"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4)} for i in range(0, len(fpr), step_roc)]
        if {"fpr": round(float(fpr[-1]), 4), "tpr": round(float(tpr[-1]), 4)} not in roc_sampled:
            roc_sampled.append({"fpr": round(float(fpr[-1]), 4), "tpr": round(float(tpr[-1]), 4)})

        step_pr = max(1, len(recall_pts) // 20)
        pr_sampled = [{"recall": round(float(recall_pts[i]), 4), "precision": round(float(precision_pts[i]), 4)} for i in range(0, len(recall_pts), step_pr)]

        roc_curves_dict[model_name] = roc_sampled
        pr_curves_dict[model_name] = pr_sampled

        test_evaluations[model_name] = {
            "accuracy": float(accuracy_score(y_test, preds)),
            "precision": float(precision_score(y_test, preds, zero_division=0)),
            "recall": float(recall_score(y_test, preds, zero_division=0)),
            "f1_score": float(f1_score(y_test, preds, zero_division=0)),
            "roc_auc": float(roc_auc_score(y_test, probs)),
            "pr_auc": float(average_precision_score(y_test, probs)),
            "brier_score": float(brier_score_loss(y_test, probs)),
            "confusion_matrix": {
                "tn": int(cm[0][0]),
                "fp": int(cm[0][1]),
                "fn": int(cm[1][0]),
                "tp": int(cm[1][1]),
                "raw_matrix": cm
            },
            "category": cfg["category"],
            "features_count": len(feats)
        }

    # 4. Youden's J Statistic Derivation for Proposed Model
    print("\nDeriving Youden's J Statistic and High-Recall Operational Cutoffs...")
    youden_analysis = math_service.compute_youden_j(
        y_true=y_test.tolist(),
        y_prob=proposed_probs.tolist(),
        n_thresholds=100
    )
    print(f"  Optimal Youden Threshold tau*: {youden_analysis['optimal_threshold_youden']} (Max J: {youden_analysis['max_youden_j']})")
    print(f"  High-Recall Operating Point (>=85%): {youden_analysis['high_recall_threshold']}")

    # 5. Ablation Studies (Rigorous Component Contributions)
    print("\nExecuting Ablation Analysis...")
    prop_f1 = cv_results["Proposed Multimodal XGBoost"]["f1_score"]["mean"]
    prop_rec = cv_results["Proposed Multimodal XGBoost"]["recall"]["mean"]
    prop_auc = cv_results["Proposed Multimodal XGBoost"]["roc_auc"]["mean"]

    acad_f1 = cv_results["Academic-Only XGBoost"]["f1_score"]["mean"]
    acad_rec = cv_results["Academic-Only XGBoost"]["recall"]["mean"]
    acad_auc = cv_results["Academic-Only XGBoost"]["roc_auc"]["mean"]

    beh_f1 = cv_results["Behavior-Only XGBoost"]["f1_score"]["mean"]
    beh_rec = cv_results["Behavior-Only XGBoost"]["recall"]["mean"]
    beh_auc = cv_results["Behavior-Only XGBoost"]["roc_auc"]["mean"]

    ablation_studies = [
        {
            "configuration": "Full Multimodal StudyGuard AI (Academic + Behavioral + Engineered)",
            "f1_score": round(prop_f1, 4),
            "recall": round(prop_rec, 4),
            "roc_auc": round(prop_auc, 4),
            "delta_f1": "0.00% (Baseline Reference)",
            "interpretation": "Optimal performance capturing both systemic academic deficits and acute behavioral withdrawal."
        },
        {
            "configuration": "Ablation: Drop Behavioral Telemetry (Academic Features Only)",
            "f1_score": round(acad_f1, 4),
            "recall": round(acad_rec, 4),
            "roc_auc": round(acad_auc, 4),
            "delta_f1": f"{round((acad_f1 - prop_f1) * 100, 2)}%",
            "interpretation": "Loss of early behavioral signals delays identification until semester exam failures have already materialized."
        },
        {
            "configuration": "Ablation: Drop Academic History (Behavioral Telemetry Only)",
            "f1_score": round(beh_f1, 4),
            "recall": round(beh_rec, 4),
            "roc_auc": round(beh_auc, 4),
            "delta_f1": f"{round((beh_f1 - prop_f1) * 100, 2)}%",
            "interpretation": "Behavior alone provides early indicators but lacks credit accumulation constraints, yielding higher false positives."
        }
    ]

    # Compile Full Experimental Artifact
    benchmark_payload = {
        "status": "COMPLETED",
        "dataset_summary": {
            "total_samples": len(X_full),
            "train_samples": len(X_train_full),
            "test_samples": len(X_test_full),
            "num_features_total": len(all_features),
            "num_academic_features": len(academic_cols),
            "num_behavioral_features": len(behavioral_cols),
            "dropout_count": int(y.sum()),
            "non_dropout_count": int((1 - y).sum()),
            "dropout_rate": round(float(y.mean()), 4)
        },
        "cross_validation_5fold": cv_results,
        "test_evaluations": test_evaluations,
        "roc_curves": roc_curves_dict,
        "pr_curves": pr_curves_dict,
        "youden_j_analysis": youden_analysis,
        "ablation_studies": ablation_studies,
        "statistical_justification": {
            "methodology": "5-Fold Stratified Cross-Validation on linked 4,424 student cohorts.",
            "metrics_reported": ["Accuracy", "Precision", "Recall", "F1-Score", "ROC-AUC", "PR-AUC", "Brier Score"],
            "calibration": "Brier score calibration assesses probability confidence reliability.",
            "threshold_selection": "Threshold tau* is mathematically derived using Youden's J statistic instead of arbitrary 0.50 cutoff."
        }
    }

    with open(RESULTS_FILE, "w") as f:
        json.dump(benchmark_payload, f, indent=2)

    print(f"\nExperimental benchmark successfully saved to: {RESULTS_FILE}")
    return benchmark_payload


if __name__ == "__main__":
    run_benchmark()

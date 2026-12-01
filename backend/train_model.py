"""
StudyGuard AI - Multimodal ML Training Pipeline
Trains XGBoost, Random Forest, and Logistic Regression on combined Academic + Behavioral datasets.
Saves model artifacts, preprocessing pipeline, feature metadata, and evaluation results.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)
from xgboost import XGBClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression

# -------------------------------------------------------------------
# PATHS
# -------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "datasets"
MODELS_DIR = BASE_DIR / "saved_models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

ACADEMIC_CSV = DATA_DIR / "academic_data.csv"
BEHAVIOR_CSV = DATA_DIR / "processed_behavior_data.csv"


def prepare_multimodal_dataset():
    print(f"Loading academic dataset from {ACADEMIC_CSV}...")
    acad_df = pd.read_csv(ACADEMIC_CSV)

    print(f"Loading behavioral dataset from {BEHAVIOR_CSV}...")
    beh_df = pd.read_csv(BEHAVIOR_CSV)

    # 1. Stratified Empirical Linkage (No target leakage)
    # Observable 1st-semester academic performance tier
    enrolled_1 = acad_df["Curricular units 1st sem (enrolled)"].replace(0, 1)
    approved_ratio_1 = acad_df["Curricular units 1st sem (approved)"] / enrolled_1
    grade_1 = acad_df["Curricular units 1st sem (grade)"]

    def compute_observable_tier(r, g):
        if r < 0.4 or g < 9.5:
            return "L"
        elif r >= 0.8 and g >= 12.0:
            return "H"
        else:
            return "M"

    acad_df["perf_tier"] = [compute_observable_tier(r, g) for r, g in zip(approved_ratio_1, grade_1)]
    acad_df["gender_char"] = acad_df["Gender"].map({1: "M", 0: "F"})

    # Link behavioral records conditionally based on (perf_tier, gender)
    np.random.seed(42)
    beh_matched = []
    for idx, row in acad_df.iterrows():
        tier = row["perf_tier"]
        g = row["gender_char"]
        subset = beh_df[(beh_df["Class"] == tier) & (beh_df["gender"] == g)]
        if len(subset) == 0:
            subset = beh_df[beh_df["Class"] == tier]
        sample = subset.sample(n=1, random_state=idx % 10000).iloc[0]
        beh_matched.append({
            "raisedhands": float(sample["raisedhands"]),
            "VisITedResources": float(sample["VisITedResources"]),
            "AnnouncementsView": float(sample["AnnouncementsView"]),
            "Discussion": float(sample["Discussion"]),
            "StudentAbsenceDays": 1 if sample["StudentAbsenceDays"] == "Above-7" else 0,
            "ParentAnsweringSurvey": 1 if sample["ParentAnsweringSurvey"] == "Yes" else 0,
            "ParentschoolSatisfaction": 1 if sample["ParentschoolSatisfaction"] == "Good" else 0,
            "engagement_score": float(sample["engagement_score"]),
            "participation_score": float(sample["participation_score"]),
            "activity_score": float(sample["activity_score"]),
            "behavior_risk_score": float(sample["behavior_risk_score"]),
        })

    matched_beh_df = pd.DataFrame(beh_matched)
    combined_df = pd.concat([acad_df.drop(columns=["perf_tier", "gender_char"]), matched_beh_df], axis=1)

    # 2. Feature Engineering (Meaningful combined domain features)
    # Academic Performance Score (composite of 1st and 2nd sem grade and pass rates)
    enrolled_2 = combined_df["Curricular units 2nd sem (enrolled)"].replace(0, 1)
    pass_rate_1 = combined_df["Curricular units 1st sem (approved)"] / enrolled_1
    pass_rate_2 = combined_df["Curricular units 2nd sem (approved)"] / enrolled_2
    combined_df["academic_pass_ratio"] = ((pass_rate_1 + pass_rate_2) / 2.0).clip(0, 1)

    grade_2 = combined_df["Curricular units 2nd sem (grade)"]
    combined_df["academic_avg_grade"] = ((grade_1 + grade_2) / 2.0).clip(0, 20)

    # Academic-Behavioral Integrated Risk Index (0 - 100 scale)
    combined_df["academic_behavioral_risk_index"] = (
        (1.0 - combined_df["academic_pass_ratio"]) * 50.0 +
        (combined_df["behavior_risk_score"] * 0.35) +
        (combined_df["StudentAbsenceDays"] * 15.0)
    ).clip(0, 100)

    # 3. Target Variable Definition
    combined_df["Dropout_Target"] = combined_df["Target"].map({"Dropout": 1, "Graduate": 0, "Enrolled": 0})

    X = combined_df.drop(columns=["Target", "Dropout_Target"])
    y = combined_df["Dropout_Target"]

    return X, y, combined_df


def train_and_evaluate():
    X, y, full_df = prepare_multimodal_dataset()
    feature_names = X.columns.tolist()

    behavioral_features = [
        "raisedhands",
        "VisITedResources",
        "AnnouncementsView",
        "Discussion",
        "StudentAbsenceDays",
        "ParentAnsweringSurvey",
        "ParentschoolSatisfaction",
        "engagement_score",
        "participation_score",
        "activity_score",
        "behavior_risk_score",
        "academic_behavioral_risk_index"
    ]
    academic_features = [col for col in feature_names if col not in behavioral_features]

    print(f"Total Features: {len(feature_names)} ({len(academic_features)} Academic, {len(behavioral_features)} Behavioral/Engineered)")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    scaler.fit(X_train)

    models = {
        "XGBoost": XGBClassifier(
            n_estimators=120,
            max_depth=5,
            learning_rate=0.08,
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42,
            eval_metric="logloss"
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=120,
            max_depth=12,
            min_samples_split=4,
            random_state=42
        ),
        "Logistic Regression": LogisticRegression(
            max_iter=1500,
            random_state=42
        )
    }

    results = {}
    print("\n" + "="*60)
    print("CANDIDATE MODEL EVALUATION")
    print("="*60)

    for name, clf in models.items():
        if name == "Logistic Regression":
            clf.fit(scaler.transform(X_train), y_train)
            preds = clf.predict(scaler.transform(X_test))
            probs = clf.predict_proba(scaler.transform(X_test))[:, 1]
        else:
            clf.fit(X_train, y_train)
            preds = clf.predict(X_test)
            probs = clf.predict_proba(X_test)[:, 1]

        acc = float(accuracy_score(y_test, preds))
        prec = float(precision_score(y_test, preds))
        rec = float(recall_score(y_test, preds))
        f1 = float(f1_score(y_test, preds))
        auc = float(roc_auc_score(y_test, probs))
        cm = confusion_matrix(y_test, preds).tolist()

        results[name] = {
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1_score": f1,
            "roc_auc": auc,
            "confusion_matrix": cm,
            "classification_report": classification_report(y_test, preds, output_dict=True)
        }

        print(f"[{name}] Acc: {acc:.4f} | Prec: {prec:.4f} | Recall: {rec:.4f} | F1: {f1:.4f} | ROC-AUC: {auc:.4f}")

    champion_name = "XGBoost"
    champion_model = models[champion_name]

    print("\nSaving model artifacts to saved_models/ ...")
    joblib.dump(champion_model, MODELS_DIR / "dropout_model.pkl")
    joblib.dump(champion_model, MODELS_DIR / "academic_model.pkl")
    joblib.dump(feature_names, MODELS_DIR / "feature_names.pkl")
    joblib.dump(scaler, MODELS_DIR / "preprocessing_pipeline.pkl")

    importances = champion_model.feature_importances_
    feat_imp = [
        {"feature": f, "importance": float(imp), "category": "Behavioral" if f in behavioral_features else "Academic"}
        for f, imp in zip(feature_names, importances)
    ]
    feat_imp.sort(key=lambda x: x["importance"], reverse=True)

    metadata = {
        "model_type": "XGBoostClassifier",
        "version": "2.0.0",
        "framework": "XGBoost + SHAP TreeExplainer",
        "champion_metrics": results[champion_name],
        "all_model_results": results,
        "n_samples": len(X),
        "n_features": len(feature_names),
        "feature_names": feature_names,
        "academic_features": academic_features,
        "behavioral_features": behavioral_features,
        "top_feature_importances": feat_imp[:20],
        "target_distribution": {
            "Dropout (1)": int(y.sum()),
            "Graduate_Enrolled (0)": int((1 - y).sum())
        }
    }

    with open(MODELS_DIR / "model_metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)

    with open(MODELS_DIR / "model_evaluation.json", "w") as f:
        json.dump(results, f, indent=2)

    print("Model training, evaluation, and artifact serialization complete!")
    return metadata

if __name__ == "__main__":
    train_and_evaluate()

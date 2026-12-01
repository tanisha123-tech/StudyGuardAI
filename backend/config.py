import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = BASE_DIR / "backend"
DATA_DIR = BASE_DIR / "datasets"
MODELS_DIR = BASE_DIR / "saved_models"

MODEL_PATH = MODELS_DIR / "dropout_model.pkl"
FEATURE_PATH = MODELS_DIR / "feature_names.pkl"
SCALER_PATH = MODELS_DIR / "preprocessing_pipeline.pkl"
METADATA_PATH = MODELS_DIR / "model_metadata.json"
EVALUATION_PATH = MODELS_DIR / "model_evaluation.json"

FIREBASE_KEY_PATH = BACKEND_DIR / "firebase-service-account.json"

JWT_SECRET = os.environ.get("JWT_SECRET", "studyguard-ai-secure-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_MINUTES = 60 * 24 * 7  # 7 days

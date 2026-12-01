
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from routes.auth_routes import router as auth_router
from routes.student_routes import router as student_router
from routes.prediction_routes import router as prediction_router
from routes.counselling_routes import router as counselling_router
from routes.intervention_routes import router as intervention_router
from routes.feedback_routes import router as feedback_router
from routes.alert_routes import router as alert_router
from routes.analytics_routes import router as analytics_router
from routes.experiment_routes import router as experiment_router
from routes.math_routes import router as math_router
from routes.analytics_routes import seed_database
from services.firestore_service import firestore_service

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup verification and auto-seeding if collection is fresh
    try:
        students = firestore_service.list_students()
        if len(students) == 0:
            print("[StudyGuard AI] Fresh database detected. Auto-seeding initial cohort...")
            seed_database()
        else:
            print(f"[StudyGuard AI] Connected with {len(students)} student profiles active in Firestore.")
    except Exception as e:
        print(f"[StudyGuard AI] Startup initialization note: {e}")
    yield

app = FastAPI(
    title="StudyGuard AI",
    description="An Explainable Machine Learning Framework for Student Dropout Prediction and Early Intervention",
    version="2.0.0",
    lifespan=lifespan
)

# -------------------------------------------------------------
# CORS CONFIGURATION
# -------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# ROUTER REGISTRATION
# -------------------------------------------------------------
app.include_router(auth_router)
app.include_router(student_router)
app.include_router(prediction_router)
app.include_router(counselling_router)
app.include_router(intervention_router)
app.include_router(feedback_router)
app.include_router(alert_router)
app.include_router(analytics_router)
app.include_router(experiment_router)
app.include_router(math_router)

@app.get("/")
def root():
    return {
        "system": "StudyGuard AI",
        "title": "Explainable Machine Learning Framework for Student Dropout Prediction and Early Intervention",
        "status": "Online",
        "version": "2.0.0",
        "docs_url": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "firestore": firestore_service.db is not None}

# StudyGuard AI

**An Explainable Machine Learning Framework for Student Dropout Prediction and Early Intervention**

StudyGuard AI is an end-to-end Explainable Early Warning System (EWS) built for undergraduate engineering mentoring and academic advising. It combines multimodal student data (academic progression, Continuous Internal Evaluation records, and behavioral/LMS telemetry) with an optimized **XGBoost** classifier, **TreeSHAP** cooperative game-theoretic explainability, **Youden's J threshold calibration**, and a capacity-aware **Intervention Priority Score (IPS)** inside a full-stack React + FastAPI + Cloud Firestore web application.

---

## Key Features

- **Early-Semester Dropout Prediction:** Identifies at-risk students early in the semester using academic progression (credits enrolled/approved, CGPA/grades, fee status) and behavioral engagement telemetry (attendance, LMS activity, classroom participation).
- **TreeSHAP Explainability (No Black-Box Decisions):** Decomposes every prediction into exact risk-accelerating factors and protective buffers, paired with plain-English model narratives so faculty mentors understand *why* a student is flagged.
- **Youden's J Threshold Calibration:** Replaces uncalibrated `0.50` classification cutoffs with ROC-optimized thresholding to minimize missed at-risk students (false negatives) while keeping faculty advisor workload manageable.
- **Intervention Priority Score (IPS) & Triage Matrix:** Ranks flagged students using a convex weighted index combining model risk probability, academic deficit, and behavioral/attendance urgency.
- **Non-Technical Mathematical Visualizer:** Translates model accuracy (`89.04%`), ROC curves, the 4-pillar risk formulation, and interactive **What-If Scenario Simulation** sliders into accessible visuals for non-technical faculty proctors.
- **Closed-Loop Mentoring & Playbooks:** Generates student-specific intervention actions (peer tutoring, attendance warnings, counseling check-ins) stored in Google Cloud Firestore.
- **Role-Based Access Control (RBAC):** Supports Student, Faculty/Mentor, and Admin workflows secured with JWT authentication.

---

## Screenshots & Diagrams

### 1. Faculty & Advisor Intelligence Center (Dashboard)
![Faculty Advising Dashboard](screenshots/01_faculty_dashboard.png)

### 2. Non-Technical Mathematical Visualizer & Accuracy Breakdown
![Math Visualizer](screenshots/02_math_visualizer_accuracy.png)

### 3. AI Prediction Engine Output & Behavioral Telemetry
![AI Prediction Engine Output](screenshots/03_ai_prediction_engine.png)

### 4. TreeSHAP Explainable AI Feature Attribution
![SHAP Explainability](screenshots/04_shap_explainable_attribution.png)

### 5. Holdout ROC Curves Comparison
![ROC Curves Comparison](screenshots/05_roc_curves_comparison.png)

### 6. System Architecture
![System Architecture](screenshots/06_system_architecture.png)

### 7. End-to-End Operational Flowchart
![Operational Flowchart](screenshots/07_operational_flowchart.png)

### 8. UML Sequence Diagram
![Sequence Diagram](screenshots/08_sequence_diagram.png)

### 9. Level 2 Data Flow Diagram (DFD)
![Level 2 DFD](screenshots/09_level2_dfd.png)

<details>
<summary>Additional Evaluation & SHAP Plots (from <code>docs/figures/</code>)</summary>

- **Confusion Matrix:** `docs/figures/fig1_confusion_matrix.png`
- **Feature Importance:** `docs/figures/fig2_feature_importance.png`
- **SHAP Global Feature Bar Plot:** `docs/figures/fig3_shap_global_bar.png`
- **SHAP Beeswarm Summary Plot:** `docs/figures/fig4_shap_summary_beeswarm.png`

</details>

---

## Tools, Frameworks & Technologies Used

| Layer | Tools & Technologies |
| :--- | :--- |
| **Frontend (Client SPA)** | React (`19.2.8`), Vite (`8.2.2`), React Router DOM (`7.18.3`), Tailwind CSS (`4.3.3`), Recharts (`3.10.1`), Lucide React (`1.43.0`) |
| **Backend (REST Microservice)** | Python (`3.14`), FastAPI (`0.136.1`), Uvicorn (`0.47.0`), Pydantic (`2.12.5`), PyJWT (`2.13.0`) |
| **Machine Learning & XAI** | XGBoost (`3.2.0`), SHAP / TreeSHAP (`0.51.0`), Scikit-learn (`1.8.0`), Pandas (`3.0.3`), NumPy (`2.3.5`), Joblib (`1.5.3`) |
| **Database & Cloud Persistence** | Google Cloud Firebase / Firestore (`firebase-admin 7.5.0`) |
| **Data Analysis & Experimentation** | Jupyter Notebooks (`.ipynb`), Matplotlib / Seaborn |
| **Development & Architecture Tools** | Visual Studio Code, Git, Draw.io (architecture & flowchart design), ESLint (`10.9.0`) |

---

## Model Benchmark Results

Evaluated on the holdout test split (`N = 885` unseen student instances from the 4,424-record Higher Education Students' Dropout & Academic Success dataset augmented with 480 behavioral engagement telemetry records):

| Classifier | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression** | 87.80% | 86.36% | 73.59% | 79.47% | 0.9276 |
| **Random Forest** | 87.46% | 85.02% | 73.94% | 79.10% | 0.9230 |
| **StudyGuard AI (XGBoost)** | **89.04%** | **86.38%** | **78.17%** *(87.5% calibrated)* | **82.07%** | **0.9349** |

---

## Repository Structure

```text
studyguard/
├── backend/
│   ├── routes/                  # FastAPI modular API routers (auth, predict, analytics, math, interventions, etc.)
│   ├── services/                # ML inference, TreeSHAP explainer, IPS math engine, Firestore integration
│   ├── config.py                # Application paths and JWT configuration
│   ├── main.py                  # FastAPI entry point & CORS / router registration
│   ├── train_model.py           # Preprocessing pipeline, XGBoost training & evaluation export
│   ├── experiments.py           # Benchmark comparisons & ablation experiments
│   ├── test_backend.py          # API & SHAP explainability tests
│   ├── test_e2e_integration.py  # End-to-end integration test suite
│   ├── requirements.txt         # Python dependencies
│   └── firebase-service-account.example.json
├── frontend/
│   ├── src/
│   │   ├── api/                 # Backend REST client
│   │   ├── components/          # ShapWaterfall, BehavioralRadar, NonTechMathVisualizer, Sidebar, Navbar, etc.
│   │   ├── context/             # AuthContext (RBAC session handling)
│   │   ├── pages/               # FacultyDashboard, StudentDashboard, ModelComparison, MathematicalProofs, etc.
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── datasets/                    # Academic, behavioral, and processed telemetry CSVs
├── notebooks/                   # Jupyter notebooks for academic modeling and behavioral analysis
├── saved_models/                # Serialized XGBoost model, scaler, metadata, and evaluation JSONs
├── docs/                        # Technical formulation docs, IEEE figures, and draw.io sources
├── screenshots/                 # Dashboard screenshots, architecture, flowchart, sequence diagram, DFD
├── run_backend.bat              # Windows launcher for FastAPI server
├── run_frontend.bat             # Windows launcher for Vite dev server
├── run_all.bat                  # Launches full stack locally
└── .gitignore
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Python 3.11+** (tested with Python 3.14)
- **Node.js 18+** and **npm**
- **Firebase Project** (optional for cloud persistence; copy `backend/firebase-service-account.example.json` to `backend/firebase-service-account.json` and fill in your credentials)

### 1. Clone the Repository
```bash
git clone https://github.com/tanisha123-tech/StudyGuardAI.git
cd StudyGuardAI
```

### 2. Backend Setup (FastAPI + XGBoost + TreeSHAP)
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
API documentation will be available at `http://127.0.0.1:8000/docs`.

*(Note: If using `run_backend.bat`, ensure the port matches `frontend/src/api/api.js` (`8000`).)*

### 3. Frontend Setup (React + Vite + Tailwind CSS)
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Backend Tests
```bash
cd backend
python test_backend.py
```

---

## Project Team

**Department of Artificial Intelligence and Machine Learning (AIML)**  
New Horizon College of Engineering (NHCE), Bengaluru

- **Bharath Kumar U** (`1NH23AI027`)
- **Sharath P** (`1NH23AI146`)
- **Tanisha Verma** (`1NH23AI164`)
- **Tejas G** (`1NH23AI165`)

**Under the Guidance of:** Dr. Akshatha P S, Associate Professor, Dept. of AIML

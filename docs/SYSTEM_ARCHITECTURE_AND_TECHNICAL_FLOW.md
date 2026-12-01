# System Architecture and Technical Process Flow: StudyGuard AI

**Project Title:** StudyGuard AI: An Explainable Machine Learning Framework for Student Dropout Prediction and Early Intervention  
**Document Purpose:** Level 2 DFD Specification, Backend Technical Architecture, and Request-Response Pipeline Flow.  
**Primary Reference:** Level 2 Data Flow Diagram (DFD) & System Architecture Specification.  

---

## 1. Architectural Overview & Design Philosophy

StudyGuard AI is engineered as an enterprise-grade, explainable machine learning platform adhering to the Level 2 DFD primary specification. The backend is implemented with **FastAPI** (Python 3.14 asynchronous ASGI server), utilizing **Google Cloud Firestore** for persistent multi-collection NoSQL storage, an **XGBoost 2.0 / TreeSHAP 0.51** inference engine, and a **React 19 + Tailwind v4** client interface.

```
+---------------------------------------------------------------------------------------------------+
|                                      STUDYGUARD AI CLIENT (REACT 19)                              |
|  - Process Visualizer   - Model Comparison   - Novelty Matrix   - Math Proofs   - Allotment Queue |
+-------------------------------------------------+-------------------------------------------------+
                                                  | REST API (Port 8001 / JSON Payloads)
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                  FASTAPI APPLICATION GATEWAY                                      |
|  - Auth Middleware (JWT + PBKDF2)     - CORS Middleware     - Pydantic Schema Validation          |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                                                             |
           v                                                                             v
+------------------------------------+                         +------------------------------------+
|        ML & EXPLAINABILITY ENGINE  |                         |     MATHEMATICAL & ALLOTMENT ENGINE|
|  - 48-Feature Preprocessing        |                         |  - Min-Max Normalization Invariant |
|  - Champion XGBoost Inference      |                         |  - Academic Deficit Index (AD)     |
|  - TreeSHAP Local Decomposition    |                         |  - Behavioral Risk Score (BRS)     |
|  - Youden's J Optimization         |                         |  - Bounded Convex IPS Formulation  |
+------------------+-----------------+                         +------------------+-----------------+
                   |                                                              |
                   +------------------------------+-------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                  FIRESTORE DATA STORES (8 COLLECTIONS)                            |
|  D1: users        D2: students      D3: behavioral_data    D4: predictions                        |
|  D5: counselling  D6: interventions D7: feedback           D8: alerts                             |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Level 2 Data Flow Diagram (DFD) Decomposition

### Process 1.0: Student Data Intake & Profile Management
- **Input Entities:** Academic Registrar, Student Information System (SIS), Faculty Advisor.
- **Function:** Captures demographic parameters, curricular enrollments, high-school grades, parental occupations, and socioeconomic indicators.
- **Output Stores:** `students` (D1.0), `users` (Auth).

### Process 2.0: Multimodal Feature Engineering & Normalization
- **Input Entities:** LMS Telemetry Logs (Canvas/Moodle), SIS Grade Records.
- **Function:**
  - Extracts semester credit completion ratios.
  - Normalizes telemetry into closed interval $[0, 1]$.
  - Computes composite Academic Pass Ratio ($APR$), Academic Deficit ($AD$), Engagement Score ($ES$), and Behavioral Risk ($BRS$).
- **Output Stores:** `behavioral_data` (D2.0), Preprocessing Pipeline.

### Process 3.0: Model Inference & TreeSHAP Local Decomposition
- **Input Entities:** 48-dimensional feature vector.
- **Function:**
  - Standardizes features using fitted `StandardScaler`.
  - Evaluates 120 gradient-boosted decision trees.
  - Computes calibrated dropout probability: $\hat{P} = \sigma\left(\sum_{k=1}^K f_k(X)\right)$.
  - Executes TreeSHAP explainer to decompose prediction into base value + individual feature attributions: $f(x) = \phi_0 + \sum_{i=1}^M \phi_i(x)$.
- **Output Stores:** `predictions` (D4.0), `alerts` (D8.0).

### Process 4.0: Intervention Priority Scoring (IPS)
- **Input Entities:** Model Probability ($\hat{P}$), Academic Deficit ($AD$), Behavioral Risk ($BRS$), Absenteeism ($A$).
- **Function:**
  - Validates convex weight constraints ($\sum w_i = 1.0, w_i \ge 0$).
  - Calculates $IPS(x) = \sum_{i=1}^4 w_i X_i$.
  - Executes analytical bounds check ($0 \le IPS \le 1.0$).
  - Evaluates Youden's J threshold ($\tau^* = 0.3565$).
- **Output Stores:** Priority Triage Ledger.

### Process 5.0: Counseling Allotment & Resource Allocation
- **Input Entities:** Institutional Counselor Roster, Weekly Slot Capacity (e.g., 40 hours/week).
- **Function:**
  - Sorts active queue by descending $IPS$ score ($Rank = \arg\min (-IPS_i)$).
  - Assigns students to triage tiers:
    - Tier 1: Critical (SLA: 24–48 hours)
    - Tier 2: Targeted (SLA: within 7 days)
    - Tier 3: Preventative (SLA: within 14 days)
    - Tier 4: Satisfactory (Routine semester monitoring)
  - Allocates counselor appointments and sends automated dispatch notifications.
- **Output Stores:** `counselling` (D5.0), `interventions` (D6.0).

### Process 6.0: Longitudinal Feedback & Outcome Verification
- **Input Entities:** Academic Counselor, Course Instructor, Student.
- **Function:**
  - Records session notes, attendance recovery contracts, and qualitative counselor ratings.
  - Tracks post-intervention semester exam grades to measure intervention efficacy.
- **Output Stores:** `feedback` (D7.0), `students` (Profile update).

---

## 3. End-to-End Request-Response API Specification

### Endpoint 1: Student Dropout Prediction & SHAP Attribution
- **Route:** `POST /predict`
- **Request Body (JSON):**
```json
{
  "student_id": "STU-001",
  "name": "Elena Rostova",
  "course": "Informatics Engineering",
  "admission_mode": 1,
  "age_at_enrollment": 19,
  "gender": 0,
  "scholarship_holder": 0,
  "debtor": 1,
  "tuition_fees_up_to_date": 0,
  "enrolled_units_sem1": 6,
  "approved_units_sem1": 2,
  "grade_sem1": 8.5,
  "enrolled_units_sem2": 6,
  "approved_units_sem2": 1,
  "grade_sem2": 7.8,
  "raised_hands": 12,
  "visited_resources": 18,
  "announcements_view": 10,
  "discussion": 5,
  "absence_days": "Above-7"
}
```

- **Response Body (JSON):**
```json
{
  "student_id": "STU-001",
  "risk_score": 0.924,
  "risk_level": "High Risk",
  "prediction": "Dropout",
  "confidence": 0.924,
  "academic_pass_ratio": 0.250,
  "behavioral_risk_score": 0.825,
  "intervention_priority_score": 0.8721,
  "proven_bounded": true,
  "triage_tier": "Tier 1: Critical Intervention",
  "sla_turnaround": "Immediate (within 24-48 hours)",
  "shap_explanation": {
    "base_value": -0.742,
    "prediction_log_odds": 2.498,
    "top_risk_drivers": [
      {
        "feature": "academic_pass_ratio",
        "shap_value": 1.124,
        "feature_value": 0.25,
        "direction": "Pushes toward Dropout"
      },
      {
        "feature": "Tuition fees up to date",
        "shap_value": 0.684,
        "feature_value": 0.0,
        "direction": "Pushes toward Dropout"
      },
      {
        "feature": "StudentAbsenceDays",
        "shap_value": 0.452,
        "feature_value": 1.0,
        "direction": "Pushes toward Dropout"
      }
    ],
    "top_protective_factors": []
  },
  "recommended_interventions": [
    "One-on-One Emergency Academic Counseling",
    "Tuition Fee Financial Aid Advising",
    "Structured Peer Tutoring Agreement"
  ]
}
```

---

### Endpoint 2: Mathematical Priority Calculation & Proof Verification
- **Route:** `POST /api/math/calculate-priority`
- **Request Body (JSON):**
```json
{
  "dropout_prob": 0.924,
  "academic_deficit": 0.750,
  "behavior_risk": 0.825,
  "absence_days_above_7": 1,
  "weights": {
    "w_dropout_prob": 0.40,
    "w_academic_deficit": 0.25,
    "w_behavior_risk": 0.20,
    "w_absenteeism": 0.15
  }
}
```

- **Response Body (JSON):**
```json
{
  "success": true,
  "result": {
    "ips_score": 0.8721,
    "ips_percentage": 87.21,
    "is_proven_bounded": true,
    "tier": "Tier 1: Critical Intervention",
    "urgency": "Immediate (within 24-48 hours)",
    "recommended_action": "One-on-One Counseling & Academic Recovery Agreement",
    "badge_color": "red",
    "components": {
      "dropout_probability": { "value": 0.924, "weight": 0.40, "contribution": 0.3696 },
      "academic_deficit": { "value": 0.750, "weight": 0.25, "contribution": 0.1875 },
      "behavior_risk": { "value": 0.825, "weight": 0.20, "contribution": 0.1650 },
      "chronic_absenteeism": { "value": 1.0, "weight": 0.15, "contribution": 0.1500 }
    },
    "mathematical_proof": {
      "theorem": "For any X_i in [0, 1] and convex weights w_i >= 0 with sum(w_i) = 1, the combination sum(w_i * X_i) in [0, 1].",
      "lower_bound_verification": "sum(w_i * X_i) >= 0 is verified (0.8721 >= 0.0)",
      "upper_bound_verification": "sum(w_i * X_i) <= sum(w_i) = 1.0 is verified (0.8721 <= 1.0)",
      "status": "VALIDATED"
    }
  }
}
```

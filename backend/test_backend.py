import sys
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_all():
    print("Testing Root Endpoint...")
    res = client.get("/")
    assert res.status_code == 200
    print("Root response:", res.json())

    print("\nTesting Health Endpoint...")
    res = client.get("/health")
    assert res.status_code == 200
    print("Health response:", res.json())

    print("\nTesting Seed Endpoint...")
    res = client.post("/seed")
    assert res.status_code == 200
    print("Seed response:", res.json()["message"])

    print("\nTesting Analytics Endpoint...")
    res = client.get("/analytics")
    assert res.status_code == 200
    analytics = res.json()
    print(f"Total students: {analytics['total_students']}, High risk: {analytics['high_risk_count']}, Interventions: {analytics['total_interventions']}")

    print("\nTesting Student List Endpoint...")
    res = client.get("/students")
    assert res.status_code == 200
    students = res.json()["students"]
    print(f"Retrieved {len(students)} students")
    assert len(students) > 0

    print("\nTesting Student Profile Endpoint (STU-1001)...")
    res = client.get("/students/STU-1001")
    assert res.status_code == 200
    profile = res.json()
    print(f"Profile: {profile['student']['name']}, Risk: {profile['student']['current_risk_level']}")
    print(f"Predictions: {len(profile['prediction_history'])}, Counselling: {len(profile['counselling_sessions'])}")

    print("\nTesting Multimodal Prediction & Real SHAP Explainability...")
    sample_student = {
        "student_id": "TEST-001",
        "student_name": "Marcus Kane",
        "Curricular units 1st sem (enrolled)": 6,
        "Curricular units 1st sem (approved)": 1,
        "Curricular units 1st sem (grade)": 7.5,
        "Curricular units 2nd sem (enrolled)": 6,
        "Curricular units 2nd sem (approved)": 0,
        "Curricular units 2nd sem (grade)": 0.0,
        "Tuition fees up to date": 0,
        "Debtor": 1,
        "Scholarship holder": 0,
        "Age at enrollment": 23,
        "raisedhands": 10,
        "VisITedResources": 14,
        "AnnouncementsView": 5,
        "Discussion": 8,
        "StudentAbsenceDays": "Above-7"
    }
    res = client.post("/predict", json=sample_student)
    assert res.status_code == 200
    pred = res.json()
    print(f"Prediction: {pred['prediction']} ({pred['risk_level']})")
    print(f"Risk Probability: {pred['risk_percentage']}%")
    print(f"Top Risk-Increasing SHAP factors: {[f['display_name'] for f in pred['shap_explanation']['risk_increasing_factors'][:3]]}")
    print(f"Narrative: {pred['shap_explanation']['narrative_explanation']}")
    print(f"Alert Required: {pred['recommendations']['alert_required']}")

    print("\nTesting Reports Endpoint...")
    res = client.get("/reports")
    assert res.status_code == 200
    print("Report title:", res.json()["title"])

    print("\nALL BACKEND & ML TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_all()

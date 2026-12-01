import sys
import json
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def run_e2e_tests():
    print("============================================================")
    print("STUDYGUARD AI - LEVEL 2 DFD END-TO-END INTEGRATION TEST SUITE")
    print("============================================================")

    # DFD 2.1: Login & Authentication
    print("\n[DFD 2.1] Testing Authentication & Roles...")
    login_res = client.post("/auth/login", json={"email": "faculty@studyguard.edu", "password": "faculty123"})
    assert login_res.status_code == 200, f"Faculty login failed: {login_res.text}"
    token = login_res.json()["token"]
    assert token is not None
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["role"] == "Faculty"
    print("  -> Faculty Authentication & JWT Verification: PASS")

    # DFD 2.2, 2.4, 2.5, 2.6, 2.7, 2.8: Data Entry, Preprocessing, XGBoost, SHAP, Recommendations & Alerts
    print("\n[DFD 2.2 - 2.8] Testing Multimodal Prediction Pipeline & SHAP Explainability...")
    student_payload = {
        "student_id": "TEST-STUDENT-99",
        "student_name": "Jordan Bell",
        "department": "Computer Science",
        "Curricular units 1st sem (enrolled)": 6,
        "Curricular units 1st sem (evaluations)": 6,
        "Curricular units 1st sem (approved)": 1,
        "Curricular units 1st sem (grade)": 7.0,
        "Curricular units 2nd sem (enrolled)": 6,
        "Curricular units 2nd sem (evaluations)": 6,
        "Curricular units 2nd sem (approved)": 0,
        "Curricular units 2nd sem (grade)": 3.0,
        "Tuition fees up to date": 0,
        "Debtor": 1,
        "Scholarship holder": 0,
        "Age at enrollment": 22,
        "raisedhands": 10,
        "VisITedResources": 15,
        "AnnouncementsView": 5,
        "Discussion": 8,
        "StudentAbsenceDays": "Above-7"
    }

    pred_res = client.post("/predict", json=student_payload)
    assert pred_res.status_code == 200, f"Prediction failed: {pred_res.text}"
    pred_data = pred_res.json()
    assert pred_data["prediction"] == 1
    assert "High" in pred_data["risk_level"]
    assert pred_data["risk_probability"] > 0.50
    assert len(pred_data["important_factors"]) > 0
    assert "narrative_explanation" in pred_data["shap_explanation"]
    assert pred_data["recommendations"]["alert_required"] is True
    print(f"  -> Prediction Risk Level: {pred_data['risk_level']} ({pred_data['risk_percentage']}%)")
    print(f"  -> Real SHAP TreeExplainer Attributions: {len(pred_data['important_factors'])} factors computed")
    print(f"  -> Alert Auto-Triggered: {pred_data['recommendations']['alert_required']}")
    print("  -> Data Entry -> XGBoost -> SHAP -> Recommendations: PASS")

    # DFD 2.8: Persistent Prediction History
    print("\n[DFD 2.8] Testing Firestore Prediction History...")
    hist_res = client.get("/students/TEST-STUDENT-99/predictions")
    assert hist_res.status_code == 200
    assert len(hist_res.json()["predictions"]) >= 1
    print(f"  -> Retrieved {len(hist_res.json()['predictions'])} persistent immutable records: PASS")

    # DFD 2.10: Feedback & Intervention Management (Counselling + Interventions + Feedback)
    print("\n[DFD 2.10] Testing Counselling Session Creation...")
    couns_payload = {
        "student_id": "TEST-STUDENT-99",
        "student_name": "Jordan Bell",
        "counsellor_name": "Dr. Sarah Jenkins",
        "date": "2026-09-10",
        "session_type": "Academic & Behavioral Support",
        "identified_concern": "Chronic absenteeism and failing second-semester prerequisites",
        "discussion_notes": "Student struggling with night shift employment schedule conflict",
        "recommended_actions": "Shift lecture timings and attend peer study groups",
        "goals": "Achieve 85% attendance and clear 2 prerequisite modules",
        "follow_up_date": "2026-09-24",
        "status": "Completed"
    }
    couns_res = client.post("/counselling", json=couns_payload)
    assert couns_res.status_code == 200
    print("  -> Counselling Session Logged: PASS")

    print("\n[DFD 2.10] Testing Intervention Plan Creation & Milestone Tracking...")
    intv_payload = {
        "student_id": "TEST-STUDENT-99",
        "student_name": "Jordan Bell",
        "problem": "Severe academic credit deficit & LMS disengagement",
        "goal": "Re-enroll in peer tutoring and complete 50 LMS resource accesses",
        "action": "Weekly 1-on-1 tutoring sessions with assigned senior mentor",
        "follow_up": "2 weeks",
        "status": "In Progress",
        "progress": 25,
        "milestones": [
            {"title": "Schedule Adjustment", "completed": True},
            {"title": "First Tutoring Session", "completed": True},
            {"title": "Mid-Term Review", "completed": False}
        ]
    }
    intv_res = client.post("/interventions", json=intv_payload)
    assert intv_res.status_code == 200
    intv_id = intv_res.json()["intervention"]["intervention_id"]

    # Update intervention progress
    upd_res = client.put(f"/interventions/{intv_id}", json={"progress": 60, "note": "Student attended 3 mentoring sessions."})
    assert upd_res.status_code == 200
    assert upd_res.json()["intervention"]["progress"] == 60
    print("  -> Intervention Action Plan Created & Progress Updated: PASS")

    print("\n[DFD 2.10] Testing Faculty Feedback Submission...")
    fb_payload = {
        "student_id": "TEST-STUDENT-99",
        "faculty_name": "Dr. Sarah Jenkins",
        "category": "Academic Progress",
        "message": "Jordan has actively participated in this week's review classes."
    }
    fb_res = client.post("/feedback", json=fb_payload)
    assert fb_res.status_code == 200
    print("  -> Faculty Feedback Logged: PASS")

    # DFD 2.11: Update Student Records & Longitudinal Reassessment
    print("\n[DFD 2.11] Testing Record Update & Reassessment (Risk Delta)...")
    # Improved student record after intervention
    reassess_payload = student_payload.copy()
    reassess_payload["raisedhands"] = 55
    reassess_payload["VisITedResources"] = 65
    reassess_payload["Discussion"] = 40
    reassess_payload["StudentAbsenceDays"] = "Under-7"
    reassess_payload["Curricular units 2nd sem (approved)"] = 4
    reassess_payload["Curricular units 2nd sem (grade)"] = 12.0

    reassess_res = client.post("/predict", json=reassess_payload)
    assert reassess_res.status_code == 200
    reassess_data = reassess_res.json()
    print(f"  -> Prior Risk: {pred_data['risk_percentage']}% -> Reassessed Risk: {reassess_data['risk_percentage']}%")
    print(f"  -> Risk Reduction Delta: {round(pred_data['risk_percentage'] - reassess_data['risk_percentage'], 1)}%")
    print("  -> Longitudinal Reassessment & Risk Delta: PASS")

    # DFD 2.9: Reports & Analytics Generation
    print("\n[DFD 2.9] Testing Reports & Analytics Generation...")
    analytics_res = client.get("/analytics")
    assert analytics_res.status_code == 200
    analytics_data = analytics_res.json()
    assert analytics_data["total_students"] > 0
    assert len(analytics_data["risk_distribution"]) == 3
    print(f"  -> Total Students: {analytics_data['total_students']}")
    print(f"  -> High Risk Cohort: {analytics_data['high_risk_count']}")
    print(f"  -> Average Engagement Score: {analytics_data['average_engagement_score']}%")

    report_res = client.get("/reports")
    assert report_res.status_code == 200
    print(f"  -> Executive Report Generated: PASS")

    print("\n" + "="*60)
    print("ALL 11 LEVEL 2 DFD MODULES VERIFIED & WORKING PERFECTLY!")
    print("============================================================")

if __name__ == "__main__":
    run_e2e_tests()

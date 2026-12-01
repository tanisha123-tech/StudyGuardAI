"""
StudyGuard AI - Personalized Recommendation & Early Warning Engine
Generates tailored intervention recommendations based on multi-source academic,
behavioral, and SHAP feature attributions.
"""

def generate_recommendations(student_data: dict, prediction_result: dict, shap_explanation: dict) -> dict:
    risk_prob = prediction_result.get("risk_probability", 0.0)
    risk_level = prediction_result.get("risk_level", "Low")
    risk_increasing = shap_explanation.get("risk_increasing_factors", [])
    inc_features = {f["feature"] for f in risk_increasing}

    student_actions = []
    faculty_actions = []
    counsellor_actions = []
    alert_triggers = []

    # 1. Academic Performance Rules
    approved_2 = float(student_data.get("Curricular units 2nd sem (approved)", 5))
    enrolled_2 = float(student_data.get("Curricular units 2nd sem (enrolled)", 6))
    grade_2 = float(student_data.get("Curricular units 2nd sem (grade)", 12))

    if approved_2 < (enrolled_2 * 0.5) or "Curricular units 2nd sem (approved)" in inc_features:
        student_actions.append({
            "category": "Academic Support",
            "title": "Enroll in Peer Tutoring / Mentorship",
            "description": "Your credit completion rate is below the program target. Attend structured weekly peer tutoring for prerequisite units.",
            "priority": "High"
        })
        faculty_actions.append({
            "category": "Course Mentoring",
            "title": "Academic Progress Review",
            "description": "Schedule a 1-on-1 curricular advising meeting to discuss credit recovery options and course workload balance.",
            "priority": "High"
        })
        alert_triggers.append("Sub-50% Curricular Credit Approval Rate")

    if grade_2 < 10.0 or "Curricular units 2nd sem (grade)" in inc_features:
        student_actions.append({
            "category": "Skill Building",
            "title": "Remedial Study Sessions",
            "description": "Join faculty office hours for subjects where your exam average is below passing threshold.",
            "priority": "Medium"
        })
        alert_triggers.append("Marginal or Failing Grade Average")

    # 2. Behavioral / Engagement Rules
    visited = float(student_data.get("VisITedResources", 50))
    hands = float(student_data.get("raisedhands", 50))
    absent = student_data.get("StudentAbsenceDays", 0)
    is_absent_above_7 = (absent in [1, "1", "Above-7", "above-7", True])

    if visited < 30 or "VisITedResources" in inc_features:
        student_actions.append({
            "category": "LMS Engagement",
            "title": "Increase Online Courseware Activity",
            "description": "Log into the institutional LMS at least 3 times weekly to review recorded lectures and supplemental notes.",
            "priority": "High"
        })
        faculty_actions.append({
            "category": "Engagement Support",
            "title": "Digital Courseware Check-in",
            "description": "Verify student access to online modules and send automated notification reminding them of upcoming unit milestones.",
            "priority": "Medium"
        })
        alert_triggers.append("Severely Depressed LMS Resource Usage (<30 hits)")

    if is_absent_above_7 or "StudentAbsenceDays" in inc_features:
        counsellor_actions.append({
            "category": "Attendance Intervention",
            "title": "Chronic Absenteeism Investigation",
            "description": "Reach out to student to identify underlying external barriers (health, transportation, work obligations) causing >7 days missed.",
            "priority": "High"
        })
        alert_triggers.append("Chronic Absenteeism (>7 Class Days Missed)")

    if hands < 20 or "raisedhands" in inc_features:
        student_actions.append({
            "category": "Class Participation",
            "title": "Interactive Classroom Participation",
            "description": "Engage proactively during classroom Q&A and interactive exercises to reinforce comprehension.",
            "priority": "Low"
        })

    # 3. Financial / Institutional Hurdles
    tuition = float(student_data.get("Tuition fees up to date", 1))
    debtor = float(student_data.get("Debtor", 0))

    if tuition == 0 or debtor == 1 or "Tuition fees up to date" in inc_features:
        counsellor_actions.append({
            "category": "Financial Advisory",
            "title": "Bursar & Emergency Aid Consultation",
            "description": "Connect student with the financial aid office for emergency installment plans or hardship grant eligibility.",
            "priority": "High"
        })
        alert_triggers.append("Unresolved Tuition Payment Delinquency")

    # 4. Global High Risk Escalation
    if risk_prob >= 0.50 or risk_level == "High Dropout Risk":
        counsellor_actions.insert(0, {
            "category": "Comprehensive Counselling",
            "title": "Immediate Early Intervention Case Creation",
            "description": "Formalize a structured 4-week Academic & Behavioral Intervention Plan with bi-weekly check-ins.",
            "priority": "Critical"
        })
        if not alert_triggers:
            alert_triggers.append("High Statistical Dropout Probability (>50%)")

    # Fallback if student is performing well
    if not student_actions:
        student_actions.append({
            "category": "Academic Excellence",
            "title": "Maintain Current Study Habits",
            "description": "Continue strong participation in lectures and consistent LMS coursework.",
            "priority": "Low"
        })

    return {
        "alert_required": len(alert_triggers) > 0 and risk_prob >= 0.35,
        "alert_summary": " | ".join(alert_triggers) if alert_triggers else "No active risk alerts",
        "alert_triggers": alert_triggers,
        "student_actions": student_actions,
        "faculty_actions": faculty_actions,
        "counsellor_actions": counsellor_actions
    }

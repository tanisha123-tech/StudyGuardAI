"""
StudyGuard AI - Behavioral Analytics Service
Processes and analyzes LMS student telemetry and engagement behavior.
"""

def analyze_behavior(data: dict) -> dict:
    raisedhands = float(data.get("raisedhands", 35))
    visited_resources = float(data.get("VisITedResources", 40))
    announcements_view = float(data.get("AnnouncementsView", 25))
    discussion = float(data.get("Discussion", 20))
    
    # Absence days: accepts 'Under-7' / 'Above-7' or numeric 0 / 1
    raw_absence = data.get("StudentAbsenceDays", "Under-7")
    if isinstance(raw_absence, (int, float)):
        is_above_7 = bool(raw_absence >= 1)
        absence_label = "Above-7" if is_above_7 else "Under-7"
    else:
        is_above_7 = (str(raw_absence).strip().lower() in ["above-7", "above 7", ">7", "1", "true"])
        absence_label = "Above-7" if is_above_7 else "Under-7"

    parent_survey = 1 if str(data.get("ParentAnsweringSurvey", "Yes")).strip().lower() in ["yes", "1", "true"] else 0
    parent_satisfaction = 1 if str(data.get("ParentschoolSatisfaction", "Good")).strip().lower() in ["good", "1", "true"] else 0

    # Composite metrics
    engagement_score = round(
        (raisedhands * 0.30) +
        (visited_resources * 0.40) +
        (announcements_view * 0.20) +
        (discussion * 0.10),
        1
    )
    engagement_score = max(0.0, min(100.0, engagement_score))

    participation_score = round(discussion + raisedhands, 1)
    activity_score = round(visited_resources + announcements_view, 1)
    behavior_risk_score = round(100.0 - engagement_score, 1)

    # Risk classification
    if behavior_risk_score >= 60.0 or is_above_7:
        behavior_risk_level = "High Risk"
    elif behavior_risk_score >= 35.0:
        behavior_risk_level = "Moderate Risk"
    else:
        behavior_risk_level = "Low Risk"

    if engagement_score >= 65.0:
        engagement_level = "High"
    elif engagement_score >= 35.0:
        engagement_level = "Medium"
    else:
        engagement_level = "Low"

    breakdown = [
        {"metric": "In-Class Hand Raising", "value": raisedhands, "benchmark": 50, "status": "Good" if raisedhands >= 50 else "Needs Improvement"},
        {"metric": "LMS Resource Visits", "value": visited_resources, "benchmark": 60, "status": "Good" if visited_resources >= 60 else "Needs Improvement"},
        {"metric": "Announcements Viewed", "value": announcements_view, "benchmark": 40, "status": "Good" if announcements_view >= 40 else "Needs Improvement"},
        {"metric": "Forum Discussions", "value": discussion, "benchmark": 40, "status": "Good" if discussion >= 40 else "Needs Improvement"},
        {"metric": "Attendance Consistency", "value": 30 if is_above_7 else 95, "benchmark": 85, "status": "Chronic Absences" if is_above_7 else "Regular Attendance"}
    ]

    return {
        "raisedhands": raisedhands,
        "VisITedResources": visited_resources,
        "AnnouncementsView": announcements_view,
        "Discussion": discussion,
        "StudentAbsenceDays": 1 if is_above_7 else 0,
        "StudentAbsenceLabel": absence_label,
        "ParentAnsweringSurvey": parent_survey,
        "ParentschoolSatisfaction": parent_satisfaction,
        "engagement_score": engagement_score,
        "participation_score": participation_score,
        "activity_score": activity_score,
        "behavior_risk_score": behavior_risk_score,
        "behavior_risk_level": behavior_risk_level,
        "engagement_level": engagement_level,
        "breakdown": breakdown
    }

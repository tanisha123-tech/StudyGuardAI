import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
import firebase_admin
from firebase_admin import credentials, firestore
from config import FIREBASE_KEY_PATH, BASE_DIR

class FirestoreService:
    def __init__(self):
        self.db = None
        self._init_firebase()

    def _init_firebase(self):
        try:
            if not firebase_admin._apps:
                if FIREBASE_KEY_PATH.exists():
                    cred = credentials.Certificate(str(FIREBASE_KEY_PATH))
                    firebase_admin.initialize_app(cred)
                    self.db = firestore.client()
                    print(f"[FirestoreService] Firebase Admin connected successfully to Firestore.")
                else:
                    print(f"[FirestoreService] Warning: Firebase service account key not found at {FIREBASE_KEY_PATH}")
            else:
                self.db = firestore.client()
                print(f"[FirestoreService] Reusing initialized Firebase Admin Firestore client.")
        except Exception as e:
            print(f"[FirestoreService] Firebase initialization warning: {e}")
            self.db = None

    def _now_iso(self):
        return datetime.now(timezone.utc).isoformat()

    # -------------------------------------------------------------
    # USERS COLLECTION
    # -------------------------------------------------------------
    def create_user(self, user_data: dict) -> dict:
        user_id = user_data.get("uid") or f"usr_{uuid.uuid4().hex[:10]}"
        user_data["uid"] = user_id
        user_data["created_at"] = user_data.get("created_at") or self._now_iso()
        if self.db:
            self.db.collection("users").document(user_id).set(user_data)
        return user_data

    def get_user_by_email(self, email: str):
        if not self.db:
            return None
        docs = self.db.collection("users").where("email", "==", email.lower()).limit(1).stream()
        for doc in docs:
            d = doc.to_dict()
            d["id"] = doc.id
            return d
        return None

    def get_user_by_id(self, uid: str):
        if not self.db:
            return None
        doc = self.db.collection("users").document(uid).get()
        if doc.exists:
            d = doc.to_dict()
            d["id"] = doc.id
            return d
        return None

    def list_users(self):
        if not self.db:
            return []
        users = []
        for doc in self.db.collection("users").stream():
            d = doc.to_dict()
            d["id"] = doc.id
            users.append(d)
        return users

    # -------------------------------------------------------------
    # STUDENTS COLLECTION
    # -------------------------------------------------------------
    def create_or_update_student(self, student_id: str, data: dict) -> dict:
        data["student_id"] = student_id
        data["updated_at"] = self._now_iso()
        if self.db:
            self.db.collection("students").document(student_id).set(data, merge=True)
        return data

    def get_student(self, student_id: str):
        if not self.db:
            return None
        doc = self.db.collection("students").document(student_id).get()
        if doc.exists:
            d = doc.to_dict()
            d["id"] = doc.id
            return d
        return None

    def list_students(self):
        if not self.db:
            return []
        students = []
        for doc in self.db.collection("students").stream():
            d = doc.to_dict()
            d["id"] = doc.id
            students.append(d)
        return students

    # -------------------------------------------------------------
    # BEHAVIORAL DATA COLLECTION
    # -------------------------------------------------------------
    def save_behavioral_data(self, student_id: str, behavior_data: dict) -> dict:
        behavior_data["student_id"] = student_id
        behavior_data["updated_at"] = self._now_iso()
        if self.db:
            self.db.collection("behavioral_data").document(student_id).set(behavior_data, merge=True)
        return behavior_data

    def get_behavioral_data(self, student_id: str):
        if not self.db:
            return None
        doc = self.db.collection("behavioral_data").document(student_id).get()
        if doc.exists:
            d = doc.to_dict()
            d["id"] = doc.id
            return d
        return None

    # -------------------------------------------------------------
    # PREDICTION HISTORY (IMMUTABLE AUDIT LOG)
    # -------------------------------------------------------------
    def save_prediction(self, prediction_record: dict) -> dict:
        pred_id = prediction_record.get("prediction_id") or f"pred_{uuid.uuid4().hex[:12]}"
        prediction_record["prediction_id"] = pred_id
        prediction_record["timestamp"] = prediction_record.get("timestamp") or self._now_iso()
        if self.db:
            self.db.collection("prediction_history").document(pred_id).set(prediction_record)
            # Update student record current risk status
            student_id = prediction_record.get("student_id")
            if student_id:
                self.db.collection("students").document(student_id).set({
                    "current_risk_level": prediction_record.get("risk_level"),
                    "current_risk_probability": prediction_record.get("risk_probability"),
                    "last_prediction_id": pred_id,
                    "last_predicted_at": prediction_record["timestamp"]
                }, merge=True)
        return prediction_record

    def get_student_predictions(self, student_id: str):
        if not self.db:
            return []
        docs = self.db.collection("prediction_history").where("student_id", "==", student_id).stream()
        records = []
        for doc in docs:
            d = doc.to_dict()
            d["id"] = doc.id
            records.append(d)
        records.sort(key=lambda x: str(x.get("timestamp", "")), reverse=True)
        return records

    def list_all_predictions(self, limit: int = 100):
        if not self.db:
            return []
        docs = self.db.collection("prediction_history").order_by("timestamp", direction=firestore.Query.DESCENDING).limit(limit).stream()
        records = []
        for doc in docs:
            d = doc.to_dict()
            d["id"] = doc.id
            records.append(d)
        return records

    def get_prediction_by_id(self, prediction_id: str):
        if not self.db:
            return None
        doc = self.db.collection("prediction_history").document(prediction_id).get()
        if doc.exists:
            d = doc.to_dict()
            d["id"] = doc.id
            return d
        return None

    # -------------------------------------------------------------
    # ALERTS COLLECTION
    # -------------------------------------------------------------
    def create_alert(self, alert_data: dict) -> dict:
        alert_id = alert_data.get("alert_id") or f"alert_{uuid.uuid4().hex[:10]}"
        alert_data["alert_id"] = alert_id
        alert_data["created_at"] = alert_data.get("created_at") or self._now_iso()
        alert_data["status"] = alert_data.get("status", "Active")
        if self.db:
            self.db.collection("alerts").document(alert_id).set(alert_data)
        return alert_data

    def list_alerts(self, student_id: str = None, status: str = None):
        if not self.db:
            return []
        query = self.db.collection("alerts")
        if student_id:
            query = query.where("student_id", "==", student_id)
        if status:
            query = query.where("status", "==", status)
        records = []
        for doc in query.stream():
            d = doc.to_dict()
            d["id"] = doc.id
            records.append(d)
        records.sort(key=lambda x: str(x.get("created_at", "")), reverse=True)
        return records

    def update_alert_status(self, alert_id: str, status: str):
        if self.db:
            self.db.collection("alerts").document(alert_id).set({"status": status, "updated_at": self._now_iso()}, merge=True)
            return True
        return False

    # -------------------------------------------------------------
    # COUNSELLING SESSIONS (IMMUTABLE TIMELINE)
    # -------------------------------------------------------------
    def create_counselling_session(self, session_data: dict) -> dict:
        session_id = session_data.get("session_id") or f"couns_{uuid.uuid4().hex[:10]}"
        session_data["session_id"] = session_id
        session_data["created_at"] = session_data.get("created_at") or self._now_iso()
        session_data["status"] = session_data.get("status", "Scheduled")
        if self.db:
            self.db.collection("counselling_sessions").document(session_id).set(session_data)
        return session_data

    def list_counselling_sessions(self, student_id: str = None):
        if not self.db:
            return []
        query = self.db.collection("counselling_sessions")
        if student_id:
            query = query.where("student_id", "==", student_id)
        sessions = []
        for doc in query.stream():
            d = doc.to_dict()
            d["id"] = doc.id
            sessions.append(d)
        sessions.sort(key=lambda x: str(x.get("date", x.get("created_at", ""))), reverse=True)
        return sessions

    # -------------------------------------------------------------
    # INTERVENTIONS (WITH MILESTONES & HISTORY)
    # -------------------------------------------------------------
    def create_intervention(self, intervention_data: dict) -> dict:
        intervention_id = intervention_data.get("intervention_id") or f"intv_{uuid.uuid4().hex[:10]}"
        intervention_data["intervention_id"] = intervention_id
        intervention_data["created_at"] = intervention_data.get("created_at") or self._now_iso()
        intervention_data["updated_at"] = intervention_data["created_at"]
        intervention_data["status"] = intervention_data.get("status", "In Progress")
        intervention_data["progress"] = intervention_data.get("progress", 0)
        intervention_data["history"] = intervention_data.get("history") or [
            {
                "timestamp": intervention_data["created_at"],
                "note": "Intervention plan initiated",
                "status": intervention_data["status"]
            }
        ]
        if self.db:
            self.db.collection("interventions").document(intervention_id).set(intervention_data)
        return intervention_data

    def update_intervention(self, intervention_id: str, updates: dict) -> dict:
        if not self.db:
            return updates
        doc_ref = self.db.collection("interventions").document(intervention_id)
        doc = doc_ref.get()
        if not doc.exists:
            return None
        existing = doc.to_dict()
        updates["updated_at"] = self._now_iso()
        
        # Append history log entry
        history = existing.get("history", [])
        if "status" in updates or "note" in updates or "progress" in updates:
            history.append({
                "timestamp": updates["updated_at"],
                "note": updates.get("note", f"Progress updated to {updates.get('progress', existing.get('progress'))}%"),
                "status": updates.get("status", existing.get("status"))
            })
            updates["history"] = history

        doc_ref.set(updates, merge=True)
        existing.update(updates)
        return existing

    def list_interventions(self, student_id: str = None):
        if not self.db:
            return []
        query = self.db.collection("interventions")
        if student_id:
            query = query.where("student_id", "==", student_id)
        results = []
        for doc in query.stream():
            d = doc.to_dict()
            d["id"] = doc.id
            results.append(d)
        results.sort(key=lambda x: str(x.get("created_at", "")), reverse=True)
        return results

    # -------------------------------------------------------------
    # FEEDBACK COLLECTION
    # -------------------------------------------------------------
    def create_feedback(self, feedback_data: dict) -> dict:
        feedback_id = feedback_data.get("feedback_id") or f"fb_{uuid.uuid4().hex[:10]}"
        feedback_data["feedback_id"] = feedback_id
        feedback_data["timestamp"] = feedback_data.get("timestamp") or self._now_iso()
        feedback_data["status"] = feedback_data.get("status", "Active")
        if self.db:
            self.db.collection("feedback").document(feedback_id).set(feedback_data)
        return feedback_data

    def list_feedback(self, student_id: str = None):
        if not self.db:
            return []
        query = self.db.collection("feedback")
        if student_id:
            query = query.where("student_id", "==", student_id)
        results = []
        for doc in query.stream():
            d = doc.to_dict()
            d["id"] = doc.id
            results.append(d)
        results.sort(key=lambda x: str(x.get("timestamp", "")), reverse=True)
        return results


# Singleton instance
firestore_service = FirestoreService()

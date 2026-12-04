import os
import time
import joblib
import numpy as np
from typing import Dict, Any, List

from .preprocess import preprocess_pipeline

DEPARTMENT_MAP = {
    "Hostel": "Hostel Administration (Warden Office)",
    "Academic": "Academic Section & Examination Cell",
    "Infrastructure": "Estate & Campus Maintenance",
    "Mess/Canteen": "Mess & Food Quality Committee",
    "Transport": "Transport Department",
    "IT/Network": "IT Services & Network Support",
    "Administration": "General Administration Office",
    "Safety/Harassment": "Internal Complaints Committee (Safety & Discipline)"
}

SAFETY_KEYWORDS = [
    "ragging", "harassment", "molest", "sexual", "stalk", "stalker",
    "assault", "physical fight", "weapon", "knife", "threat", "blackmail",
    "suicide", "spark", "electric shock", "electrocution", "fire", "explosion",
    "cylinder leak", "poison", "food poisoning", "trespassing", "violence"
]

class ComplaintPredictor:
    def __init__(self, models_dir: str = None):
        self.models_dir = models_dir or os.path.join(os.path.dirname(__file__), "..", "models")
        self.active_model = os.getenv("ACTIVE_MODEL", "svm").lower()
        self.vectorizer = None
        self.cat_model = None
        self.urg_model = None
        self.is_loaded = False
        self.load_models()

    def load_models(self):
        try:
            vec_path = os.path.join(self.models_dir, "tfidf_vectorizer.joblib")
            cat_path = os.path.join(self.models_dir, "svm_category.joblib")
            urg_path = os.path.join(self.models_dir, "svm_urgency.joblib")

            if os.path.exists(vec_path) and os.path.exists(cat_path) and os.path.exists(urg_path):
                self.vectorizer = joblib.load(vec_path)
                self.cat_model = joblib.load(cat_path)
                self.urg_model = joblib.load(urg_path)
                self.is_loaded = True
                print(f"[Predictor] Models loaded successfully from {self.models_dir}")
            else:
                print(f"[Predictor] Warning: Model artifacts not found in {self.models_dir}. Will attempt training or fallback.")
        except Exception as e:
            print(f"[Predictor] Error loading models: {e}")
            self.is_loaded = False

    def check_safety_keywords(self, raw_text: str) -> bool:
        lower = raw_text.lower()
        for kw in SAFETY_KEYWORDS:
            if kw in lower:
                return True
        return False

    def predict(self, text: str) -> Dict[str, Any]:
        start_time = time.perf_counter()

        if not self.is_loaded:
            # Try reloading once
            self.load_models()

        is_safety_critical = self.check_safety_keywords(text)

        if not self.is_loaded:
            # Deterministic intelligent fallback when models are not yet trained
            predicted_category = "Safety/Harassment" if is_safety_critical else "Infrastructure"
            predicted_urgency = "Critical" if is_safety_critical else "Medium"
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
            
            return {
                "category": predicted_category,
                "urgency": predicted_urgency,
                "department": DEPARTMENT_MAP.get(predicted_category, "General Administration Office"),
                "confidence": 0.55 if not is_safety_critical else 0.99,
                "probabilities": {predicted_category: 1.0},
                "urgency_probabilities": {predicted_urgency: 1.0},
                "model": "rule-fallback",
                "latency_ms": latency_ms,
                "safety_escalation": is_safety_critical
            }

        cleaned = preprocess_pipeline(text, for_deep_learning=False)
        vec = self.vectorizer.transform([cleaned])

        # Predict Category
        cat_probs = self.cat_model.predict_proba(vec)[0]
        cat_classes = self.cat_model.classes_
        cat_prob_dict = {cat: round(float(prob), 4) for cat, prob in zip(cat_classes, cat_probs)}
        best_cat_idx = np.argmax(cat_probs)
        predicted_category = cat_classes[best_cat_idx]
        confidence = float(cat_probs[best_cat_idx])

        # Predict Urgency
        urg_probs = self.urg_model.predict_proba(vec)[0]
        urg_classes = self.urg_model.classes_
        urg_prob_dict = {urg: round(float(prob), 4) for urg, prob in zip(urg_classes, urg_probs)}
        best_urg_idx = np.argmax(urg_probs)
        predicted_urgency = urg_classes[best_urg_idx]

        # Safety Net Rule Override
        if is_safety_critical:
            # Force high/critical escalation
            if predicted_category not in ["Safety/Harassment", "Hostel", "Infrastructure"]:
                predicted_category = "Safety/Harassment"
            if predicted_urgency not in ["High", "Critical"]:
                predicted_urgency = "Critical"
            confidence = max(confidence, 0.95)

        department = DEPARTMENT_MAP.get(predicted_category, "General Administration Office")
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        return {
            "category": predicted_category,
            "urgency": predicted_urgency,
            "department": department,
            "confidence": round(confidence, 4),
            "probabilities": cat_prob_dict,
            "urgency_probabilities": urg_prob_dict,
            "model": self.active_model,
            "latency_ms": latency_ms,
            "safety_escalation": is_safety_critical
        }

    def predict_batch(self, texts: List[str]) -> List[Dict[str, Any]]:
        return [self.predict(t) for t in texts]

# Singleton instance
predictor = ComplaintPredictor()

import pytest
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.preprocess import clean_text, remove_stopwords, preprocess_pipeline
from app.predictor import predictor

def test_text_cleaning():
    raw = "The WATER supply in Block-A has been off! Check: https://example.com"
    cleaned = clean_text(raw)
    assert "https" not in cleaned
    assert "water supply in block-a has been off" in cleaned

def test_negation_preservation():
    raw = "the fans are not working and never fixed"
    filtered = remove_stopwords(raw, preserve_negations=True)
    assert "not" in filtered
    assert "never" in filtered

def test_predictor_basic():
    sample = "The ceiling fan in Kaveri Hostel room 204 is broken and making noise."
    res = predictor.predict(sample)
    assert res["category"] == "Hostel"
    assert res["department"] == "Hostel Administration (Warden Office)"
    assert 0.0 <= res["confidence"] <= 1.0
    assert res["latency_ms"] >= 0

def test_safety_keyword_escalation():
    sample = "Emergency: Severe ragging and verbal harassment incident near north boundary."
    res = predictor.predict(sample)
    assert res["category"] == "Safety/Harassment"
    assert res["urgency"] == "Critical"
    assert res["department"] == "Internal Complaints Committee (Safety & Discipline)"
    assert res["safety_escalation"] is True

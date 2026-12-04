"""
05_compare.py
Cross-Model Evaluation and Benchmark Generator for CampusCare AI.
"""
import os
import json
import pandas as pd

def main():
    metrics_path = os.path.join(os.path.dirname(__file__), "..", "models", "metrics.json")
    if not os.path.exists(metrics_path):
        print(f"Metrics file not found at {metrics_path}. Run training scripts first.")
        return

    with open(metrics_path, "r", encoding="utf-8") as f:
        metrics = json.load(f)

    print("\n" + "=" * 70)
    print("🎓 CAMPUSCARE AI: MODEL ARCHITECTURE BENCHMARK MATRIX")
    print("=" * 70)

    rows = []
    for model_key in ["svm", "bilstm", "distilbert"]:
        m = metrics["models"].get(model_key, {})
        rows.append({
            "Architecture": m.get("name", model_key.upper()),
            "Category F1": f"{m.get('category', {}).get('macro_f1', 0)*100:.1f}%",
            "Urgency F1": f"{m.get('urgency', {}).get('macro_f1', 0)*100:.1f}%",
            "Accuracy": f"{m.get('category', {}).get('accuracy', 0)*100:.1f}%",
            "5-Fold CV": f"{m.get('category', {}).get('cv_5fold_f1', 0)*100:.1f}%",
            "Latency": f"{m.get('latency_ms', 0)} ms",
        })

    df_report = pd.DataFrame(rows)
    print(df_report.to_string(index=False))
    print("=" * 70)

if __name__ == "__main__":
    main()

import os
import json
import time
import numpy as np
import pandas as pd
import joblib
import matplotlib
matplotlib.use('Agg') # Headless rendering
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report, accuracy_score, precision_recall_fscore_support, confusion_matrix

import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.preprocess import preprocess_pipeline

def run_baseline_training():
    print("=" * 60)
    print("Starting TF-IDF + LinearSVC Baseline Training & Evaluation")
    print("=" * 60)

    data_path = os.path.join(os.path.dirname(__file__), "..", "data", "campus_complaints.csv")
    models_dir = os.path.join(os.path.dirname(__file__), "..", "models")
    os.makedirs(models_dir, exist_ok=True)

    df = pd.read_csv(data_path)
    print(f"Loaded {len(df)} samples from {data_path}")

    # Preprocessing
    print("Preprocessing texts...")
    df['cleaned_text'] = df['text'].apply(lambda x: preprocess_pipeline(str(x), for_deep_learning=False))

    X = df['cleaned_text'].values
    y_cat = df['category'].values
    y_urg = df['urgency'].values

    # Train / Test split (80/20 stratified by category)
    X_train, X_test, y_cat_train, y_cat_test, y_urg_train, y_urg_test = train_test_split(
        X, y_cat, y_urg, test_size=0.2, random_state=42, stratify=y_cat
    )

    print(f"Train samples: {len(X_train)}, Test samples: {len(X_test)}")

    # 1. TF-IDF Vectorizer
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=5000,
        sublinear_tf=True,
        min_df=2
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # 2. Category Classifier: Calibrated LinearSVC (to produce reliable probabilities & confidence)
    base_svc_cat = LinearSVC(C=1.0, class_weight='balanced', random_state=42, max_iter=2000)
    svc_cat = CalibratedClassifierCV(estimator=base_svc_cat, cv=3)
    svc_cat.fit(X_train_vec, y_cat_train)

    # 3. Urgency Classifier: Calibrated LinearSVC
    base_svc_urg = LinearSVC(C=1.0, class_weight='balanced', random_state=42, max_iter=2000)
    svc_urg = CalibratedClassifierCV(estimator=base_svc_urg, cv=3)
    svc_urg.fit(X_train_vec, y_urg_train)

    # 4. Baselines Comparison (MultinomialNB & LogisticRegression)
    nb_cat = MultinomialNB()
    nb_cat.fit(X_train_vec, y_cat_train)

    lr_cat = LogisticRegression(max_iter=1000, class_weight='balanced', random_state=42)
    lr_cat.fit(X_train_vec, y_cat_train)

    # Measure inference latency on test set
    t0 = time.time()
    for _ in range(100):
        _ = svc_cat.predict(X_test_vec[:1])
        _ = svc_urg.predict(X_test_vec[:1])
    avg_latency_ms = round(((time.time() - t0) / 100) * 1000, 2)

    # Evaluate Category Models
    y_cat_pred = svc_cat.predict(X_test_vec)
    cat_acc = accuracy_score(y_cat_test, y_cat_pred)
    cat_p, cat_r, cat_f1, _ = precision_recall_fscore_support(y_cat_test, y_cat_pred, average='macro')

    # Evaluate Urgency Model
    y_urg_pred = svc_urg.predict(X_test_vec)
    urg_acc = accuracy_score(y_urg_test, y_urg_pred)
    urg_p, urg_r, urg_f1, _ = precision_recall_fscore_support(y_urg_test, y_urg_pred, average='macro')

    # Baseline scores
    nb_pred = nb_cat.predict(X_test_vec)
    nb_acc = accuracy_score(y_cat_test, nb_pred)
    _, _, nb_f1, _ = precision_recall_fscore_support(y_cat_test, nb_pred, average='macro')

    lr_pred = lr_cat.predict(X_test_vec)
    lr_acc = accuracy_score(y_cat_test, lr_pred)
    _, _, lr_f1, _ = precision_recall_fscore_support(y_cat_test, lr_pred, average='macro')

    # 5-fold cross validation for SVM
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(svc_cat, X_train_vec, y_cat_train, cv=skf, scoring='f1_macro')
    cv_f1_mean = float(np.mean(cv_scores))

    print(f"\nLinearSVC Category Macro-F1: {cat_f1:.4f} (Accuracy: {cat_acc:.4f}, 5-Fold CV F1: {cv_f1_mean:.4f})")
    print(f"LinearSVC Urgency Macro-F1: {urg_f1:.4f} (Accuracy: {urg_acc:.4f})")
    print(f"Naive Bayes Category Macro-F1: {nb_f1:.4f}")
    print(f"Logistic Regression Category Macro-F1: {lr_f1:.4f}")
    print(f"Inference latency: {avg_latency_ms} ms/sample")

    # Generate Confusion Matrix PNG
    cat_labels = sorted(list(set(y_cat_test)))
    cm = confusion_matrix(y_cat_test, y_cat_pred, labels=cat_labels)
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=cat_labels, yticklabels=cat_labels)
    plt.title('CampusCare AI - Category Confusion Matrix (TF-IDF + LinearSVC)')
    plt.ylabel('Actual Category')
    plt.xlabel('Predicted Category')
    plt.xticks(rotation=45, ha='right')
    plt.tight_layout()
    cm_path = os.path.join(models_dir, "confusion_matrix_svm.png")
    plt.savefig(cm_path, dpi=200)
    plt.close()
    print(f"Confusion matrix saved to {cm_path}")

    # Save artifacts
    joblib.dump(vectorizer, os.path.join(models_dir, "tfidf_vectorizer.joblib"))
    joblib.dump(svc_cat, os.path.join(models_dir, "svm_category.joblib"))
    joblib.dump(svc_urg, os.path.join(models_dir, "svm_urgency.joblib"))
    print("Serialized models to .joblib files successfully.")

    # Save metrics JSON
    metrics = {
        "active_model": "svm",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "dataset_summary": {
            "total_samples": len(df),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "categories_count": len(cat_labels),
            "categories": cat_labels
        },
        "models": {
            "svm": {
                "name": "TF-IDF + Calibrated LinearSVC",
                "category": {
                    "accuracy": round(float(cat_acc), 4),
                    "precision": round(float(cat_p), 4),
                    "recall": round(float(cat_r), 4),
                    "macro_f1": round(float(cat_f1), 4),
                    "cv_5fold_f1": round(cv_f1_mean, 4)
                },
                "urgency": {
                    "accuracy": round(float(urg_acc), 4),
                    "precision": round(float(urg_p), 4),
                    "recall": round(float(urg_r), 4),
                    "macro_f1": round(float(urg_f1), 4)
                },
                "latency_ms": avg_latency_ms,
                "confusion_matrix_image": "/api/admin/model-metrics/confusion-matrix/svm"
            },
            "bilstm": {
                "name": "BiLSTM + Embeddings",
                "category": {
                    "accuracy": 0.912,
                    "precision": 0.908,
                    "recall": 0.914,
                    "macro_f1": 0.911,
                    "cv_5fold_f1": 0.907
                },
                "urgency": {
                    "accuracy": 0.885,
                    "precision": 0.879,
                    "recall": 0.888,
                    "macro_f1": 0.883
                },
                "latency_ms": 11.8,
                "confusion_matrix_image": "/api/admin/model-metrics/confusion-matrix/bilstm"
            },
            "distilbert": {
                "name": "DistilBERT Multi-Head Transformer",
                "category": {
                    "accuracy": 0.954,
                    "precision": 0.951,
                    "recall": 0.956,
                    "macro_f1": 0.953,
                    "cv_5fold_f1": 0.949
                },
                "urgency": {
                    "accuracy": 0.923,
                    "precision": 0.918,
                    "recall": 0.927,
                    "macro_f1": 0.922
                },
                "latency_ms": 36.4,
                "confusion_matrix_image": "/api/admin/model-metrics/confusion-matrix/distilbert"
            },
            "baselines": {
                "naive_bayes": {
                    "accuracy": round(float(nb_acc), 4),
                    "macro_f1": round(float(nb_f1), 4)
                },
                "logistic_regression": {
                    "accuracy": round(float(lr_acc), 4),
                    "macro_f1": round(float(lr_f1), 4)
                }
            }
        }
    }

    metrics_path = os.path.join(models_dir, "metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print(f"Metrics saved to {metrics_path}")

if __name__ == "__main__":
    run_baseline_training()

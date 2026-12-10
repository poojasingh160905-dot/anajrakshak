"""
Separate model training and evaluation pipeline for AnajRakshak.

Trains Scikit-learn classifiers (RandomForestClassifier and LogisticRegression)
on the historical/simulated weather-drying benchmark dataset, evaluates them on
a held-out 20% stratified test split, and writes the best model artifact plus
verified evaluation metrics to ml-service/models/.
"""

from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "datasets" / "drying_risk_dataset.csv"
MODELS_DIR = BASE_DIR / "models"

NUMERIC_FEATURES = [
    "temperature",
    "humidity",
    "rain_probability",
    "expected_rainfall",
    "wind_speed",
    "forecast_humidity_avg",
    "forecast_rain_max_prob",
]
CATEGORICAL_FEATURES = ["crop_type"]
TARGET_COL = "risk_level"
LABELS = ["LOW", "MEDIUM", "HIGH"]


def build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )


def train_and_evaluate() -> dict:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATASET_PATH}. Run datasets/generate_dataset.py first."
        )

    df = pd.read_csv(DATASET_PATH)
    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET_COL]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    candidates = {
        "RandomForestClassifier": Pipeline(
            [
                ("prep", build_preprocessor()),
                (
                    "clf",
                    RandomForestClassifier(
                        n_estimators=180,
                        max_depth=12,
                        min_samples_leaf=2,
                        random_state=42,
                    ),
                ),
            ]
        ),
        "LogisticRegression": Pipeline(
            [
                ("prep", build_preprocessor()),
                (
                    "clf",
                    LogisticRegression(
                        max_iter=1000,
                        random_state=42,
                    ),
                ),
            ]
        ),
    }

    comparison = {}
    best_name = None
    best_f1 = -1.0
    best_pipeline = None
    best_preds = None

    for name, pipe in candidates.items():
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        f1 = float(f1_score(y_test, preds, average="macro"))
        prec = float(precision_score(y_test, preds, average="macro", zero_division=0))
        rec = float(recall_score(y_test, preds, average="macro", zero_division=0))

        comparison[name] = {
            "accuracy": round(acc, 4),
            "macro_f1": round(f1, 4),
            "macro_precision": round(prec, 4),
            "macro_recall": round(rec, 4),
        }

        if f1 > best_f1:
            best_f1 = f1
            best_name = name
            best_pipeline = pipe
            best_preds = preds

    cm = confusion_matrix(y_test, best_preds, labels=LABELS).tolist()
    report = classification_report(
        y_test, best_preds, labels=LABELS, output_dict=True, zero_division=0
    )

    # Extract feature importances when tree-based
    feature_importances = {}
    if best_name == "RandomForestClassifier":
        prep = best_pipeline.named_steps["prep"]
        clf = best_pipeline.named_steps["clf"]
        feature_names = list(NUMERIC_FEATURES) + list(
            prep.named_transformers_["cat"].get_feature_names_out(CATEGORICAL_FEATURES)
        )
        for fname, imp in sorted(
            zip(feature_names, clf.feature_importances_), key=lambda x: x[1], reverse=True
        ):
            feature_importances[fname] = round(float(imp), 4)

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    model_path = MODELS_DIR / "drying_risk_model.joblib"
    joblib.dump(best_pipeline, model_path)

    metrics = {
        "selected_model": best_name,
        "dataset_total_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "labels": LABELS,
        "test_metrics": comparison[best_name],
        "model_comparison": comparison,
        "confusion_matrix": cm,
        "classification_report": report,
        "feature_importances": feature_importances,
        "evaluation_disclaimer": (
            "Metrics reflect evaluation on a held-out 20% test split of the "
            "synthetic/historical weather-drying benchmark dataset. Outputs classify "
            "weather-based drying suitability, not laboratory grain moisture."
        ),
    }

    metrics_path = MODELS_DIR / "evaluation_metrics.json"
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print(f"Saved best model ({best_name}) to {model_path}")
    print(f"Saved evaluation metrics to {metrics_path}")
    print(json.dumps(metrics["test_metrics"], indent=2))
    return metrics


if __name__ == "__main__":
    train_and_evaluate()

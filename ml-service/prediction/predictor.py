"""
Separate prediction module for AnajRakshak.

Combines:
1. Transparent Rule-Based Baseline (always available, configurable thresholds).
2. Trained Scikit-learn ML Pipeline (loaded from models/drying_risk_model.joblib when present).
"""

from pathlib import Path
import json
import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "drying_risk_model.joblib"
METRICS_PATH = BASE_DIR / "models" / "evaluation_metrics.json"

DEFAULT_THRESHOLDS = {
    "Wheat": {"ideal_temp_min": 24, "ideal_temp_max": 38, "max_safe_rh": 65, "rain_prob_caution": 25, "rain_prob_high": 55, "min_wind": 5},
    "Rice": {"ideal_temp_min": 25, "ideal_temp_max": 37, "max_safe_rh": 68, "rain_prob_caution": 30, "rain_prob_high": 60, "min_wind": 5},
    "Soybean": {"ideal_temp_min": 24, "ideal_temp_max": 36, "max_safe_rh": 62, "rain_prob_caution": 20, "rain_prob_high": 50, "min_wind": 6},
    "Maize": {"ideal_temp_min": 23, "ideal_temp_max": 37, "max_safe_rh": 64, "rain_prob_caution": 25, "rain_prob_high": 55, "min_wind": 5},
    "Gram": {"ideal_temp_min": 22, "ideal_temp_max": 36, "max_safe_rh": 60, "rain_prob_caution": 20, "rain_prob_high": 50, "min_wind": 5},
}

SCIENTIFIC_DISCLAIMER = (
    "This assessment evaluates weather-based open-air drying suitability using meteorological "
    "variables and crop thresholds. It does not directly measure internal grain moisture content "
    "or guarantee against post-harvest spoilage."
)


class DryingRiskPredictor:
    def __init__(self):
        self.model = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None
        self.metrics = None
        if METRICS_PATH.exists():
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                self.metrics = json.load(f)

    def evaluate_rule_baseline(self, payload: dict) -> dict:
        crop = payload.get("crop_type", "Wheat")
        th = payload.get("thresholds") or DEFAULT_THRESHOLDS.get(crop, DEFAULT_THRESHOLDS["Wheat"])

        temp = float(payload["temperature"])
        rh = float(payload["humidity"])
        rain_prob = float(payload["rain_probability"])
        rain_mm = float(payload["expected_rainfall"])
        wind = float(payload["wind_speed"])
        fc_rh = float(payload.get("forecast_humidity_avg", rh))
        fc_rain_prob = float(payload.get("forecast_rain_max_prob", rain_prob))

        factors = []
        score = 0.0

        # 1. Humidity factor (max 36)
        max_rh = float(th.get("max_safe_rh", 65))
        if rh >= max_rh + 12:
            pts = 36
            factors.append({"factor": "Very High Relative Humidity", "value": f"{rh:.0f}% (safe <= {max_rh:.0f}%)", "impact_points": pts, "severity": "high"})
        elif rh >= max_rh:
            pts = 24
            factors.append({"factor": "Elevated Relative Humidity", "value": f"{rh:.0f}% (safe <= {max_rh:.0f}%)", "impact_points": pts, "severity": "medium"})
        elif rh >= max_rh - 10:
            pts = 11
            factors.append({"factor": "Moderate Humidity", "value": f"{rh:.0f}%", "impact_points": pts, "severity": "low"})
        else:
            pts = 3
            factors.append({"factor": "Dry Ambient Air", "value": f"{rh:.0f}%", "impact_points": pts, "severity": "favourable"})
        score += pts

        # 2. Rain probability (max 28)
        rp_high = float(th.get("rain_prob_high", 55))
        rp_caution = float(th.get("rain_prob_caution", 25))
        if rain_prob >= rp_high:
            pts = 28
            factors.append({"factor": "High Rainfall Probability", "value": f"{rain_prob:.0f}%", "impact_points": pts, "severity": "high"})
        elif rain_prob >= rp_caution:
            pts = 16
            factors.append({"factor": "Uncertain Rain Probability", "value": f"{rain_prob:.0f}%", "impact_points": pts, "severity": "medium"})
        else:
            pts = 2
        score += pts

        # 3. Expected rainfall volume (max 18)
        if rain_mm >= 5.0:
            pts = 18
            factors.append({"factor": "Significant Expected Rainfall", "value": f"{rain_mm:.1f} mm", "impact_points": pts, "severity": "high"})
        elif rain_mm >= 1.0:
            pts = 10
            factors.append({"factor": "Light Expected Rain", "value": f"{rain_mm:.1f} mm", "impact_points": pts, "severity": "medium"})
        elif rain_mm > 0.1:
            pts = 4
            factors.append({"factor": "Trace Precipitation Risk", "value": f"{rain_mm:.1f} mm", "impact_points": pts, "severity": "low"})
        else:
            pts = 0
        score += pts

        # 4. Temperature & Wind (max 10 + 8)
        min_temp = float(th.get("ideal_temp_min", 24))
        if temp < min_temp - 4:
            pts = 10
            factors.append({"factor": "Cool Temperature Slows Evaporation", "value": f"{temp:.1f} °C", "impact_points": pts, "severity": "medium"})
        elif temp < min_temp:
            pts = 5
            factors.append({"factor": "Slightly Cool Drying Temp", "value": f"{temp:.1f} °C", "impact_points": pts, "severity": "low"})
        else:
            pts = 0
        score += pts

        min_wind = float(th.get("min_wind", 5))
        if wind < min_wind:
            pts = 8
            factors.append({"factor": "Low Wind / Poor Natural Ventilation", "value": f"{wind:.1f} km/h", "impact_points": pts, "severity": "medium"})
            score += pts
        elif wind >= 10 and rain_prob < rp_caution:
            factors.append({"factor": "Good Airflow for Moisture Removal", "value": f"{wind:.1f} km/h", "impact_points": -4, "severity": "favourable"})
            score = max(0.0, score - 4)

        # 5. Upcoming 48h forecast pressure (max 10)
        if fc_rain_prob >= 60 or fc_rh >= 75:
            pts = 10
            factors.append({"factor": "Unfavourable 48h Forecast Window", "value": f"Peak Rain {fc_rain_prob:.0f}% / Avg RH {fc_rh:.0f}%", "impact_points": pts, "severity": "high"})
            score += pts
        elif fc_rain_prob >= 35 or fc_rh >= 65:
            pts = 5
            factors.append({"factor": "Cautionary 48h Forecast Trend", "value": f"Peak Rain {fc_rain_prob:.0f}% / Avg RH {fc_rh:.0f}%", "impact_points": pts, "severity": "medium"})
            score += pts

        score = round(min(100.0, max(0.0, score)), 1)
        if score >= 60:
            level = "HIGH"
        elif score >= 32:
            level = "MEDIUM"
        else:
            level = "LOW"

        return {
            "rule_risk_level": level,
            "rule_risk_score": score,
            "contributing_factors": sorted(factors, key=lambda x: x["impact_points"], reverse=True),
        }

    def predict(self, payload: dict) -> dict:
        baseline = self.evaluate_rule_baseline(payload)
        engine = "rule_based_baseline"
        final_level = baseline["rule_risk_level"]
        final_score = baseline["rule_risk_score"]
        ml_probabilities = None

        if self.model is not None:
            df = pd.DataFrame(
                [
                    {
                        "temperature": float(payload["temperature"]),
                        "humidity": float(payload["humidity"]),
                        "rain_probability": float(payload["rain_probability"]),
                        "expected_rainfall": float(payload["expected_rainfall"]),
                        "wind_speed": float(payload["wind_speed"]),
                        "forecast_humidity_avg": float(payload.get("forecast_humidity_avg", payload["humidity"])),
                        "forecast_rain_max_prob": float(payload.get("forecast_rain_max_prob", payload["rain_probability"])),
                        "crop_type": payload.get("crop_type", "Wheat"),
                    }
                ]
            )
            classes = list(self.model.classes_)
            probs = self.model.predict_proba(df)[0]
            ml_probabilities = {cls: round(float(p), 4) for cls, p in zip(classes, probs)}
            ml_level = classes[int(probs.argmax())]
            ml_score = (
                ml_probabilities.get("LOW", 0.0) * 15.0
                + ml_probabilities.get("MEDIUM", 0.0) * 48.0
                + ml_probabilities.get("HIGH", 0.0) * 88.0
            )
            # Blend ML model score with transparent baseline for stability & interpretability
            final_score = round(0.6 * ml_score + 0.4 * baseline["rule_risk_score"], 1)
            final_level = ml_level if final_score >= 58 or ml_level == baseline["rule_risk_level"] else baseline["rule_risk_level"]
            engine = "scikit_learn_hybrid"

        return {
            "risk_level": final_level,
            "risk_score": final_score,
            "engine": engine,
            "rule_baseline": baseline,
            "ml_probabilities": ml_probabilities,
            "contributing_factors": baseline["contributing_factors"],
            "disclaimer": SCIENTIFIC_DISCLAIMER,
        }

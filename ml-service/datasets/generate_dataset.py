"""
Generate a reproducible historical-style weather and post-harvest crop drying
benchmark dataset for Madhya Pradesh (Bhopal, Sehore, Vidisha, Raisen) across
five staple crops: Wheat, Rice, Soybean, Maize, and Gram.

NOTE ON DATA PROVENANCE:
Because real-world labelled post-harvest spoilage datasets tied to village-level
weather telemetry are not yet available locally, this script generates a
transparent synthetic benchmark modeled on typical Central India post-harvest
weather distributions (Rabi & Kharif harvest windows). Labels represent
weather-based drying suitability categories (LOW, MEDIUM, HIGH risk), NOT
direct laboratory grain-moisture measurements.
"""

from pathlib import Path
import numpy as np
import pandas as pd

CROP_PROFILES = {
    "Wheat": {"max_safe_rh": 65.0, "ideal_temp_min": 24.0, "ideal_temp_max": 38.0, "rain_sensitivity": 1.0},
    "Rice": {"max_safe_rh": 68.0, "ideal_temp_min": 25.0, "ideal_temp_max": 37.0, "rain_sensitivity": 1.05},
    "Soybean": {"max_safe_rh": 62.0, "ideal_temp_min": 24.0, "ideal_temp_max": 36.0, "rain_sensitivity": 1.15},
    "Maize": {"max_safe_rh": 64.0, "ideal_temp_min": 23.0, "ideal_temp_max": 37.0, "rain_sensitivity": 1.05},
    "Gram": {"max_safe_rh": 60.0, "ideal_temp_min": 22.0, "ideal_temp_max": 36.0, "rain_sensitivity": 1.1},
}

DISTRICTS = ["Bhopal", "Sehore", "Vidisha", "Raisen"]


def score_weather_suitability(row: dict) -> tuple[str, float]:
    """Transparent baseline scoring used to label the benchmark dataset."""
    prof = CROP_PROFILES[row["crop_type"]]
    score = 0.0

    # Relative humidity contribution (0 - 38 pts)
    rh = row["humidity"]
    if rh >= prof["max_safe_rh"] + 12:
        score += 38.0
    elif rh >= prof["max_safe_rh"]:
        score += 24.0
    elif rh >= prof["max_safe_rh"] - 10:
        score += 12.0
    else:
        score += 4.0

    # Rainfall probability contribution (0 - 30 pts)
    rp = row["rain_probability"] * prof["rain_sensitivity"]
    if rp >= 60:
        score += 30.0
    elif rp >= 30:
        score += 18.0
    elif rp >= 15:
        score += 8.0

    # Expected rainfall mm contribution (0 - 18 pts)
    rain_mm = row["expected_rainfall"] * prof["rain_sensitivity"]
    if rain_mm >= 5.0:
        score += 18.0
    elif rain_mm >= 1.0:
        score += 10.0
    elif rain_mm > 0.1:
        score += 4.0

    # Temperature suitability (0 - 10 pts)
    temp = row["temperature"]
    if temp < prof["ideal_temp_min"] - 4:
        score += 10.0
    elif temp < prof["ideal_temp_min"]:
        score += 5.0

    # Wind ventilation bonus/penalty (-6 to +8 pts)
    wind = row["wind_speed"]
    if wind < 4.0:
        score += 8.0
    elif wind > 10.0 and rp < 30:
        score -= 4.0

    # Upcoming 48h forecast pressure (0 - 12 pts)
    if row["forecast_rain_max_prob"] >= 60 or row["forecast_humidity_avg"] >= 75:
        score += 10.0
    elif row["forecast_rain_max_prob"] >= 35 or row["forecast_humidity_avg"] >= 65:
        score += 5.0

    score = float(np.clip(score, 0.0, 100.0))
    if score >= 60.0:
        return "HIGH", round(score, 2)
    if score >= 32.0:
        return "MEDIUM", round(score, 2)
    return "LOW", round(score, 2)


def generate_dataset(n_samples: int = 1800, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    crops = list(CROP_PROFILES.keys())
    regimes = ["dry_sunny", "moderate_humid", "rain_risk"]
    regime_probs = [0.38, 0.34, 0.28]

    rows = []
    for _ in range(n_samples):
        crop = rng.choice(crops)
        district = rng.choice(DISTRICTS)
        regime = rng.choice(regimes, p=regime_probs)

        if regime == "dry_sunny":
            temp = float(np.clip(rng.normal(32.5, 3.2), 21.0, 43.0))
            humidity = float(np.clip(rng.normal(38.0, 8.5), 18.0, 62.0))
            rain_prob = float(np.clip(rng.normal(8.0, 6.0), 0.0, 28.0))
            expected_rain = float(np.clip(rng.exponential(0.15), 0.0, 1.5)) if rain_prob > 15 else 0.0
            wind = float(np.clip(rng.normal(12.0, 3.5), 4.0, 24.0))
        elif regime == "moderate_humid":
            temp = float(np.clip(rng.normal(27.5, 3.5), 18.0, 36.0))
            humidity = float(np.clip(rng.normal(63.0, 7.0), 48.0, 78.0))
            rain_prob = float(np.clip(rng.normal(34.0, 11.0), 10.0, 60.0))
            expected_rain = float(np.clip(rng.normal(1.4, 1.2), 0.0, 6.0)) if rain_prob > 25 else 0.0
            wind = float(np.clip(rng.normal(7.5, 3.0), 2.0, 18.0))
        else:
            temp = float(np.clip(rng.normal(23.5, 3.0), 15.0, 32.0))
            humidity = float(np.clip(rng.normal(82.0, 6.5), 68.0, 98.0))
            rain_prob = float(np.clip(rng.normal(76.0, 11.0), 50.0, 99.0))
            expected_rain = float(np.clip(rng.gamma(2.5, 3.2), 1.0, 35.0))
            wind = float(np.clip(rng.normal(6.0, 3.5), 1.5, 22.0))

        forecast_rh_avg = float(np.clip(humidity + rng.normal(0.0, 4.5), 18.0, 98.0))
        forecast_rain_max = float(np.clip(rain_prob + rng.normal(4.0, 8.0), 0.0, 100.0))

        row = {
            "district": district,
            "crop_type": crop,
            "temperature": round(temp, 1),
            "humidity": round(humidity, 1),
            "rain_probability": round(rain_prob, 1),
            "expected_rainfall": round(expected_rain, 2),
            "wind_speed": round(wind, 1),
            "forecast_humidity_avg": round(forecast_rh_avg, 1),
            "forecast_rain_max_prob": round(forecast_rain_max, 1),
        }
        risk_label, rule_score = score_weather_suitability(row)
        row["rule_score"] = rule_score
        row["risk_level"] = risk_label
        rows.append(row)

    return pd.DataFrame(rows)


if __name__ == "__main__":
    out_path = Path(__file__).resolve().parent / "drying_risk_dataset.csv"
    df = generate_dataset()
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} records at {out_path}")
    print(df["risk_level"].value_counts())

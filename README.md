# AnajRakshak — AI-Powered Post-Harvest Crop Protection & Weather Risk Intelligence System

> **"Protecting a Farmer's Hard Work Even After Harvesting."**

---

## 1. Project Introduction

**AnajRakshak** is a full-stack agricultural intelligence web application built to help agricultural departments, block extension officers, and institutions reduce post-harvest grain losses caused by unexpected rainfall, excessive relative humidity, and unsuitable open-air drying conditions.

Designed specifically with **small, marginal, and economically weaker farmers** in mind, AnajRakshak does **not** require farmers to own smartphones, expensive IoT moisture sensors, computers, or paid software. Instead, agricultural officers operate a centralized dashboard to monitor villages, run weather-based drying risk assessments, and generate **bilingual (English & Hindi) printable village advisories and PDF notices** for communication via Panchayat boards and local extension channels.

---

## 2. Problem Statement

After weeks of cultivation and harvesting, staple crops (**Wheat, Rice, Soybean, Maize, Gram**) must be dried properly before storage. Sudden unseasonal rainfall, overcast skies, or high ambient humidity can re-wet drying grain and accelerate fungal spoilage and post-harvest losses.

Smallholder farmers often lack timely, crop-specific, actionable drying guidance. AnajRakshak bridges this gap by combining live meteorological forecasts (with a clearly labelled demonstration fallback), crop-specific configurable thresholds, and a transparent AI/ML risk assessment pipeline.

---

## 3. Core Features

- **Editorial Bilingual Landing Page (EN / हिंदी)**: Explains the post-harvest problem, system workflow, social impact for non-smartphone farmers, and interactive 3-scenario preview.
- **Role-Based JWT Authentication**: Supports **Administrator**, **Agricultural Officer**, and **Viewer** roles with bcryptjs password hashing and 1-click demo access.
- **Central Intelligence Dashboard**: Real-time village KPIs, crop-wise risk distribution charts, 7-day humidity/rain forecast curves, recent alerts, and issued advisories.
- **Hierarchical Location Management**: State → District → Block → Village registry seeded with **Madhya Pradesh** (`Bhopal`, `Sehore`, `Vidisha`, `Raisen`) and expandable nationwide.
- **Configurable Crop Profiles**: Pre-seeded for Wheat, Rice, Soybean, Maize, and Gram with cited FAO/ICAR/IRRI safe moisture references and Admin-editable weather thresholds.
- **Live Weather Analysis + Demonstration Mode**: Integrates the **Open-Meteo Forecast API** (no key required) and provides a clearly labelled 3-scenario Demonstration Mode (*Favourable*, *Moderate/Uncertain*, *High Rain Risk*).
- **AI-Based Drying Risk Engine**: Separates dataset generation, Scikit-learn model training/evaluation (`RandomForestClassifier` & `LogisticRegression`), and prediction (`ml-service/`), paired with a transparent rule-based baseline fallback in Node.js.
- **Village-Wise Advisory Generator & Printable PDF**: Generates practical, low-cost precautions (tarpaulins, raised mats, ventilated sheds) in **English & Hindi**, with native A4 Print and PDF download.
- **Interactive Geospatial Risk Map**: Displays monitored villages with Green (Low), Yellow (Medium), and Red (High) markers.
- **Field Verification Loop**: Officers record ground observations (observed drying condition, rainfall impact, notes, verification status).
- **Reports & Analytics**: Daily risk reports, village/crop comparisons, alert history, and working **CSV & PDF exports**.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js 18, Vite 5, Tailwind CSS 3, Lucide React, Recharts, React Router 6, jsPDF |
| **Backend** | Node.js, Express.js, REST APIs, JWT (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB, Mongoose (with automatic seeded in-memory fallback when offline) |
| **AI / ML Service** | Python, FastAPI, Scikit-learn, Pandas, NumPy, Joblib |
| **Weather Data** | Open-Meteo Forecast API + 3-Scenario Demonstration Dataset |

---

## 5. Installation Steps

### Prerequisites
- Node.js v18+ (`npm`)
- Python 3.10+ (optional, for running the standalone ML service)
- MongoDB local service or MongoDB Atlas URI (optional — the backend automatically falls back to a seeded in-memory store if MongoDB is unreachable)

### Clone & Install
```bash
git clone <your-github-repo-url>
cd anajrakshak

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 6. Environment Variables

Copy `.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/anajrakshak
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
ML_SERVICE_URL=http://127.0.0.1:8000
OPENWEATHER_API_KEY=
```

---

## 7. How to Run Frontend

```bash
cd frontend
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

---

## 8. How to Run Backend

```bash
cd backend
npm start
```
The Express REST API runs on `http://localhost:5000`. On startup, if `MONGODB_URI` is connected and empty, collections are automatically seeded.

---

## 9. How to Run the ML Service

```bash
cd ml-service
pip install -r requirements.txt

# 1. Generate the reproducible historical-style weather-drying benchmark dataset
python datasets/generate_dataset.py

# 2. Train & evaluate Scikit-learn models on a held-out 20% test split
python training/train_model.py

# 3. Start the FastAPI prediction service
uvicorn app:app --host 127.0.0.1 --port 8000
```

---

## 10. Demo Credentials

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@anajrakshak.in` | `Admin@123` | Manage users, locations, crop thresholds, settings & all reports |
| **Agricultural Officer** | `officer@anajrakshak.in` | `Officer@123` | Analyze risk, generate village advisories/PDFs, record field logs |
| **Viewer** | `viewer@anajrakshak.in` | `Viewer@123` | View dashboards, weather forecasts, risk map & export reports |

---

## 11. API Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API & database connection status |
| `GET` | `/api/demo/overview` | Public | Landing page summary & 3 demo scenarios |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `POST` | `/api/auth/register` | Public | Register a new Viewer account |
| `GET/POST/PUT/DELETE` | `/api/auth/users` | Admin | Manage institutional user accounts |
| `GET/POST/PUT/DELETE` | `/api/locations` | Auth / Admin | Manage monitored states, districts, blocks, villages |
| `GET` | `/api/locations/:id/weather` | Auth | Live Open-Meteo or demo weather for a village |
| `GET/POST/PUT` | `/api/crops` | Auth / Admin | Manage crops & drying thresholds |
| `GET` | `/api/weather/analyze` | Auth | Weather & 7-day forecast analysis |
| `POST` | `/api/predictions/analyze` | Auth | Run AI/ML or rule-based drying risk prediction |
| `GET` | `/api/predictions/ml-metrics` | Auth | Retrieve Scikit-learn test evaluation metrics |
| `GET/POST` | `/api/advisories` | Auth / Officer | List or generate bilingual village advisories |
| `GET/POST/PUT` | `/api/field-reports` | Auth / Officer | Record & verify field observations |
| `GET` | `/api/dashboard/analytics` | Auth | Aggregated KPIs, charts, alerts & comparisons |
| `GET` | `/api/reports/export.csv` | Auth | Download CSV reports (`risk`, `field`, `advisories`) |

---

## 12. Limitations & Future Scope

- **Scientific Scope**: Risk classifications evaluate *weather-based open-air drying suitability*; they do not directly measure internal grain moisture content or guarantee against spoilage.
- **ML Benchmark Disclosure**: Until multi-season field-verified spoilage logs are accumulated via Module 11, the ML pipeline trains on a reproducible synthetic benchmark derived from Central India weather distributions and transparent agronomic thresholds.
- **Future Scope**: Integration with regional IVR/SMS voice broadcasts in local dialects, district-level IMD gridded radar feeds, and multi-season model retraining from verified Officer Field Reports.

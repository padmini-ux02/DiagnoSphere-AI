# DiagnoSphere AI — Intelligent Disease Prediction & Medical Analytics Platform

DiagnoSphere AI is a production-ready, full-stack healthcare analytics platform designed to predict multiple chronic pathologies, provide Explainable AI (XAI) feature importance metrics (SHAP and LIME surrogate calculations), and compile doctor-friendly reports.

---

## 🎨 Design System & Theme

The platform features a **Clinical Light Mode** designed for optimal visual ergonomics in medical offices and labs:
- **Background**: Warm Cream (`#fdfbf7`)
- **Primary Accents**: Deep Forest Green (`#0f5132` / `#0f766e`)
- **Indicators**: Gold-Bronze (`#b45309`)
- **Text & Contrast**: High-contrast Warm Stone Charcoal (`#1c1917` / `text-stone-900`)

### Layout Navigation
The layout uses a **Sticky Top Navigation Header** (sidebar removed) for maximum workspace width on desktop devices.

---

## 🛠️ Key System Architecture

```mermaid
graph TD
    Client[Next.js App Router UI] -->|JWT Auth Requests| FastAPI[FastAPI Backend Server]
    FastAPI -->|Query logs / History| DB[(PostgreSQL / SQLite fallback)]
    FastAPI -->|Evaluate inputs| Predictor[Predictor Engine]
    Predictor -->|AutoML comparisons| BestModel[Trained ML Classifiers]
    Predictor -->|Compute contributions| XAI[Explainable AI: SHAP & LIME]
    FastAPI -->|Generate pdf report| PDFGen[ReportLab PDF Engine]
```

### Supported Chronic Disease Predictors
The platform's Diagnostic Screener page lists five pathologies using highly visible, color-coded interactive tabs:
1. **Diabetes Mellitus**: Screens fasting glucose tolerance, HbA1c averages, and weight indices (Fuchsia/Violet indicator).
2. **Cardiovascular Health**: Calculates heart disease risk incorporating chest pain type and maximum heart rate values (Rose indicator).
3. **Breast Tumor Malignancy**: Analyzes cellular nucleus radius, area, and texture compactness (Berry/Pink indicator).
4. **Chronic Kidney Risk**: Screens glomerular filtration waste via Serum Creatinine and Specific Gravity (Emerald indicator).
5. **Hepatic Function**: Evaluates direct bilirubin and AST/ALT liver enzyme concentrations (Gold-Bronze indicator).

### Machine Learning & AutoML Engine
The backend implements an **AutoML pipeline** (`backend/app/ml/automl.py`) which automatically generates high-fidelity synthetic clinical data, scales inputs, and tests six core classifiers:
- **Logistic Regression**
- **Random Forest Classifier**
- **XGBoost Classifier**
- **LightGBM Classifier**
- **CatBoost Classifier**
- **Support Vector Machine (SVM)**

The best-performing model based on F1-Score is cached and saved dynamically.

### Explainable AI (XAI)
Every prediction computes feature contributions:
- **SHAP (Shapley Additive exPlanations)**: Calculates how much each biomarker contributed to the final risk score.
- **LIME (Local Interpretable Model-agnostic Explanations)**: Approximates the local decision boundary around the patient parameters.

---

## Setup & Execution Guide

### Option 1: Run Locally (Recommended for Fast Testing)

#### 1. Backend Service
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   python run.py
   ```
   *The backend will automatically create tables in a local SQLite file (`diagnosphere.db`), generate synthetic datasets, and train the best ML classifiers on startup.*
   - API Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

#### 2. Frontend Application
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   - Portal Access: [http://localhost:3000](http://localhost:3000)

---

### Option 2: Orchestrate via Docker Compose

Spin up the entire stack (PostgreSQL database, FastAPI backend, and Next.js frontend) with a single command:
```bash
docker-compose up --build
```
- Frontend client: [http://localhost:3000](http://localhost:3000)
- Backend server: [http://localhost:8000](http://localhost:8000)

---

## Verification & Automated Testing

### Backend Unit Tests
To run Pytest validation (covers registration, security middlewares, predictions, and symptom chatbots):
```bash
cd backend
pytest
```

### Frontend Compilation Checks
Validate the Next.js build compilation:
```bash
cd frontend
npm run build
```

#### Troubleshooting Webpack / Server Modules Error
If Next.js throws `Error: Cannot find module './682.js'` or otherWebpack runtime anomalies during development hot-reloads (due to production `.next` cache pollution), clean and restart:
```powershell
# In PowerShell:
Remove-Item -Recurse -Force .next
npm run dev
```

---

## Compliance & Privacy Logs
The platform implements strict audit trails. Every security event (Login, Registration, Predict execution, OCR Scans, PDF downloads) generates immutable compliance records visible under the **My Profile** tab.

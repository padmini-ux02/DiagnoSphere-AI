import pytest
from fastapi.testclient import TestClient
import sys
import os

# Include app path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.core.database import Base, engine, SessionLocal
from app.models.database_models import User

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    # Setup SQLite test db tables
    Base.metadata.create_all(bind=engine)
    yield
    # Clean up test users
    db = SessionLocal()
    db.query(User).filter(User.email == "testpatient@diagnosphere.ai").delete()
    db.commit()
    db.close()

def test_root_endpoint():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "online"

def test_auth_and_prediction_flow():
    # 1. Register User
    reg_data = {
        "email": "testpatient@diagnosphere.ai",
        "password": "SecurePassword123",
        "full_name": "John Doe"
    }
    res_reg = client.post("/api/v1/auth/register", json=reg_data)
    assert res_reg.status_code in [200, 400] # 400 if already exists in local db
    
    # 2. Login User
    login_data = {
        "username": "testpatient@diagnosphere.ai",
        "password": "SecurePassword123"
    }
    res_login = client.post("/api/v1/auth/login", data=login_data)
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Get Current User Profile
    res_me = client.get("/api/v1/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["email"] == "testpatient@diagnosphere.ai"
    
    # 4. Predict Diabetes
    pred_data = {
        "disease_type": "diabetes",
        "inputs": {
            "Age": 55.0,
            "BloodPressure": 80.0,
            "Cholesterol": 210.0,
            "GlucoseLevel": 140.0,
            "BMI": 29.5,
            "HeartRate": 76.0,
            "HbA1c": 6.8
        }
    }
    res_pred = client.post("/api/v1/predictions/predict", json=pred_data)
    # Check unauthorized error when header is missing
    assert res_pred.status_code == 401
    
    res_pred_auth = client.post("/api/v1/predictions/predict", json=pred_data, headers=headers)
    assert res_pred_auth.status_code == 200
    assert "probability" in res_pred_auth.json()
    assert res_pred_auth.json()["disease_type"] == "diabetes"
    assert "shap_values" in res_pred_auth.json()
    
    # 5. Check Dashboard Analytics
    res_metrics = client.get("/api/v1/analytics/dashboard-metrics", headers=headers)
    assert res_metrics.status_code == 200
    assert res_metrics.json()["total_diagnoses"] >= 1
    
    # 6. Check Assistant response
    chat_data = {
        "message": "I have high glucose level and thirst",
        "prediction_id": res_pred_auth.json()["id"]
    }
    res_chat = client.post("/api/v1/assistant/chat", json=chat_data, headers=headers)
    assert res_chat.status_code == 200
    assert "diabetes" in res_chat.json()["response"].lower()

def test_medical_report_scanner():
    # 1. Login to retrieve token
    login_data = {
        "username": "testpatient@diagnosphere.ai",
        "password": "SecurePassword123"
    }
    res_login = client.post("/api/v1/auth/login", data=login_data)
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Test text report scanner
    text_content = "Patient age: 50. Glucose: 145. BP: 125/85."
    res_text = client.post(
        "/api/v1/predictions/scan-report",
        files={"file": ("report.txt", text_content, "text/plain")},
        headers=headers
    )
    assert res_text.status_code == 200
    extracted_text = res_text.json()["extracted_values"]
    assert extracted_text["Age"] == 50.0
    assert extracted_text["GlucoseLevel"] == 145.0
    assert extracted_text["BloodPressure"] == 85.0
    assert extracted_text["SystolicBP"] == 125.0

    # 3. Test image report scanner (simulated OCR)
    res_img = client.post(
        "/api/v1/predictions/scan-report",
        files={"file": ("my_report.png", b"fake_png_data", "image/png")},
        headers=headers
    )
    assert res_img.status_code == 200
    assert res_img.json()["extracted_values"]["Age"] == 48.0
    assert res_img.json()["extracted_values"]["GlucoseLevel"] == 135.0

    # 4. Test image report scanner with filename override
    res_override = client.post(
        "/api/v1/predictions/scan-report",
        files={"file": ("report_glucose_155_age_62.png", b"fake_png_data", "image/png")},
        headers=headers
    )
    assert res_override.status_code == 200
    assert res_override.json()["extracted_values"]["GlucoseLevel"] == 155.0
    assert res_override.json()["extracted_values"]["Age"] == 62.0


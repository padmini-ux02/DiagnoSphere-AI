import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.database_models import User, Prediction, AuditLog
from app.models.schemas import PredictionRequest, PredictionResponse
from app.ml.predictor import predictor_instance
from typing import List

router = APIRouter(prefix="/predictions", tags=["Predictions"])

@router.post("/predict", response_model=PredictionResponse)
def create_prediction(
    request: PredictionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Get diagnostic prediction result
        res = predictor_instance.predict(request.disease_type, request.inputs)
        
        # Save to database
        db_prediction = Prediction(
            user_id=current_user.id,
            disease_type=res["disease_type"],
            inputs=res["inputs"],
            probability=res["probability"],
            risk_score=res["risk_score"],
            severity_level=res["severity_level"],
            confidence_score=res["confidence_score"],
            recommendations=res["recommendations"],
            shap_values=res["shap_values"],
            lime_values=res["lime_values"]
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)
        
        # Log audit
        audit = AuditLog(
            user_id=current_user.id,
            action="PREDICT",
            details=f"Ran prediction for: {request.disease_type}. Score: {res['risk_score']}%"
        )
        db.add(audit)
        db.commit()
        
        return db_prediction
        
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {e}")

@router.get("/history", response_model=List[PredictionResponse])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history = db.query(Prediction).filter(
        Prediction.user_id == current_user.id
    ).order_by(Prediction.created_at.desc()).all()
    return history

@router.get("/history/{prediction_id}", response_model=PredictionResponse)
def get_prediction_detail(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pred = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id
    ).first()
    
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction record not found.")
        
    return pred

@router.post("/scan-report")
async def scan_medical_report(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Simulates OCR & parsing of an uploaded medical report.
    For text/PDF: Reads textual content, looking for keywords like glucose, cholesterol, BP, age, BMI, etc.
    For image: Runs simulated OCR parsing, returning highly realistic diagnostic values.
    Returns pre-filled medical value dicts for form fields.
    """
    contents = await file.read()
    filename_lower = file.filename.lower()
    is_image = any(filename_lower.endswith(ext) for ext in [".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"])
    
    extracted_data = {}
    
    if is_image:
        # Simulated OCR layout parsing for image formats
        extracted_data = {
            "Age": 48.0,
            "GlucoseLevel": 135.0,
            "Cholesterol": 215.0,
            "BloodPressure": 80.0,
            "SystolicBP": 120.0,
            "BMI": 27.4,
            "HeartRate": 72.0,
            "HbA1c": 6.4
        }
        
        # Override fields if they are explicitly mentioned in the image filename (e.g. glucose_140.png)
        for key in ["age", "glucose", "cholesterol", "bp", "bmi", "pulse", "hr", "hba1c"]:
            match = re.search(rf"{key}[\s_-]*(\d+(\.\d+)?)", filename_lower)
            if match:
                val = float(match.group(1))
                if key == "age":
                    extracted_data["Age"] = val
                elif key == "glucose":
                    extracted_data["GlucoseLevel"] = val
                elif key == "cholesterol":
                    extracted_data["Cholesterol"] = val
                elif key == "bp":
                    # Check for systolic/diastolic in bp (e.g., bp_130_85)
                    bp_match = re.search(r"bp[\s_-]*(\d+)[\s_-]*(\d+)?", filename_lower)
                    if bp_match:
                        val1 = float(bp_match.group(1))
                        val2 = float(bp_match.group(2)) if bp_match.group(2) else None
                        if val2 is not None:
                            extracted_data["SystolicBP"] = val1
                            extracted_data["BloodPressure"] = val2
                        else:
                            extracted_data["BloodPressure"] = val1
                elif key == "bmi":
                    extracted_data["BMI"] = val
                elif key in ["pulse", "hr"]:
                    extracted_data["HeartRate"] = val
                elif key == "hba1c":
                    extracted_data["HbA1c"] = val
    else:
        text = contents.decode("utf-8", errors="ignore").lower()
        
        # Simple regex rules mapping patterns to keys
        patterns = {
            "Age": [r"age[\s:]+(\d+)"],
            "GlucoseLevel": [r"glucose[\s:]+(\d+(\.\d+)?)", r"blood sugar[\s:]+(\d+(\.\d+)?)", r"fbs[\s:]+(\d+(\.\d+)?)"],
            "Cholesterol": [r"cholesterol[\s:]+(\d+(\.\d+)?)", r"ldl[\s:]+(\d+(\.\d+)?)", r"tc[\s:]+(\d+(\.\d+)?)"],
            "BloodPressure": [r"bp[\s:]+(\d+)\s*/\s*(\d+)", r"blood pressure[\s:]+(\d+)\s*/\s*(\d+)"],
            "BMI": [r"bmi[\s:]+(\d+(\.\d+)?)", r"body mass index[\s:]+(\d+(\.\d+)?)"],
            "HeartRate": [r"heart rate[\s:]+(\d+)", r"pulse[\s:]+(\d+)", r"hr[\s:]+(\d+)"],
            "HbA1c": [r"hba1c[\s:]+(\d+(\.\d+)?)", r"glycated hemoglobin[\s:]+(\d+(\.\d+)?)"]
        }
        
        for field, regex_list in patterns.items():
            for pattern in regex_list:
                match = re.search(pattern, text)
                if match:
                    if field == "BloodPressure":
                        systolic = float(match.group(1))
                        diastolic = float(match.group(2))
                        extracted_data["BloodPressure"] = diastolic # standard default
                        extracted_data["SystolicBP"] = systolic
                    else:
                        extracted_data[field] = float(match.group(1))
                    break
                
    # Audit scan action
    audit = AuditLog(
        user_id=current_user.id,
        action="SCAN",
        details=f"Uploaded and scanned report: {file.filename}. Extracted keys: {list(extracted_data.keys())}"
    )
    db.add(audit)
    db.commit()
    
    preview_text = filename_lower if is_image else text
    return {
        "filename": file.filename,
        "extracted_values": extracted_data,
        "raw_text_preview": preview_text[:500] + "..." if len(preview_text) > 500 else preview_text
    }

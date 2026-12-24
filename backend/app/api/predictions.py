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

_ocr_engine = None

def get_ocr_engine():
    global _ocr_engine
    if _ocr_engine is None:
        from rapidocr_onnxruntime import RapidOCR
        _ocr_engine = RapidOCR()
    return _ocr_engine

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
    text = ""
    
    if is_image:
        try:
            import io
            from PIL import Image
            ocr_engine = get_ocr_engine()
            img = Image.open(io.BytesIO(contents)).convert("RGB")
            result, _ = ocr_engine(img)
            if result:
                text = " ".join([line[1] for line in result]).lower()
        except Exception:
            text = ""
        
        if not text:
            text = filename_lower
    else:
        text = contents.decode("utf-8", errors="ignore").lower()
        
    # Regex rules mapping patterns to keys
    patterns = {
        "Age": [r"age[\s:_-]+(\d+)"],
        "GlucoseLevel": [r"glucose[\s:_-]+(\d+(\.\d+)?)", r"blood sugar[\s:_-]+(\d+(\.\d+)?)", r"fbs[\s:_-]+(\d+(\.\d+)?)"],
        "Cholesterol": [r"cholesterol[\s:_-]+(\d+(\.\d+)?)", r"ldl[\s:_-]+(\d+(\.\d+)?)", r"tc[\s:_-]+(\d+(\.\d+)?)"],
        "BloodPressure": [r"bp[\s:_-]+(\d+)\s*/\s*(\d+)", r"blood pressure[\s:_-]+(\d+)\s*/\s*(\d+)"],
        "BMI": [r"bmi[\s:_-]+(\d+(\.\d+)?)", r"body mass index[\s:_-]+(\d+(\.\d+)?)"],
        "HeartRate": [r"heart rate[\s:_-]+(\d+)", r"pulse[\s:_-]+(\d+)", r"hr[\s:_-]+(\d+)"],
        "HbA1c": [r"hba1c[\s:_-]+(\d+(\.\d+)?)", r"glycated hemoglobin[\s:_-]+(\d+(\.\d+)?)"]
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

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.database_models import User, Prediction
from app.ml.predictor import predictor_instance
from typing import Dict, Any

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard-metrics")
def get_dashboard_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns aggregated prediction statistics for the patient portal dashboard.
    Shows distribution of risk categories and progression over time.
    """
    preds = db.query(Prediction).filter(Prediction.user_id == current_user.id).all()
    
    total = len(preds)
    severity_counts = {"Low": 0, "Moderate": 0, "High": 0, "Critical": 0}
    disease_counts = {"diabetes": 0, "heart_disease": 0, "breast_cancer": 0, "kidney_disease": 0, "liver_disease": 0}
    
    historical_trends = []
    
    for p in sorted(preds, key=lambda x: x.created_at):
        severity_counts[p.severity_level] = severity_counts.get(p.severity_level, 0) + 1
        disease_counts[p.disease_type] = disease_counts.get(p.disease_type, 0) + 1
        
        historical_trends.append({
            "id": p.id,
            "date": p.created_at.strftime("%Y-%m-%d %H:%M"),
            "disease_type": p.disease_type,
            "risk_score": p.risk_score,
            "severity": p.severity_level
        })
        
    return {
        "total_diagnoses": total,
        "risk_distribution": severity_counts,
        "disease_breakdown": disease_counts,
        "history_timeline": historical_trends
    }

@router.get("/model-performance/{disease_type}")
def get_model_performance(
    disease_type: str,
    current_user: User = Depends(get_current_user)
):
    """
    Returns model validation performance charts (ROC, CM, feature importance, AutoML comparisons)
    for the selected disease.
    """
    disease_key = disease_type.lower().replace(" ", "_")
    if disease_key not in ["diabetes", "heart_disease", "breast_cancer", "kidney_disease", "liver_disease"]:
        raise HTTPException(status_code=400, detail="Invalid disease type")
        
    try:
        model_data = predictor_instance.load_model(disease_key)
        return {
            "disease_type": disease_key,
            "best_model_name": model_data["model_name"],
            "analytics": model_data["analytics"],
            "metrics_comparison": model_data["metrics_comparison"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch model analytics: {e}")

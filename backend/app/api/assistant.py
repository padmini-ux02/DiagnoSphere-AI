import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.database_models import User, Prediction
from app.models.schemas import ChatRequest, ChatResponse
from typing import List

router = APIRouter(prefix="/assistant", tags=["AI Medical Assistant"])

# Dictionary of symptoms and associated diseases/advice
SYMPTOM_DB = {
    "diabetes": {
        "keywords": ["thirst", "urination", "fatigue", "dry mouth", "weight loss", "blurry vision", "insulin", "sugar", "glucose", "hba1c", "glycemic", "diabetes"],
        "response": (
            "Based on the symptoms of frequent urination, high thirst, fatigue, or unexplained weight loss, these can be classic "
            "clinical indicators of elevated blood glucose levels (hyperglycemia) which are associated with Diabetes. "
            "I highly recommend running our **Diabetes Risk Classifier** by navigating to the prediction portal, "
            "entering your recent HbA1c and glucose blood test values, and consulting a physician for a formal HbA1c test."
        ),
        "suggestions": ["Run Diabetes Classifier", "Learn about HbA1c values", "Healthy diet options"]
    },
    "heart": {
        "keywords": ["chest pain", "angina", "shortness of breath", "palpitations", "dizziness", "heart rate", "cholesterol", "systolic", "bp", "blood pressure", "cardiovascular", "heart"],
        "response": (
            "Symptoms of chest discomfort (angina), shortness of breath, or palpitations can be signs of cardiovascular issues "
            "such as Coronary Artery Disease. These risks are elevated by high cholesterol or hypertension. "
            "Please visit the **Heart Disease Predictor** page to evaluate your risk. If you are experiencing active chest tightness, "
            "pain radiating to your arm or jaw, or severe dyspnea, please seek emergency medical services immediately."
        ),
        "suggestions": ["Run Heart Disease Predictor", "Emergency Contact Info", "Understand blood pressure readings"]
    },
    "kidney": {
        "keywords": ["swelling", "edema", "foamy urine", "nausea", "metallic taste", "kidney", "creatinine", "blood urea", "specific gravity", "albumin", "renal", "ckd"],
        "response": (
            "Foamy urine, swelling in the ankles/feet (edema), fatigue, and metallic taste are symptoms that may suggest "
            "impaired kidney filtration. Elevated Serum Creatinine and Blood Urea levels are key indicators. "
            "You should evaluate your risk using the **Kidney Disease Predictor** which looks at specific gravity and blood chemistry, "
            "and discuss these symptoms with a nephrologist."
        ),
        "suggestions": ["Run Chronic Kidney Disease Predictor", "Kidney-safe diet tips", "Explain creatinine levels"]
    },
    "liver": {
        "keywords": ["jaundice", "yellow skin", "abdominal pain", "dark urine", "itchy skin", "bilirubin", "sgot", "sgpt", "liver", "hepat", "ast", "alt"],
        "response": (
            "Yellowing of the eyes/skin (jaundice), right upper quadrant abdominal swelling, dark urine, or high bilirubin levels "
            "can suggest liver inflammation or hepatic dysfunction. "
            "I recommend completing the **Liver Disease Predictor** assessment to check AST/ALT enzyme indicators, "
            "and avoiding alcohol or hepatotoxic substances."
        ),
        "suggestions": ["Run Liver Disease Predictor", "Hepatitis testing advice", "Liver-safe medications"]
    },
    "breast": {
        "keywords": ["lump", "breast", "mammogram", "tumor", "biopsy", "cancer", "mastectomy", "cells", "radius", "texture", "malignant"],
        "response": (
            "Symptoms such as a palpable breast lump, skin dimpling, nipple changes, or abnormal mammogram findings "
            "require clinical review to exclude malignancy. "
            "You can evaluate these biometric indicators (such as cell nuclear size and texture roughness) using our "
            "**Breast Tumor Malignancy Classifier** on the prediction page. A high-risk prediction warrants a diagnostic core needle biopsy."
        ),
        "suggestions": ["Run Tumor Classifier", "Mammogram guidelines", "Understand biopsy results"]
    }
}

@router.post("/chat", response_model=ChatResponse)
def chat_assistant(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    msg = request.message.lower()
    
    # Check if there is an active prediction to talk about
    prediction_context = ""
    pred = None
    if request.prediction_id:
        pred = db.query(Prediction).filter(
            Prediction.id == request.prediction_id,
            Prediction.user_id == current_user.id
        ).first()
        if pred:
            prediction_context = (
                f" (Context: your recent prediction for {pred.disease_type} showed a "
                f"{pred.risk_score}% probability, categorized as {pred.severity_level} risk)."
            )
            
    # Heuristic match
    matched_disease = None
    for disease, details in SYMPTOM_DB.items():
        if any(keyword in msg for keyword in details["keywords"]):
            matched_disease = details
            break
            
    # Context-aware fallback: if we have an active prediction loaded and the user asks general questions,
    # automatically fallback to matching the active prediction's disease context
    if not matched_disease and pred:
        if any(w in msg for w in ["explain", "why", "what", "how", "tip", "cure", "help", "result", "score", "recommendation"]):
            disease_map = {
                "diabetes": "diabetes",
                "heart_disease": "heart",
                "breast_cancer": "breast",
                "kidney_disease": "kidney",
                "liver_disease": "liver"
            }
            mapped_key = disease_map.get(pred.disease_type)
            if mapped_key in SYMPTOM_DB:
                matched_disease = SYMPTOM_DB[mapped_key]
            
    # Default response builder
    if matched_disease:
        res_text = matched_disease["response"]
        if prediction_context:
            res_text = f"Reviewing your record{prediction_context}. " + res_text
        suggestions = matched_disease["suggestions"]
    else:
        # Check standard conversational prompts
        if "hello" in msg or "hi" in msg:
            res_text = (
                f"Hello {current_user.full_name or 'Patient'}! I am the DiagnoSphere AI Symptom Checker. "
                "You can tell me about any symptoms you're experiencing (e.g., 'high thirst', 'chest tightness', 'swelling feet') "
                "or ask me to explain a diagnostic report. How can I help you manage your health today?"
            )
            suggestions = ["Symptom Checker", "Check My Health History", "Predict a Disease"]
        elif "history" in msg or "previous predictions" in msg:
            preds = db.query(Prediction).filter(Prediction.user_id == current_user.id).all()
            if preds:
                res_text = (
                    f"You have {len(preds)} total prediction records on file. Your latest test was for "
                    f"**{preds[-1].disease_type}** which had a risk category of **{preds[-1].severity_level}** "
                    f"({preds[-1].risk_score}% probability) on {preds[-1].created_at.strftime('%Y-%m-%d')}. "
                    "You can view complete detail on your history tab or export them to PDF."
                )
                suggestions = ["View Medical History", "Export History to PDF"]
            else:
                res_text = "You don't have any prediction records on file yet. Let's perform a prediction to get started!"
                suggestions = ["Predict Diabetes", "Predict Heart Disease"]
        else:
            res_text = (
                "Thank you for sharing that. I've noted your query. To help narrow down the advice: "
                "Are you experiencing any specific symptoms like persistent fatigue, headaches, chest pain, "
                "swelling, or jaundice? If you have blood test results, you can upload them or input them "
                "in our predictive classifiers to get an immediate risk prediction and explainable SHAP weights."
            )
            suggestions = ["Check Blood Sugar", "Check Heart Health", "Review Symptoms list"]

    return {
        "response": res_text,
        "suggestions": suggestions
    }

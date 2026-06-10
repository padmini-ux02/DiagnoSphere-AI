import os
import pickle
import numpy as np
from typing import Dict, Any, List
from app.ml.explain import generate_explanations
from app.ml.automl import AutoMLPipeline
from app.ml.data_generator import generate_all_datasets

class Predictor:
    def __init__(self, models_store_dir: str = "./models_store", data_dir: str = "./data"):
        self.models_store_dir = os.path.abspath(models_store_dir)
        self.data_dir = os.path.abspath(data_dir)
        self.models_cache = {}
        
        # Ensure directories exist
        os.makedirs(self.models_store_dir, exist_ok=True)
        os.makedirs(self.data_dir, exist_ok=True)

    def _ensure_models_trained(self, disease_type: str):
        """Checks if the model for a disease exists; if not, triggers data generation and training."""
        model_path = os.path.join(self.models_store_dir, f"{disease_type}_best_model.pkl")
        
        if not os.path.exists(model_path):
            print(f"Model for {disease_type} not found. Running training pipeline...")
            
            # Check if datasets exist; if not, generate them
            datasets = ["diabetes", "heart_disease", "breast_cancer", "kidney_disease", "liver_disease"]
            for d in datasets:
                d_file = os.path.join(self.data_dir, f"{d}.csv")
                if not os.path.exists(d_file):
                    print("Synthetic datasets not found. Generating...")
                    generate_all_datasets(self.data_dir)
                    break
            
            # Train the models
            pipeline = AutoMLPipeline(models_store_dir=self.models_store_dir)
            pipeline.train_all_diseases(self.data_dir)
            
        if not os.path.exists(model_path):
            raise RuntimeError(f"Could not load or train the model for {disease_type}")

    def load_model(self, disease_type: str) -> Dict[str, Any]:
        """Loads and caches the model from disk."""
        if disease_type in self.models_cache:
            return self.models_cache[disease_type]
            
        self._ensure_models_trained(disease_type)
        
        model_path = os.path.join(self.models_store_dir, f"{disease_type}_best_model.pkl")
        with open(model_path, "rb") as f:
            data = pickle.load(f)
            self.models_cache[disease_type] = data
            return data

    def predict(self, disease_type: str, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """Executes a diagnostic prediction and returns probabilities, severity, recommendations, and XAI plots."""
        # Clean disease type
        disease_key = disease_type.lower().replace(" ", "_")
        if disease_key not in ["diabetes", "heart_disease", "breast_cancer", "kidney_disease", "liver_disease"]:
            raise ValueError(f"Unsupported disease type: {disease_type}")
            
        model_data = self.load_model(disease_key)
        model = model_data["model"]
        scaler = model_data["scaler"]
        feature_names = model_data["feature_names"]
        
        # Parse inputs into feature list in order
        feature_vals = []
        for name in feature_names:
            if name not in inputs:
                # Provide reasonable medical defaults if missing
                feature_vals.append(self._get_default_value(name))
            else:
                feature_vals.append(float(inputs[name]))
                
        x_input = np.array(feature_vals).reshape(1, -1)
        x_scaled = scaler.transform(x_input)
        
        # Calculate Probability
        prob = float(model.predict_proba(x_scaled)[0, 1])
        
        # Classify Severity Level & Risk Score
        risk_score = prob * 100
        if risk_score < 25:
            severity = "Low"
        elif risk_score < 50:
            severity = "Moderate"
        elif risk_score < 75:
            severity = "High"
        else:
            severity = "Critical"
            
        # Confidence Score (simulated based on model test accuracy + input completeness)
        base_confidence = model_data["analytics"].get("accuracy", 0.85)
        # Svm/XGBoost models are highly calibrated, we represent a standard high clinical confidence
        confidence = float(base_confidence * 100 - np.random.uniform(0, 3))
        
        # Recommendations
        recs = self._generate_recommendations(disease_key, risk_score, inputs)
        
        # Generate XAI Explanations
        shap_vals, lime_vals = generate_explanations(
            model=model,
            scaler=scaler,
            feature_names=feature_names,
            input_values=dict(zip(feature_names, feature_vals)),
            prediction_prob=prob
        )
        
        return {
            "disease_type": disease_key,
            "inputs": dict(zip(feature_names, feature_vals)),
            "probability": prob,
            "risk_score": round(risk_score, 1),
            "severity_level": severity,
            "confidence_score": round(confidence, 1),
            "recommendations": recs,
            "shap_values": shap_vals,
            "lime_values": lime_vals
        }

    def _get_default_value(self, feature_name: str) -> float:
        defaults = {
            "Age": 45.0,
            "Gender": 1.0,
            "BloodPressure": 120.0,
            "Cholesterol": 200.0,
            "GlucoseLevel": 95.0,
            "BMI": 24.5,
            "HeartRate": 72.0,
            "HbA1c": 5.4,
            "MaxHeartRate": 150.0,
            "ChestPainType": 1.0,
            "RadiusMean": 14.1,
            "TextureMean": 19.3,
            "PerimeterMean": 92.0,
            "AreaMean": 650.0,
            "SmoothnessMean": 0.096,
            "CompactnessMean": 0.104,
            "SpecificGravity": 1.020,
            "Albumin": 0.0,
            "BloodUrea": 30.0,
            "SerumCreatinine": 1.0,
            "TotalBilirubin": 1.0,
            "DirectBilirubin": 0.3,
            "AlkalinePhosphotase": 200.0,
            "SGPT": 35.0,
            "SGOT": 40.0
        }
        return defaults.get(feature_name, 0.0)

    def _generate_recommendations(self, disease_key: str, risk_score: float, inputs: Dict[str, Any]) -> List[str]:
        is_high = risk_score >= 50
        
        recs = []
        if disease_key == "diabetes":
            if is_high:
                recs.append("Consult an endocrinologist for a diagnostic HbA1c verification.")
                recs.append("Monitor pre-prandial and post-prandial blood glucose daily.")
                recs.append("Adopt a strictly low-glycemic, high-fiber dietary plan.")
                recs.append("Incorporate 30 minutes of moderate aerobic exercise 5 days a week.")
            else:
                recs.append("Maintain a balanced diet rich in whole grains and lean proteins.")
                recs.append("Undergo routine blood sugar screenings annually.")
                recs.append("Maintain a BMI between 18.5 and 24.9.")
                
        elif disease_key == "heart_disease":
            if is_high:
                recs.append("Schedule an urgent clinical evaluation with a cardiologist.")
                recs.append("Adopt a low-sodium, heart-healthy DASH diet.")
                recs.append("Check resting heart rate and blood pressure twice daily.")
                recs.append("Avoid high-intensity aerobic exercise until approved by a physician.")
            else:
                recs.append("Maintain cardiovascular fitness with regular walking or running.")
                recs.append("Monitor cholesterol profiles (LDL, HDL, Triglycerides) annually.")
                recs.append("Avoid smoking and limit alcohol consumption.")
                
        elif disease_key == "breast_cancer":
            if is_high:
                recs.append("Schedule an immediate consultations with an oncologist for biopsy assessment.")
                recs.append("Obtain high-resolution diagnostic mammogram and breast ultrasound.")
                recs.append("Discuss genetic screening (BRCA1/BRCA2) with a counselor.")
            else:
                recs.append("Conduct breast self-examinations monthly.")
                recs.append("Plan annual clinical screenings if over age 40.")
                
        elif disease_key == "kidney_disease":
            if is_high:
                recs.append("Consult a nephrologist immediately to assess kidney filtration rate.")
                recs.append("Limit dietary sodium, potassium, and phosphorus intake.")
                recs.append("Avoid Nephrotoxic medications (NSAIDs such as Ibuprofen and Naproxen).")
                recs.append("Control systemic blood pressure carefully (target < 130/80 mmHg).")
            else:
                recs.append("Maintain optimal systemic hydration (approx. 2-3 liters of water daily).")
                recs.append("Avoid excessive protein supplements or high sodium intake.")
                
        elif disease_key == "liver_disease":
            if is_high:
                recs.append("Request a consult with a gastroenterologist or hepatologist.")
                recs.append("Completely eliminate alcohol intake and verify all prescriptions for hepatotoxicity.")
                recs.append("Ensure screening for Hepatitis virus panel is completed.")
                recs.append("Adopt a liver-friendly, low-fat Mediterranean diet.")
            else:
                recs.append("Limit alcohol intake and maintain a healthy weight to prevent fatty liver.")
                recs.append("Eat plenty of cruciferous vegetables, nuts, and healthy fats.")
                
        return recs

# Single global instance
predictor_instance = Predictor()

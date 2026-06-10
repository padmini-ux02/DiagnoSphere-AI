import os
import pickle
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_curve, auc

# Graceful imports of advanced boosting libraries
AVAILABLE_MODELS = {}

# 1. Logistic Regression (sklearn)
from sklearn.linear_model import LogisticRegression
AVAILABLE_MODELS["Logistic Regression"] = LogisticRegression

# 2. Random Forest (sklearn)
from sklearn.ensemble import RandomForestClassifier
AVAILABLE_MODELS["Random Forest"] = RandomForestClassifier

# 3. SVM (sklearn)
from sklearn.svm import SVC
AVAILABLE_MODELS["Support Vector Machine"] = lambda: SVC(probability=True, random_state=42)

# 4. XGBoost
try:
    import xgboost as xgb
    AVAILABLE_MODELS["XGBoost"] = lambda: xgb.XGBClassifier(use_label_encoder=False, eval_metric="logloss", random_state=42)
except ImportError:
    print("Warning: xgboost not available. Skipping XGBoost model.")

# 5. LightGBM
try:
    import lightgbm as lgb
    AVAILABLE_MODELS["LightGBM"] = lambda: lgb.LGBMClassifier(random_state=42, verbose=-1)
except ImportError:
    print("Warning: lightgbm not available. Skipping LightGBM model.")

# 6. CatBoost
try:
    import catboost as cb
    AVAILABLE_MODELS["CatBoost"] = lambda: cb.CatBoostClassifier(random_state=42, verbose=0)
except ImportError:
    print("Warning: catboost not available. Skipping CatBoost model.")


class AutoMLPipeline:
    def __init__(self, models_store_dir: str = "./models_store"):
        self.models_store_dir = models_store_dir
        os.makedirs(models_store_dir, exist_ok=True)

    def train_disease_models(self, data_path: str, disease_type: str):
        """
        Train and evaluate all available models on the given dataset,
        select the best model, and save it.
        """
        if not os.path.exists(data_path):
            raise FileNotFoundError(f"Dataset not found at {data_path}")

        df = pd.read_csv(data_path)
        X = df.drop(columns=["Target"])
        y = df["Target"]

        # Train-Test Split
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

        # Scale Features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        best_score = -1
        best_model_name = None
        best_model_obj = None
        metrics_comparison = {}
        model_analytics = {}

        # Evaluate all available classifiers
        for name, cls_init in AVAILABLE_MODELS.items():
            try:
                model = cls_init()
                # Run Cross-Validation
                scores = cross_val_score(model, X_train_scaled, y_train, cv=5, scoring="f1")
                cv_f1 = np.mean(scores)
                
                # Fit model
                model.fit(X_train_scaled, y_train)
                
                # Evaluate on Test set
                y_pred = model.predict(X_test_scaled)
                y_prob = model.predict_proba(X_test_scaled)[:, 1]
                
                acc = accuracy_score(y_test, y_pred)
                prec = precision_score(y_test, y_pred, zero_division=0)
                rec = recall_score(y_test, y_pred, zero_division=0)
                f1 = f1_score(y_test, y_pred, zero_division=0)
                
                metrics_comparison[name] = {
                    "cv_f1": float(cv_f1),
                    "accuracy": float(acc),
                    "precision": float(prec),
                    "recall": float(rec),
                    "f1": float(f1)
                }

                # Keep track of best model based on F1 Score
                if f1 > best_score:
                    best_score = f1
                    best_model_name = name
                    best_model_obj = model
                    
                    # Compute analytics for the best model
                    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
                    fpr, tpr, _ = roc_curve(y_test, y_prob)
                    roc_auc = auc(fpr, tpr)
                    
                    # Calculate Feature Importance for best model
                    feature_importances = {}
                    if hasattr(model, "feature_importances_"):
                        importances = model.feature_importances_
                    elif hasattr(model, "coef_"):
                        importances = np.abs(model.coef_[0])
                    else:
                        importances = np.ones(X.shape[1]) / X.shape[1] # Flat default if no support
                        
                    for col, imp in zip(X.columns, importances):
                        feature_importances[col] = float(imp)

                    # Normalize importances so they sum to 1
                    total_imp = sum(feature_importances.values())
                    if total_imp > 0:
                        feature_importances = {k: v / total_imp for k, v in feature_importances.items()}

                    model_analytics = {
                        "accuracy": float(acc),
                        "precision": float(prec),
                        "recall": float(rec),
                        "f1": float(f1),
                        "confusion_matrix": {
                            "tn": int(tn),
                            "fp": int(fp),
                            "fn": int(fn),
                            "tp": int(tp)
                        },
                        "roc_curve": {
                            "fpr": [float(val) for val in fpr],
                            "tpr": [float(val) for val in tpr],
                            "auc": float(roc_auc)
                        },
                        "feature_importance": feature_importances
                    }
            except Exception as e:
                print(f"Failed to train model {name}: {e}")

        if best_model_obj is None:
            raise RuntimeError("Failed to train any machine learning models.")

        # Save Best Model, Scaler and Metadata
        model_filename = f"{disease_type}_best_model.pkl"
        model_path = os.path.join(self.models_store_dir, model_filename)
        
        with open(model_path, "wb") as f:
            pickle.dump({
                "model_name": best_model_name,
                "model": best_model_obj,
                "scaler": scaler,
                "feature_names": list(X.columns),
                "analytics": model_analytics,
                "metrics_comparison": metrics_comparison
            }, f)
            
        print(f"Best model for {disease_type} is {best_model_name} (F1: {best_score:.4f}). Saved to {model_path}")
        return best_model_name, model_analytics, metrics_comparison

    def train_all_diseases(self, data_dir: str = "./data"):
        results = {}
        diseases = ["diabetes", "heart_disease", "breast_cancer", "kidney_disease", "liver_disease"]
        for disease in diseases:
            data_file = os.path.join(data_dir, f"{disease}.csv")
            best_name, analytics, comparison = self.train_disease_models(data_file, disease)
            results[disease] = {
                "best_model": best_name,
                "analytics": analytics,
                "comparison": comparison
            }
        return results

if __name__ == "__main__":
    # Test runner
    pipeline = AutoMLPipeline()
    pipeline.train_all_diseases("./data")

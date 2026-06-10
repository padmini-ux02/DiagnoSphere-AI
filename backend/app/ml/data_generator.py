import pandas as pd
import numpy as np
import os

def generate_all_datasets(data_dir: str = "./data"):
    os.makedirs(data_dir, exist_ok=True)
    
    # Set random seed for reproducibility
    np.random.seed(42)
    n_samples = 1000
    
    # 1. DIABETES DATASET
    # Features: Age, BloodPressure, Cholesterol, GlucoseLevel, BMI, HeartRate, HbA1c, Insulin
    glucose = np.random.normal(105, 30, n_samples)
    bmi = np.random.normal(27, 6, n_samples)
    age = np.random.uniform(18, 80, n_samples)
    bp = np.random.normal(75, 10, n_samples)
    chol = np.random.normal(200, 40, n_samples)
    hr = np.random.normal(72, 12, n_samples)
    hba1c = np.random.normal(5.5, 1.2, n_samples)
    
    # Probability depends on glucose, BMI, age, HbA1c
    p_diabetes = 1 / (1 + np.exp(-(
        -8.0 
        + 0.04 * (glucose - 100) 
        + 0.15 * (bmi - 25) 
        + 0.03 * (age - 40) 
        + 1.8 * (hba1c - 5.5)
    )))
    target_diabetes = (np.random.rand(n_samples) < p_diabetes).astype(int)
    
    df_diabetes = pd.DataFrame({
        "Age": age.round(1),
        "BloodPressure": bp.round(1),
        "Cholesterol": chol.round(1),
        "GlucoseLevel": glucose.round(1),
        "BMI": bmi.round(1),
        "HeartRate": hr.round(1),
        "HbA1c": hba1c.round(1),
        "Target": target_diabetes
    })
    df_diabetes.to_csv(os.path.join(data_dir, "diabetes.csv"), index=False)

    # 2. HEART DISEASE DATASET
    # Features: Age, Gender, BloodPressure, Cholesterol, MaxHeartRate, ChestPainType, ECG, ExerciseAngina
    age_hd = np.random.uniform(30, 75, n_samples)
    gender_hd = np.random.choice([0, 1], size=n_samples, p=[0.4, 0.6]) # 1 = male, 0 = female
    bp_hd = np.random.normal(130, 20, n_samples)
    chol_hd = np.random.normal(240, 50, n_samples)
    max_hr = np.random.normal(150, 20, n_samples) - 0.5 * (age_hd - 40)
    cp_type = np.random.choice([0, 1, 2, 3], size=n_samples, p=[0.5, 0.2, 0.2, 0.1]) # 0 = asymptomatic (highest risk), 1-3 typical/atypical/non-anginal
    
    p_hd = 1 / (1 + np.exp(-(
        -6.0
        + 0.05 * (age_hd - 50)
        + 0.01 * (chol_hd - 200)
        + 0.02 * (bp_hd - 120)
        - 0.04 * (max_hr - 150)
        + 0.8 * (gender_hd)
        - 1.2 * (cp_type)
    )))
    target_hd = (np.random.rand(n_samples) < p_hd).astype(int)
    
    df_hd = pd.DataFrame({
        "Age": age_hd.round(1),
        "Gender": gender_hd,
        "BloodPressure": bp_hd.round(1),
        "Cholesterol": chol_hd.round(1),
        "MaxHeartRate": max_hr.round(1),
        "ChestPainType": cp_type,
        "Target": target_hd
    })
    df_hd.to_csv(os.path.join(data_dir, "heart_disease.csv"), index=False)

    # 3. BREAST CANCER DATASET
    # Features: RadiusMean, TextureMean, PerimeterMean, AreaMean, SmoothnessMean, CompactnessMean
    radius = np.random.normal(14.0, 3.5, n_samples)
    texture = np.random.normal(19.0, 4.3, n_samples)
    perimeter = radius * 6.28 + np.random.normal(0, 2, n_samples)
    area = np.pi * (radius ** 2) + np.random.normal(0, 15, n_samples)
    smoothness = np.random.normal(0.096, 0.014, n_samples)
    compactness = np.random.normal(0.104, 0.052, n_samples)
    
    p_bc = 1 / (1 + np.exp(-(
        -10.0
        + 0.8 * (radius - 14)
        + 0.2 * (texture - 19)
        + 0.005 * (area - 600)
        + 15.0 * (smoothness - 0.096)
    )))
    target_bc = (np.random.rand(n_samples) < p_bc).astype(int)
    
    df_bc = pd.DataFrame({
        "RadiusMean": radius.round(3),
        "TextureMean": texture.round(3),
        "PerimeterMean": perimeter.round(3),
        "AreaMean": area.round(3),
        "SmoothnessMean": smoothness.round(3),
        "CompactnessMean": compactness.round(3),
        "Target": target_bc
    })
    df_bc.to_csv(os.path.join(data_dir, "breast_cancer.csv"), index=False)

    # 4. KIDNEY DISEASE DATASET
    # Features: Age, BloodPressure, SpecificGravity, Albumin, Sugar, BloodUrea, SerumCreatinine
    age_kd = np.random.uniform(20, 75, n_samples)
    bp_kd = np.random.normal(76, 12, n_samples)
    sg = np.random.choice([1.005, 1.010, 1.015, 1.020, 1.025], size=n_samples, p=[0.05, 0.15, 0.2, 0.4, 0.2])
    al = np.random.choice([0, 1, 2, 3, 4], size=n_samples, p=[0.7, 0.1, 0.1, 0.05, 0.05])
    bu = np.random.lognormal(3.8, 0.5, n_samples) # normal ~ 10-50, elevated up to 200+
    sc = np.random.lognormal(0.1, 0.6, n_samples) # normal ~ 0.5-1.5, elevated to 10+
    
    p_kd = 1 / (1 + np.exp(-(
        -3.0
        + 0.02 * (age_kd - 45)
        + 0.03 * (bp_kd - 80)
        - 150.0 * (sg - 1.020)
        + 1.5 * al
        + 0.01 * (bu - 40)
        + 1.2 * (sc - 1.0)
    )))
    target_kd = (np.random.rand(n_samples) < p_kd).astype(int)
    
    df_kd = pd.DataFrame({
        "Age": age_kd.round(1),
        "BloodPressure": bp_kd.round(1),
        "SpecificGravity": sg.round(3),
        "Albumin": al,
        "BloodUrea": bu.round(2),
        "SerumCreatinine": sc.round(2),
        "Target": target_kd
    })
    df_kd.to_csv(os.path.join(data_dir, "kidney_disease.csv"), index=False)

    # 5. LIVER DISEASE DATASET
    # Features: Age, Gender, TotalBilirubin, DirectBilirubin, AlkalinePhosphotase, SGPT, SGOT, TotalProteins, Albumin
    age_ld = np.random.uniform(15, 80, n_samples)
    gender_ld = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    tb = np.random.lognormal(0.2, 0.8, n_samples) # Total Bilirubin
    db = tb * 0.4 + np.random.normal(0, 0.1, n_samples) # Direct Bilirubin
    ap = np.random.normal(250, 100, n_samples) # Alkaline Phosphotase
    sgpt = np.random.normal(60, 50, n_samples) # Alamine Aminotransferase
    sgot = np.random.normal(70, 60, n_samples) # Aspartate Aminotransferase
    alb = np.random.normal(3.2, 0.6, n_samples) # Albumin
    
    p_ld = 1 / (1 + np.exp(-(
        -4.0
        + 0.01 * (age_ld - 40)
        + 0.8 * (tb - 1.0)
        + 1.0 * (db - 0.3)
        + 0.003 * (ap - 200)
        + 0.005 * (sgpt - 40)
        + 0.004 * (sgot - 40)
        - 0.8 * (alb - 3.2)
    )))
    target_ld = (np.random.rand(n_samples) < p_ld).astype(int)
    
    df_ld = pd.DataFrame({
        "Age": age_ld.round(1),
        "Gender": gender_ld,
        "TotalBilirubin": tb.round(2),
        "DirectBilirubin": db.round(2),
        "AlkalinePhosphotase": ap.round(1),
        "SGPT": sgpt.round(1),
        "SGOT": sgot.round(1),
        "Albumin": alb.round(2),
        "Target": target_ld
    })
    df_ld.to_csv(os.path.join(data_dir, "liver_disease.csv"), index=False)
    
    print(f"Generated datasets in {data_dir}")

if __name__ == "__main__":
    generate_all_datasets()

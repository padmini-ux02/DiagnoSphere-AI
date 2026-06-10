from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- Authentication Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Prediction Schemas ---
class PredictionRequest(BaseModel):
    disease_type: str = Field(..., description="diabetes, heart_disease, breast_cancer, kidney, liver")
    inputs: Dict[str, Any] = Field(..., description="Key-value pairs matching inputs for the disease type")

class PredictionResponse(BaseModel):
    id: int
    disease_type: str
    inputs: Dict[str, Any]
    probability: float
    risk_score: float
    severity_level: str
    confidence_score: float
    recommendations: List[str]
    shap_values: Optional[Dict[str, float]] = None
    lime_values: Optional[Dict[str, float]] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Chatbot / Assistant Schemas ---
class ChatRequest(BaseModel):
    message: str
    prediction_id: Optional[int] = None
    history: Optional[List[Dict[str, str]]] = None

class ChatResponse(BaseModel):
    response: str
    suggestions: List[str]

# --- Audit Log Schemas ---
class AuditLogResponse(BaseModel):
    id: int
    action: str
    details: Optional[str] = None
    ip_address: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

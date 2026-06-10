import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user", cascade="all, delete-orphan")

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    disease_type = Column(String, nullable=False)  # diabetes, heart_disease, breast_cancer, kidney, liver
    
    # Store inputs as key-value JSON
    inputs = Column(JSON, nullable=False)
    
    # Prediction results
    probability = Column(Float, nullable=False)
    risk_score = Column(Float, nullable=False)
    severity_level = Column(String, nullable=False)  # Low, Moderate, High, Critical
    confidence_score = Column(Float, nullable=False)
    recommendations = Column(JSON, nullable=True)     # List of strings
    
    # XAI results (explainable AI)
    shap_values = Column(JSON, nullable=True)         # Feature contributions
    lime_values = Column(JSON, nullable=True)         # Local model approximation weights
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="predictions")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)           # LOGIN, LOGOUT, PREDICT, EXPORT, SCAN
    details = Column(String, nullable=True)
    ip_address = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="audit_logs")

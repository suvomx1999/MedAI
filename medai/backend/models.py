from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class DiagnosisHistory(BaseModel):
    user_id: str
    symptoms: List[str]
    disease: str
    confidence: float
    severity: str
    dosage: List[dict]
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PredictRequest(BaseModel):
    symptoms: List[str]
    age: int
    temperature: float
    sex: str
    image_findings: Optional[List[dict]] = None

class PredictionDetail(BaseModel):
    disease: str
    confidence: float

class UncertaintyDetail(BaseModel):
    reliability_score: float
    uncertainty_status: str
    is_outlier: bool

class PredictResponse(BaseModel):
    predictions: List[PredictionDetail]
    primary_disease: str
    confidence: float
    severity: str
    dosage: List[dict]
    description: str
    precautions: List[str]
    uncertainty: Optional[UncertaintyDetail] = None

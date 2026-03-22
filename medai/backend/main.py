from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
import os
import httpx
import joblib
import numpy as np
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from database import users_collection, diagnosis_history_collection
from auth import create_access_token, get_password_hash, verify_password, get_current_user
from models import UserCreate, UserResponse, Token, UserLogin, PredictRequest, PredictResponse, PredictionDetail
from medical_data import DISEASE_INFO
from nlp_service import nlp_service
from image_service import image_service
from forecasting_service import forecasting_service
from uncertainty_service import UncertaintyService
from federated_service import federated_service
from geo_service import geo_service
from datetime import timedelta, datetime
from fastapi import File, UploadFile
import json
import pandas as pd
from typing import Optional

# ... rest of imports

GOOGLE_PLACES_API_KEY = os.getenv("GOOGLE_PLACES_API_KEY")

# Global variables for models
models = {}
encoders = {}
uncertainty_service = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global uncertainty_service
    # Load models once at startup
    model_names = ["GaussianNB", "SVC", "RandomForest", "XGBoost", "MLP"]
    for name in model_names:
        models[name] = joblib.load(f"models/{name}.pkl")
    
    encoders["label_encoder"] = joblib.load("models/label_encoder.pkl")
    encoders["symptom_columns"] = joblib.load("models/symptom_columns.pkl")
    encoders["severity_weights"] = joblib.load("models/severity_weights.pkl")
    
    # Initialize uncertainty service
    input_dim = len(encoders["symptom_columns"])
    output_dim = len(encoders["label_encoder"].classes_)
    uncertainty_service = UncertaintyService(input_dim, output_dim)
    
    # Load descriptions and precautions from CSVs
    desc_df = pd.read_csv("data/symptom_Description.csv")
    descriptions = {str(k).strip(): str(v).strip() for k, v in zip(desc_df['Disease'], desc_df['Description'])}
    
    pre_df = pd.read_csv("data/symptom_precaution.csv")
    precautions = {}
    for _, row in pre_df.iterrows():
        disease = str(row['Disease']).strip()
        p_list = [str(row[f'Precaution_{i}']).strip() for i in range(1, 5) if pd.notna(row[f'Precaution_{i}']) and str(row[f'Precaution_{i}']).strip() != '']
        precautions[disease] = p_list
        
    encoders["descriptions"] = descriptions
    encoders["precautions"] = precautions
    
    yield
    # Clean up if needed

app = FastAPI(title="MedAI API", lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to MedAI API"}

# Auth Routes
@app.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user_data.password)
    user_dict = {
        "name": user_data.name,
        "email": user_data.email,
        "hashed_password": hashed_password
    }
    await users_collection.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user_data.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await users_collection.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user_data.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"]
    }

# Prediction Routes
@app.post("/predict", response_model=PredictResponse)
async def predict(request: PredictRequest, current_user: dict = Depends(get_current_user)):
    symptom_cols = encoders["symptom_columns"]
    le = encoders["label_encoder"]
    severity_weights = encoders["severity_weights"]
    
    # Preprocess symptoms
    normalized_symptoms = [sym.strip().replace(' ', '_') for sym in request.symptoms]
    input_vector = [1 if sym in normalized_symptoms else 0 for sym in symptom_cols]
    input_vector = np.array(input_vector).reshape(1, -1)
    
    # Soft-vote ensemble
    probabilities = []
    for model in models.values():
        probabilities.append(model.predict_proba(input_vector)[0])
    
    avg_probabilities = np.mean(probabilities, axis=0)
    top_3_indices = np.argsort(avg_probabilities)[-3:][::-1]
    
    predictions = []
    for idx in top_3_indices:
        predictions.append(
            PredictionDetail(
                disease=le.inverse_transform([idx])[0],
                confidence=float(avg_probabilities[idx])
            )
        )
    
    primary_prediction = predictions[0]
    disease_name = primary_prediction.disease
    final_confidence = primary_prediction.confidence

    # 4. Uncertainty Estimation (Bayesian MC Dropout)
    uncertainty_data = None
    if uncertainty_service:
        # Run uncertainty analysis in a thread to keep API fast
        import asyncio
        loop = asyncio.get_event_loop()
        uncertainty_data = await loop.run_in_executor(None, uncertainty_service.estimate_uncertainty, input_vector[0])
        
        # Safety Trigger: If uncertainty is high (low reliability), adjust confidence
        if uncertainty_data["reliability_score"] < 0.4:
            final_confidence = final_confidence * 0.8 # Penalize confidence for safety
            uncertainty_data["uncertainty_status"] = "Low (Review Required)"

    # Multi-modal fusion: Adjust confidence based on image findings
    if request.image_findings:
        # Check for clinical matches between image findings and primary disease
        # (This is a mock implementation of cross-modal attention)
        for finding in request.image_findings:
            obs = finding.get("observation", "").lower()
            if "blister" in obs and disease_name in ["Chicken pox", "Impetigo", "Fungal infection"]:
                final_confidence = min(0.99, final_confidence + 0.15)
            elif "pigmented" in obs and disease_name in ["Psoriasis", "Acne"]:
                final_confidence = min(0.99, final_confidence + 0.10)
            elif "vascular" in obs and disease_name in ["Varicose veins", "Hypertension"]:
                final_confidence = min(0.99, final_confidence + 0.12)
    
    # Triage logic
    severity_score = sum(severity_weights.get(sym, 0) for sym in normalized_symptoms)
    if severity_score <= 15:
        severity = "mild"
    elif severity_score <= 30:
        severity = "moderate"
    else:
        severity = "severe"
    
    # Get disease info
    desc = encoders["descriptions"].get(disease_name, "No description available.")
    pre = encoders["precautions"].get(disease_name, ["Consult a doctor"])
    
    # Use hardcoded dosage for now as it's not in the CSVs
    dosage_info = DISEASE_INFO.get(disease_name, {"dosage": []}).get("dosage", [])
    
    # Save to history
    history_entry = {
        "user_id": current_user["id"],
        "symptoms": request.symptoms,
        "disease": disease_name,
        "confidence": final_confidence,
        "severity": severity,
        "dosage": dosage_info,
        "created_at": datetime.utcnow()
    }
    await diagnosis_history_collection.insert_one(history_entry)

    # 5. Federated Learning: Simulate Local Knowledge Aggregation
    # Only share non-identifiable prediction metadata for model refinement
    federated_service.aggregate_local_knowledge({
        "disease": disease_name,
        "confidence": final_confidence,
        "is_uncertain": uncertainty_data["reliability_score"] < 0.4 if uncertainty_data else False
    })
    
    return PredictResponse(
        predictions=predictions,
        primary_disease=disease_name,
        confidence=final_confidence,
        severity=severity,
        dosage=dosage_info,
        description=desc,
        precautions=pre,
        uncertainty=uncertainty_data
    )

@app.get("/history")
async def get_history(current_user: dict = Depends(get_current_user)):
    cursor = diagnosis_history_collection.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(10)
    history = []
    async for entry in cursor:
        entry["id"] = str(entry["_id"])
        del entry["_id"]
        # Format datetime for response
        if isinstance(entry.get("created_at"), datetime):
            entry["created_at"] = entry["created_at"].isoformat()
        history.append(entry)
    return history

@app.get("/health/forecast")
async def get_health_forecast(current_user: dict = Depends(get_current_user)):
    """
    Get longitudinal health risk forecast based on diagnosis history.
    """
    cursor = diagnosis_history_collection.find({"user_id": current_user["id"]}).sort("created_at", 1)
    history = await cursor.to_list(length=50)
    
    # Analyze the sequence
    forecast = forecasting_service.calculate_longitudinal_risk(history)
    return forecast

@app.get("/symptoms")
async def get_symptoms():
    return encoders["symptom_columns"]

@app.get("/federated/status")
async def get_federated_status(current_user: dict = Depends(get_current_user)):
    """
    Get the status of the local federated node.
    """
    return federated_service.get_federated_status()

@app.get("/geo/nearby")
async def get_nearby_facilities(
    lat: float, 
    lng: float, 
    facility_type: str = "hospital",
    current_user: dict = Depends(get_current_user)
):
    """
    Get nearby medical facilities based on user location.
    """
    return await geo_service.find_nearby_facilities(lat, lng, facility_type)

@app.post("/nlp/extract")
async def extract_nlp_symptoms(request: dict, current_user: dict = Depends(get_current_user)):
    """
    Extract symptoms from natural language text.
    """
    print(f"NLP Request from user: {current_user.get('email')}")
    text = request.get("text", "")
    if not text:
        return []
    
    # Run heavy NLP in a thread pool to avoid blocking the event loop
    import asyncio
    loop = asyncio.get_event_loop()
    extracted = await loop.run_in_executor(None, nlp_service.extract_symptoms, text)
    return extracted

@app.post("/image/analyze")
async def analyze_image(
    file: UploadFile = File(...), 
    current_user: dict = Depends(get_current_user)
):
    """
    Analyze uploaded medical image for clinical findings.
    """
    contents = await file.read()
    
    # Run heavy image processing in a thread pool
    import asyncio
    loop = asyncio.get_event_loop()
    findings = await loop.run_in_executor(None, image_service.analyze_image, contents)
    
    return findings

@app.get("/hospitals")
async def get_hospitals(
    lat: float, 
    lng: float, 
    disease: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lng}",
        "radius": 5000,
        "type": "hospital",
        "keyword": disease or "hospital",
        "key": GOOGLE_PLACES_API_KEY
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params)
        data = response.json()
        
        if data.get("status") != "OK":
            return []
            
        hospitals = []
        for place in data.get("results", []):
            hospitals.append({
                "name": place.get("name"),
                "address": place.get("vicinity"),
                "rating": place.get("rating", 0),
                "open_now": place.get("opening_hours", {}).get("open_now", False),
                "place_id": place.get("place_id"),
                "maps_url": f"https://www.google.com/maps/place/?q=place_id:{place.get('place_id')}"
            })
            
        # Sort by rating descending
        hospitals.sort(key=lambda x: x["rating"], reverse=True)
        return hospitals

@app.get("/insurance")
async def get_insurance(
    disease: Optional[str] = None, 
    severity: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    try:
        with open("data/insurance_india.json", "r") as f:
            insurance_data = json.load(f)
    except FileNotFoundError:
        return []
    
    filtered_plans = []
    severity_order = {"mild": 0, "moderate": 1, "severe": 2}
    current_severity_val = severity_order.get(severity.lower(), 0) if severity else 0

    for plan in insurance_data:
        # Check if disease matches partially in disease_focus
        disease_match = False
        if disease:
            # Check if the exact disease is in focus OR if any focus disease is a substring
            disease_match = any(disease.lower() in d.lower() or d.lower() in disease.lower() for d in plan.get("disease_focus", []))
        else:
            disease_match = True
            
        # Check if severity is eligible (plan's min_severity should be <= current severity)
        plan_min_severity = plan.get("min_severity", "mild").lower()
        plan_severity_val = severity_order.get(plan_min_severity, 0)
        
        # If user has a severe condition, they can see plans for mild/moderate too
        # But usually specialized plans are for specific severities.
        # Let's show plans where current_severity >= plan_min_severity
        severity_match = current_severity_val >= plan_severity_val
            
        if disease_match and severity_match:
            filtered_plans.append(plan)
            
    # If no specific disease matches, show general top-rated plans
    if not filtered_plans and not disease:
        filtered_plans = insurance_data[:5]
    elif not filtered_plans and disease:
        # Show general plans if no specific disease match found
        filtered_plans = [p for p in insurance_data if "Common Cold" in p.get("disease_focus", [])][:3]

    # Sort by claim settlement ratio descending
    filtered_plans.sort(key=lambda x: x.get("claim_settlement_ratio", 0), reverse=True)
    return filtered_plans

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

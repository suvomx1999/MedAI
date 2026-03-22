# MedAI: Advanced Medical Diagnosis & Health Ecosystem

MedAI is a high-fidelity, full-stack medical diagnosis platform that leverages machine learning to provide clinical-grade symptom analysis, triage scoring, and a comprehensive health resource ecosystem.

## 🚀 Features

### 🧠 Intelligent Diagnosis
- **Soft-Vote Ensemble Learning**: Combines predictions from 5 ML models (XGBoost, Random Forest, SVC, MLP, GaussianNB) for high-accuracy disease identification.
- **Triage & Severity Scoring**: Calculates clinical urgency (Mild, Moderate, Severe) based on symptom severity weights.
- **Normalization Engine**: Standardizes 130+ symptoms for precise feature mapping.

### 🏥 Resource Ecosystem
- **Specialized Hospital Finder**: Integrates with Google Places API to find medical facilities specializing in your specific diagnosis near your location.
- **Curated Insurance Plans**: Matches your diagnosis and severity with 15+ specialized Indian health insurance policies from top providers (Star Health, HDFC ERGO, Niva Bupa, etc.).
- **Medication Guide**: Provides automated dosage and precaution protocols for identified conditions.

### 💎 Premium User Experience
- **Interactive Dashboard**: Track health vitals, diagnostic trends, and recent medical history in a high-fidelity "full-screen" interface.
- **AI Health Assistant**: Persistent chatbot for immediate medical guidance and platform support.
- **Motion-Driven UI**: Built with `framer-motion` for smooth transitions, staggered entries, and interactive micro-interactions.
- **Cinematic Auth**: Immersive video backgrounds for Login and Registration pages.
- **Functional Reports**: Export, share, or print AI-generated medical assessments.

## 🛠️ Tech Stack

### Frontend
- **React (Vite)**: Core framework for high-performance rendering.
- **Tailwind CSS**: Custom "medical tech" design system.
- **Framer Motion**: Advanced UI animations.
- **Lucide React**: Professional clinical iconography.

### Backend
- **FastAPI**: High-performance asynchronous Python API.
- **Motor (MongoDB)**: Non-blocking database operations for user data and diagnosis history.
- **Scikit-learn / XGBoost**: Machine learning pipeline for ensemble predictions.
- **JWT Auth**: Secure, token-based authentication.

## 📦 Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 16+
- MongoDB Atlas Account (or local MongoDB)
- Google Places API Key

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd medai/backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure `.env` file:
   ```env
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_secret_key
   GOOGLE_PLACES_API_KEY=your_api_key
   ```
5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd medai/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 📊 ML Pipeline
The model training pipeline is located in `backend/train_models.py`. It processes the symptom datasets, performs label encoding, and exports the serialized `.pkl` models used by the FastAPI engine.

### 🖼️ Vision Fine-Tuning
MedAI supports fine-tuning the vision engine for specific medical domains like Dermatology (HAM10000) or Radiology (Chest X-ray).

#### 1. Organize Your Datasets
We provide a script `organize_medical_data.py` to prepare specialized datasets for training.
- **For HAM10000**:
  ```python
  from organize_medical_data import organize_ham10000
  organize_ham10000('path/to/HAM10000_metadata.csv', ['path/to/images_part1', 'path/to/images_part2'])
  ```
- **For Chest X-ray**:
  ```python
  from organize_medical_data import organize_chest_xray
  organize_chest_xray('path/to/chest_xray_folder')
  ```

#### 2. Run Fine-Tuning
Once the `clinical_data/` directory is populated:
```bash
python finetune_vision.py
```
The script will:
- Handle **Class Imbalance** automatically using weighted loss.
- Save fine-tuned weights to `models/clinical_resnet_finetuned.pth`.
- Export class names to `models/clinical_classes.json`.

The `ImageService` will automatically detect and load these weights on next startup.

## 🛡️ Medical Disclaimer
MedAI is a clinical-grade simulation and informational tool. It is not a replacement for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider with any questions regarding a medical condition.

---
**MedAI v2.4.0** • Secure Health Network • 256-bit Encryption

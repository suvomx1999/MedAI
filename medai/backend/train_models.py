import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, f1_score
import joblib
import os

# Create models directory
os.makedirs("models", exist_ok=True)

# Load dataset
df = pd.read_csv("data/dataset.csv")

# Preprocessing
# Fill NaN with 0 or empty string
df = df.fillna('')

# Get all unique symptoms
all_symptoms = set()
for col in df.columns[1:]:
    # Strip spaces and replace internal spaces with underscores
    symptoms = df[col].str.strip().str.replace(' ', '_').unique()
    all_symptoms.update(symptoms)

# Remove empty string from symptoms
if '' in all_symptoms:
    all_symptoms.remove('')

all_symptoms = sorted(list(all_symptoms))
print(f"Total unique symptoms: {len(all_symptoms)}")

# Create feature matrix
X = []
for i in range(len(df)):
    row_symptoms = [df.iloc[i, j].strip().replace(' ', '_') for j in range(1, len(df.columns)) if df.iloc[i, j] != '']
    binary_vector = [1 if sym in row_symptoms else 0 for sym in all_symptoms]
    X.append(binary_vector)

X = np.array(X)
y = df.iloc[:, 0].values

# Encode labels
le = LabelEncoder()
y_encoded = le.fit_transform(y)

# Save encoders and columns
joblib.dump(le, "models/label_encoder.pkl")
joblib.dump(all_symptoms, "models/symptom_columns.pkl")

# Save severity weights
severity_df = pd.read_csv("data/Symptom-severity.csv")
severity_weights = dict(zip(severity_df['Symptom'].str.strip(), severity_df['weight']))
joblib.dump(severity_weights, "models/severity_weights.pkl")

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, stratify=y_encoded, random_state=42)

# Define models
models = {
    "GaussianNB": GaussianNB(),
    "SVC": SVC(kernel='rbf', probability=True),
    "RandomForest": RandomForestClassifier(n_estimators=100, random_state=42),
    "XGBoost": XGBClassifier(n_estimators=100, random_state=42),
    "MLP": MLPClassifier(hidden_layer_sizes=(256, 128), max_iter=500, random_state=42)
}

# Train and evaluate
results = []
for name, model in models.items():
    print(f"Training {name}...")
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average='weighted')
    results.append({"Model": name, "Accuracy": acc, "F1-Score": f1})
    joblib.dump(model, f"models/{name}.pkl")

# Print results table
results_df = pd.DataFrame(results)
print("\nModel Performance Table:")
print(results_df.to_string(index=False))

print("\nAll models and encoders saved successfully.")

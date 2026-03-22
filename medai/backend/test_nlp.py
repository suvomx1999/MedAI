from nlp_service import nlp_service
import joblib

# Mock the model list for checking
symptom_list = joblib.load('models/symptom_columns.pkl')

test_sentences = [
    "I have a high fever and a severe headache with chills.",
    "My skin is yellowish and I have dark urine.",
    "I feel itchy and have a skin rash with some blister.",
    "I have chest pain and breathlessness since morning.",
    "I am feeling very tired and have lost my appetite.",
    "I have a cough and continuous sneezing with a runny nose.",
    "My joints are painful and stiff in the morning.",
    "I feel dizzy and have a spinning sensation.", # Edge case: spinning movements
    "I have blurred vision and distorted sight.", # Edge case: blurred_and_distorted_vision
    "I have pain during bowel movements and bloody stool.", # Edge case: pain_during_bowel_movements, bloody_stool
    "My neck is stiff and I have a bad headache.", # Edge case: stiff_neck, headache
    "I am vomiting and have a lot of stomach pain." # Edge case: vomiting, stomach_pain
]

for sentence in test_sentences:
    print(f"\nQuery: {sentence}")
    extracted = nlp_service.extract_symptoms(sentence)
    print(f"Extracted Symptoms: {extracted}")

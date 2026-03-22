import joblib
import numpy as np
from sentence_transformers import SentenceTransformer, util
import os

class NLPService:
    def __init__(self):
        # Using a small, fast model
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.symptom_list = joblib.load('models/symptom_columns.pkl')
        # Clean symptom names for better matching (replace underscores with spaces)
        self.clean_symptoms = [s.replace('_', ' ') for s in self.symptom_list]
        # Precompute symptom embeddings
        self.symptom_embeddings = self.model.encode(self.clean_symptoms, convert_to_tensor=True)

    def extract_symptoms(self, text, threshold=0.35):
        """
        Extract symptoms from natural language text using semantic similarity.
        """
        if not text:
            print("NLP: No text provided")
            return []

        print(f"NLP: Extracting symptoms from: '{text}'")
        # Encode user input
        query_embedding = self.model.encode(text, convert_to_tensor=True)
        
        # Compute cosine similarities between query and all symptoms
        cosine_scores = util.cos_sim(query_embedding, self.symptom_embeddings)[0]
        
        # Find symptoms that exceed the threshold
        extracted = []
        for i, score in enumerate(cosine_scores):
            if score > threshold:
                extracted.append({
                    "symptom": self.symptom_list[i],
                    "score": float(score)
                })
        
        # Sort by score descending
        extracted.sort(key=lambda x: x["score"], reverse=True)
        
        # Return unique symptoms
        results = [item["symptom"] for item in extracted]
        print(f"NLP: Found {len(results)} symptoms: {results}")
        return results

# Singleton instance
nlp_service = NLPService()

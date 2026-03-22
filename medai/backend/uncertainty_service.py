import torch
import torch.nn as nn
import numpy as np
from typing import List, Dict, Tuple

class BayesianMLP(nn.Module):
    def __init__(self, input_dim: int, output_dim: int):
        super(BayesianMLP, self).__init__()
        self.network = nn.Sequential(
            nn.Linear(input_dim, 256),
            nn.ReLU(),
            nn.Dropout(0.3), # Dropout active during training AND inference
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, output_dim)
        )

    def forward(self, x):
        return self.network(x)

class UncertaintyService:
    def __init__(self, input_dim: int, output_dim: int, model_path: str = None):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = BayesianMLP(input_dim, output_dim).to(self.device)
        if model_path:
            # In a real scenario, we'd load trained weights here
            # For now, we'll simulate uncertainty with the architecture
            pass
        self.model.train() # Enable Dropout during inference (MC Dropout)

    def estimate_uncertainty(self, input_vector: np.ndarray, num_samples: int = 50) -> Dict:
        """
        Performs MC Dropout to estimate epistemic uncertainty.
        """
        x = torch.FloatTensor(input_vector).to(self.device)
        if x.dim() == 1:
            x = x.unsqueeze(0)

        outputs = []
        with torch.no_grad():
            for _ in range(num_samples):
                logits = self.model(x)
                probs = torch.nn.functional.softmax(logits, dim=1)
                outputs.append(probs.cpu().numpy())

        outputs = np.array(outputs) # Shape: [num_samples, 1, num_classes]
        
        # 1. Mean Prediction
        mean_probs = np.mean(outputs, axis=0)[0]
        
        # 2. Predictive Entropy (Total Uncertainty)
        entropy = -np.sum(mean_probs * np.log(mean_probs + 1e-10))
        
        # 3. Variance (Standard Deviation across samples)
        # We take the max variance among the predicted classes
        variance = np.std(outputs, axis=0)[0]
        max_variance = float(np.max(variance))
        
        # 4. Reliability Score (Inverse of variance/entropy)
        # Scale: 0 to 1 (1 is highly reliable)
        # Heuristic scaling: Adjusting sensitivity to make variance more impactful
        reliability = max(0, 1.0 - (max_variance * 50.0)) 
        
        status = "High" if reliability > 0.75 else "Moderate" if reliability > 0.4 else "Low"
        
        return {
            "reliability_score": round(float(reliability), 2),
            "uncertainty_status": status,
            "variance": round(float(max_variance), 4),
            "entropy": round(float(entropy), 4),
            "is_outlier": reliability < 0.3
        }

# Global singleton will be initialized in main.py once dimensions are known

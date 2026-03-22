import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict

class HealthForecastingService:
    def __init__(self):
        # Clinical risk weights for chronic progression
        self.risk_weights = {
            "Hypertension": 0.8,
            "Diabetes": 0.85,
            "Heart attack": 0.95,
            "Bronchial Asthma": 0.7,
            "Chronic cholestasis": 0.75,
            "Arthritis": 0.6
        }

    def calculate_longitudinal_risk(self, history: List[Dict]) -> Dict:
        """
        Analyzes a sequence of diagnoses to forecast health risks.
        Simulates an LSTM-based sequence analysis.
        """
        if not history:
            return {
                "overall_risk": 0.1,
                "trend": "Stable",
                "risk_factors": [],
                "forecast_summary": "Insufficient data for accurate forecasting. Complete more assessments to enable AI health tracking."
            }

        # Sort history by date
        sorted_history = sorted(history, key=lambda x: x['created_at'])
        
        # 1. Temporal Decay Analysis (Recent events matter more)
        now = datetime.utcnow()
        weighted_scores = []
        
        for entry in sorted_history:
            days_ago = (now - entry['created_at']).days
            # Exponential decay: weight = e^(-0.05 * days)
            time_weight = np.exp(-0.02 * days_ago)
            
            base_score = 0.5 # Default moderate
            if entry['severity'] == 'mild': base_score = 0.3
            elif entry['severity'] == 'severe': base_score = 0.9
            
            # Disease-specific weight
            disease_weight = self.risk_weights.get(entry['disease'], 0.5)
            
            weighted_scores.append(base_score * disease_weight * time_weight)

        # 2. Sequence Trend Analysis (Mocking LSTM hidden state)
        if len(weighted_scores) > 1:
            trend_val = weighted_scores[-1] - weighted_scores[0]
            if trend_val > 0.1: trend = "Rising Risk"
            elif trend_val < -0.1: trend = "Improving"
            else: trend = "Stable"
        else:
            trend = "Baseline Established"

        # 3. Forecast Chronic Risk
        overall_risk = float(np.mean(weighted_scores)) if weighted_scores else 0.1
        
        # 4. Generate AI Summary
        latest_disease = sorted_history[-1]['disease']
        summary = f"Based on your sequence of {len(history)} assessments, your health profile is currently {trend}. "
        if overall_risk > 0.6:
            summary += f"Recent patterns of {latest_disease} suggest a higher potential for chronic progression. Early specialist intervention is recommended."
        else:
            summary += "No immediate chronic patterns detected. Maintain your current wellness routine."

        return {
            "overall_risk": round(overall_risk, 2),
            "trend": trend,
            "risk_factors": list(set([h['disease'] for h in sorted_history if self.risk_weights.get(h['disease'], 0) > 0.7])),
            "forecast_summary": summary,
            "data_points": [round(s, 2) for s in weighted_scores]
        }

# Singleton instance
forecasting_service = HealthForecastingService()

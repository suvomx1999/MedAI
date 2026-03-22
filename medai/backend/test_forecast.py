from forecasting_service import forecasting_service
from datetime import datetime, timedelta

def test_forecasting():
    print("Testing Health Forecasting Service...")
    
    # 1. Improving Sequence
    improving_history = [
        {"disease": "Hypertension", "severity": "severe", "created_at": datetime.utcnow() - timedelta(days=30)},
        {"disease": "Hypertension", "severity": "moderate", "created_at": datetime.utcnow() - timedelta(days=15)},
        {"disease": "Hypertension", "severity": "mild", "created_at": datetime.utcnow() - timedelta(days=1)}
    ]
    
    # 2. Rising Risk Sequence
    rising_risk_history = [
        {"disease": "Common Cold", "severity": "mild", "created_at": datetime.utcnow() - timedelta(days=60)},
        {"disease": "Bronchial Asthma", "severity": "moderate", "created_at": datetime.utcnow() - timedelta(days=30)},
        {"disease": "Diabetes", "severity": "severe", "created_at": datetime.utcnow() - timedelta(days=5)}
    ]

    print("\n--- Test Case 1: Improving Health ---")
    res1 = forecasting_service.calculate_longitudinal_risk(improving_history)
    print(f"Risk: {res1['overall_risk']}, Trend: {res1['trend']}")
    print(f"AI Summary: {res1['forecast_summary']}")

    print("\n--- Test Case 2: Rising Risk ---")
    res2 = forecasting_service.calculate_longitudinal_risk(rising_risk_history)
    print(f"Risk: {res2['overall_risk']}, Trend: {res2['trend']}")
    print(f"AI Summary: {res2['forecast_summary']}")

if __name__ == "__main__":
    test_forecasting()

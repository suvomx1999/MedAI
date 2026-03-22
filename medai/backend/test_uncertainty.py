
import torch
import numpy as np
from uncertainty_service import UncertaintyService

def test_uncertainty():
    # Mock dimensions: 132 symptoms (common in medical datasets), 41 diseases
    input_dim = 132
    output_dim = 41
    service = UncertaintyService(input_dim, output_dim)

    print("--- 1. Testing Normal In-Distribution Input (Sparse Vector) ---")
    # A vector with a few active symptoms (1s)
    normal_input = np.zeros(input_dim)
    normal_input[10] = 1.0
    normal_input[25] = 1.0
    normal_input[50] = 1.0
    
    result_normal = service.estimate_uncertainty(normal_input)
    print(f"Normal Input Result: {result_normal}")

    print("\n--- 2. Testing Out-of-Distribution (OOD) Input (Random Noise) ---")
    # A vector with random noise (non-binary, high variance)
    ood_input = np.random.rand(input_dim)
    
    result_ood = service.estimate_uncertainty(ood_input)
    print(f"OOD Input Result: {result_ood}")

    print("\n--- 3. Testing High-Symptom Input (Nonsensical Overload) ---")
    # A vector with almost all symptoms active (physically impossible)
    overload_input = np.ones(input_dim)
    
    result_overload = service.estimate_uncertainty(overload_input)
    print(f"Overload Input Result: {result_overload}")

    # Analysis
    print("\n--- Analysis Summary ---")
    print(f"Normal Reliability: {result_normal['reliability_score']}")
    print(f"OOD Reliability: {result_ood['reliability_score']}")
    print(f"Overload Reliability: {result_overload['reliability_score']}")
    
    if result_ood['reliability_score'] < result_normal['reliability_score']:
        print("SUCCESS: OOD input correctly detected as less reliable than normal input.")
    else:
        print("WARNING: OOD input was not significantly less reliable. Check heuristic scaling.")

if __name__ == "__main__":
    test_uncertainty()

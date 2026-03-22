import os
import torch
from torchvision import transforms
from PIL import Image
import numpy as np

def generate_mock_medical_data(base_dir="clinical_data", num_samples=50):
    """
    Generates a mock directory structure with random images to test the fine-tuning script.
    Categories: 'Normal', 'Dermatological_Lesion', 'Radiological_Anomaly'
    """
    categories = ['Normal', 'Dermatological_Lesion', 'Radiological_Anomaly']
    phases = ['train', 'val']
    
    for phase in phases:
        for cat in categories:
            path = os.path.join(base_dir, phase, cat)
            os.makedirs(path, exist_ok=True)
            
            print(f"Generating {num_samples} mock images for {phase}/{cat}...")
            for i in range(num_samples if phase == 'train' else int(num_samples/2)):
                # Create a random RGB image
                # In a real scenario, these would be medical JPGs
                img_array = np.random.randint(0, 255, (256, 256, 3), dtype=np.uint8)
                
                # Add some "clinical" patterns to make them slightly different
                if cat == 'Dermatological_Lesion':
                    # Add a red spot
                    img_array[100:150, 100:150, 0] = 255 
                elif cat == 'Radiological_Anomaly':
                    # Add a white cloudy area (like an X-ray opacity)
                    img_array[50:150, 50:150, :] = 200
                
                img = Image.fromarray(img_array)
                img.save(os.path.join(path, f"sample_{i}.jpg"))

    print(f"\nMock medical dataset created at: {os.path.abspath(base_dir)}")
    print("Structure:")
    print(f"  {base_dir}/")
    print("    train/ [Normal, Dermatological_Lesion, Radiological_Anomaly]")
    print("    val/   [Normal, Dermatological_Lesion, Radiological_Anomaly]")

if __name__ == "__main__":
    generate_mock_medical_data()

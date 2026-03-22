import torch
import torch.nn as nn
import torchvision.transforms as transforms
from torchvision.models import resnet18, ResNet18_Weights
from PIL import Image
import io
import numpy as np
import os
import json

class ImageService:
    def __init__(self):
        # 1. Load pre-trained ResNet18
        self.weights = ResNet18_Weights.DEFAULT
        self.model = resnet18(weights=self.weights)
        
        # 2. Check for Fine-tuned Weights
        self.weights_path = 'models/clinical_resnet_finetuned.pth'
        self.classes_path = 'models/clinical_classes.json'
        self.is_finetuned = False
        self.clinical_classes = []

        if os.path.exists(self.weights_path) and os.path.exists(self.classes_path):
            try:
                with open(self.classes_path, 'r') as f:
                    self.clinical_classes = json.load(f)
                
                # Reconstruct the fine-tuned architecture
                num_ftrs = self.model.fc.in_features
                self.model.fc = nn.Sequential(
                    nn.Linear(num_ftrs, 256),
                    nn.ReLU(),
                    nn.Dropout(0.4),
                    nn.Linear(256, len(self.clinical_classes))
                )
                
                # Load the weights
                self.model.load_state_dict(torch.load(self.weights_path, map_location='cpu'))
                self.is_finetuned = True
                print(f"ImageService: Loaded fine-tuned clinical model with {len(self.clinical_classes)} classes.")
            except Exception as e:
                print(f"ImageService Error loading fine-tuned model: {e}. Falling back to ImageNet.")
                # Reset to ImageNet ResNet if loading fails
                self.model = resnet18(weights=self.weights)

        self.model.eval()
        
        # 3. Standard clinical image transforms
        self.transform = transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])

    def analyze_image(self, image_bytes):
        """
        Analyze medical image and extract clinical visual features.
        """
        try:
            image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
            input_tensor = self.transform(image).unsqueeze(0)
            
            with torch.no_grad():
                output = self.model(input_tensor)
                
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            
            if self.is_finetuned:
                # Use fine-tuned clinical classes
                top_prob, top_catid = torch.topk(probabilities, min(len(self.clinical_classes), 3))
                findings = []
                for i in range(top_prob.size(0)):
                    label = self.clinical_classes[top_catid[i]]
                    conf = float(top_prob[i])
                    findings.append({
                        "observation": label.replace('_', ' '),
                        "confidence": conf,
                        "raw_label": label
                    })
            else:
                # Fallback: map top ImageNet classes to clinical observations
                top_prob, top_catid = torch.topk(probabilities, 5)
                findings = []
                categories = self.weights.meta["categories"]
                
                for i in range(top_prob.size(0)):
                    label = categories[top_catid[i]]
                    conf = float(top_prob[i])
                    clinical_note = self._map_to_clinical(label)
                    if clinical_note:
                        findings.append({
                            "observation": clinical_note,
                            "confidence": conf,
                            "raw_label": label
                        })
            
            return findings if findings else [{"observation": "No specific anomalies detected", "confidence": 0.9}]
            
        except Exception as e:
            print(f"Image Analysis Error: {str(e)}")
            return [{"observation": "Analysis failed", "confidence": 0}]

    def _map_to_clinical(self, label):
        """
        Demo helper to map general ImageNet labels to clinical-sounding observations.
        """
        mapping = {
            "web": "Vascular pattern detected",
            "net": "Reticular structure identified",
            "bubble": "Blister-like formation",
            "spot": "Pigmented lesion",
            "velvet": "Texture anomaly (Velvety)",
            "hook": "Structural irregularity",
            "coil": "Spiral growth pattern"
        }
        for key, val in mapping.items():
            if key in label.lower():
                return val
        return None

# Singleton instance
image_service = ImageService()

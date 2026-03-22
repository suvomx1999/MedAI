import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, models, transforms
from torchvision.models import resnet18, ResNet18_Weights
import os
import time
import copy

def train_clinical_model(data_dir, num_epochs=10, batch_size=32):
    """
    Fine-tunes a ResNet-18 model on a clinical image dataset.
    Expected data_dir structure:
    /data_dir/train/category1/*.jpg
    /data_dir/train/category2/*.jpg
    /data_dir/val/category1/*.jpg
    /data_dir/val/category2/*.jpg
    """
    
    # 1. Define Clinical Image Transforms
    data_transforms = {
        'train': transforms.Compose([
            transforms.RandomResizedCrop(224),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(15),
            transforms.ColorJitter(brightness=0.2, contrast=0.2),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
        'val': transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
    }

    # 2. Load Datasets
    image_datasets = {x: datasets.ImageFolder(os.path.join(data_dir, x), data_transforms[x])
                      for x in ['train', 'val']}
    dataloaders = {x: torch.utils.data.DataLoader(image_datasets[x], batch_size=batch_size,
                                                 shuffle=True, num_workers=4)
                  for x in ['train', 'val']}
    dataset_sizes = {x: len(image_datasets[x]) for x in ['train', 'val']}
    class_names = image_datasets['train'].classes
    device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")

    print(f"Training on device: {device}")
    print(f"Classes found: {class_names}")

    # 3. Initialize Pre-trained ResNet-18
    model = resnet18(weights=ResNet18_Weights.DEFAULT)
    
    # 4. Freeze Early Layers (Feature Extractors)
    # We only want to train the final few layers for medical specificity
    for param in model.parameters():
        param.requires_grad = False

    # 5. Replace Final Fully Connected Layer
    num_ftrs = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Linear(num_ftrs, 256),
        nn.ReLU(),
        nn.Dropout(0.4),
        nn.Linear(256, len(class_names))
    )
    
    model = model.to(device)

    # 6. Loss & Optimizer
    # Handle Class Imbalance
    class_counts = [len(os.listdir(os.path.join(data_dir, 'train', c))) for c in class_names]
    weights = 1.0 / torch.tensor(class_counts, dtype=torch.float)
    weights = weights / weights.sum()
    weights = weights.to(device)
    
    criterion = nn.CrossEntropyLoss(weight=weights)
    
    # Only optimize the parameters of the final layer
    optimizer = optim.Adam(model.fc.parameters(), lr=0.001, weight_decay=1e-4)
    
    # Learning rate scheduler
    exp_lr_scheduler = optim.lr_scheduler.StepLR(optimizer, step_size=7, gamma=0.1)

    # 7. Training Loop
    best_model_wts = copy.deepcopy(model.state_dict())
    best_acc = 0.0

    for epoch in range(num_epochs):
        print(f'Epoch {epoch}/{num_epochs - 1}')
        print('-' * 10)

        for phase in ['train', 'val']:
            if phase == 'train':
                model.train()
            else:
                model.eval()

            running_loss = 0.0
            running_corrects = 0

            for inputs, labels in dataloaders[phase]:
                inputs = inputs.to(device)
                labels = labels.to(device)

                optimizer.zero_grad()

                with torch.set_grad_enabled(phase == 'train'):
                    outputs = model(inputs)
                    _, preds = torch.max(outputs, 1)
                    loss = criterion(outputs, labels)

                    if phase == 'train':
                        loss.backward()
                        optimizer.step()

                running_loss += loss.item() * inputs.size(0)
                running_corrects += torch.sum(preds == labels.data)
            
            if phase == 'train':
                exp_lr_scheduler.step()

            epoch_loss = running_loss / dataset_sizes[phase]
            epoch_acc = running_corrects.double() / dataset_sizes[phase]

            print(f'{phase} Loss: {epoch_loss:.4f} Acc: {epoch_acc:.4f}')

            if phase == 'val' and epoch_acc > best_acc:
                best_acc = epoch_acc
                best_model_wts = copy.deepcopy(model.state_dict())

        print()

    print(f'Best val Acc: {best_acc:4f}')

    # 8. Save Weights
    model.load_state_dict(best_model_wts)
    os.makedirs('models', exist_ok=True)
    torch.save(model.state_dict(), 'models/clinical_resnet_finetuned.pth')
    
    # Save class mapping
    import json
    with open('models/clinical_classes.json', 'w') as f:
        json.dump(class_names, f)
    
    print("Fine-tuning complete. Model saved to models/clinical_resnet_finetuned.pth")

if __name__ == "__main__":
    # To run: train_clinical_model('path_to_your_dataset')
    print("Clinical Fine-tuning script initialized. Usage: train_clinical_model(data_dir)")

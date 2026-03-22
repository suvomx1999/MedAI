import os
import pandas as pd
import shutil
from sklearn.model_selection import train_test_split
from tqdm import tqdm

def organize_ham10000(csv_path, images_dirs, output_dir="clinical_data"):
    """
    Organizes HAM10000 dataset into clinical_data/train and clinical_data/val
    based on the metadata CSV.
    """
    print("Organizing HAM10000 dataset...")
    df = pd.read_csv(csv_path)
    
    # Map lesion type codes to full names for better UI
    lesion_type_dict = {
        'nv': 'Melanocytic_nevi',
        'mel': 'Melanoma',
        'bkl': 'Benign_keratosis-like_lesions',
        'bcc': 'Basal_cell_carcinoma',
        'akiec': 'Actinic_keratoses',
        'vasc': 'Vascular_lesions',
        'df': 'Dermatofibroma'
    }
    df['cell_type'] = df['dx'].map(lesion_type_dict)
    
    # Create image-to-path mapping
    image_path_mapping = {}
    for d in images_dirs:
        for f in os.listdir(d):
            if f.endswith('.jpg'):
                image_path_mapping[f.replace('.jpg', '')] = os.path.join(d, f)

    # Split into train/val
    train_df, val_df = train_test_split(df, test_size=0.2, stratify=df['cell_type'], random_state=42)
    
    for phase, split_df in [('train', train_df), ('val', val_df)]:
        for _, row in tqdm(split_df.iterrows(), total=len(split_df), desc=f"Copying {phase} images"):
            img_id = row['image_id']
            label = row['cell_type']
            
            if img_id in image_path_mapping:
                src = image_path_mapping[img_id]
                dst_dir = os.path.join(output_dir, phase, label)
                os.makedirs(dst_dir, exist_ok=True)
                shutil.copy(src, os.path.join(dst_dir, f"{img_id}.jpg"))

    print(f"HAM10000 organization complete in {output_dir}")

def organize_chest_xray(source_dir, output_dir="clinical_data"):
    """
    Organizes standard Chest X-ray (Kaggle format) into our clinical_data structure.
    Expects source_dir/train/NORMAL, source_dir/train/PNEUMONIA, etc.
    """
    print("Organizing Chest X-ray dataset...")
    phases = ['train', 'val', 'test']
    
    for phase in phases:
        phase_dir = os.path.join(source_dir, phase)
        if not os.path.exists(phase_dir):
            continue
            
        target_phase = 'val' if phase == 'test' else phase # Merge test into val for our pipeline
        
        for category in os.listdir(phase_dir):
            cat_path = os.path.join(phase_dir, category)
            if os.path.isdir(cat_path):
                dst_dir = os.path.join(output_dir, target_phase, f"Chest_Xray_{category}")
                os.makedirs(dst_dir, exist_ok=True)
                
                for f in tqdm(os.listdir(cat_path), desc=f"Copying {category} ({phase})"):
                    if f.lower().endswith(('.png', '.jpg', '.jpeg')):
                        shutil.copy(os.path.join(cat_path, f), os.path.join(dst_dir, f))

    print(f"Chest X-ray organization complete in {output_dir}")

if __name__ == "__main__":
    print("Medical Dataset Organizer initialized.")
    print("Usage examples:")
    print("1. organize_ham10000('metadata.csv', ['images_part1', 'images_part2'])")
    print("2. organize_chest_xray('chest_xray_folder')")

from image_service import image_service
from PIL import Image
import io
import numpy as np

# Create a dummy image (RGB)
dummy_img = Image.fromarray(np.random.randint(0, 255, (300, 300, 3), dtype=np.uint8))
img_byte_arr = io.BytesIO()
dummy_img.save(img_byte_arr, format='PNG')
img_bytes = img_byte_arr.getvalue()

print("Testing ImageService with dummy image...")
findings = image_service.analyze_image(img_bytes)
print(f"Analysis Results: {findings}")

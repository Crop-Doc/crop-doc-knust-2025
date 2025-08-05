import os
import cv2
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator, load_img, img_to_array
import albumentations as A
from collections import Counter
import shutil
from pathlib import Path
import random
from tqdm import tqdm
import json
import hashlib

# Add this import if you don't already have it
from PIL import Image, ImageFile, UnidentifiedImageError

# Add this line near the top of your script to be more permissive with corrupt JPEGs
# This allows PIL to load truncated images
ImageFile.LOAD_TRUNCATED_IMAGES = True

# Set random seeds for reproducibility
np.random.seed(42)
tf.random.set_seed(42)
random.seed(42)

# Configuration
CONFIG = {
    'IMG_SIZE': 224,
    'BATCH_SIZE': 32,
    'TRAIN_SPLIT': 0.7,
    'VAL_SPLIT': 0.15,
    'TEST_SPLIT': 0.15,
    'MIN_IMAGES_PER_CLASS': 10,
    'BLUR_THRESHOLD': 100.0,  # Laplacian variance threshold for blur detection
    'BRIGHTNESS_THRESHOLD': (20, 235),  # Min and max brightness thresholds
}

print("Configuration:", CONFIG)

class ImageQualityAssessment:
    """Class for automated image quality assessment"""

    @staticmethod
    def calculate_blur(image_path):
        """Calculate blur using Laplacian variance"""
        image = cv2.imread(image_path)
        if image is None:
            return 0
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        return cv2.Laplacian(gray, cv2.CV_64F).var()

    @staticmethod
    def calculate_brightness(image_path):
        """Calculate average brightness"""
        image = cv2.imread(image_path)
        if image is None:
            return 0
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        return np.mean(gray)

    @staticmethod
    def is_good_quality(image_path, blur_threshold=100.0, brightness_range=(20, 235)):
        """Check if image meets quality criteria"""
        blur_score = ImageQualityAssessment.calculate_blur(image_path)
        brightness = ImageQualityAssessment.calculate_brightness(image_path)

        is_sharp = blur_score > blur_threshold
        is_well_lit = brightness_range[0] < brightness < brightness_range[1]

        return is_sharp and is_well_lit, {
            'blur_score': blur_score,
            'brightness': brightness,
            'is_sharp': is_sharp,
            'is_well_lit': is_well_lit
        }

class DatasetAnalyzer:
    """Analyze and prepare the dataset"""

    def __init__(self, base_path):
        self.base_path = base_path
        self.dataset_info = {}
        self.quality_report = {}

    def scan_dataset(self):
        """Scan the dataset structure and count images"""
        print("Scanning dataset structure...")

        dataset_info = {
            'crops': {},
            'total_images': 0,
            'total_classes': 0
        }

        # Expected structure: base_path/crop_type/disease_class/images
        print(f"Scanning base directory: {self.base_path}")

        if not os.path.exists(self.base_path):
            print(f"ERROR: Base path does not exist: {self.base_path}")
            return dataset_info

        for crop_dir in os.listdir(self.base_path):
            crop_path = os.path.join(self.base_path, crop_dir)
            print(f"Found directory: {crop_dir}")

            if not os.path.isdir(crop_path):
                print(f"  Skipping {crop_dir} (not a directory)")
                continue

            # Check if this is one of our target crops (case-insensitive)
            crop_lower = crop_dir.lower()
            if crop_lower in ['maize', 'cassava', 'tomato'] and not crop_dir.startswith('.'):
                print(f"  Processing crop: {crop_dir}")
                dataset_info['crops'][crop_dir] = {}

                # Check if crop directory has any subdirectories
                disease_dirs = [d for d in os.listdir(crop_path)
                              if os.path.isdir(os.path.join(crop_path, d)) and not d.startswith('.')]

                if not disease_dirs:
                    print(f"    WARNING: No disease subdirectories found in {crop_dir}")
                    continue

                for disease_dir in disease_dirs:
                    disease_path = os.path.join(crop_path, disease_dir)
                    print(f"    Processing disease class: {disease_dir}")

                    # Count images in this class
                    image_files = [f for f in os.listdir(disease_path)
                                 if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'))]

                    class_name = f"{crop_dir}_{disease_dir}"
                    dataset_info['crops'][crop_dir][disease_dir] = {
                        'count': len(image_files),
                        'class_name': class_name,
                        'path': disease_path
                    }

                    dataset_info['total_images'] += len(image_files)
                    dataset_info['total_classes'] += 1

                    print(f"      Found {len(image_files)} images in {class_name}")
            else:
                print(f"  Skipping {crop_dir} (not a target crop or starts with '.')")

        self.dataset_info = dataset_info

        # Print summary
        print(f"\nDataset scan complete:")
        print(f"  Total crops processed: {len(dataset_info['crops'])}")
        print(f"  Total classes: {dataset_info['total_classes']}")
        print(f"  Total images: {dataset_info['total_images']}")

        for crop, diseases in dataset_info['crops'].items():
            print(f"  {crop}: {len(diseases)} disease classes")

        return dataset_info

    def assess_image_quality(self, sample_size=None):
        """Assess image quality across the dataset"""
        print("Assessing image quality...")

        quality_report = {
            'good_quality': 0,
            'poor_quality': 0,
            'quality_by_class': {},
            'blur_scores': [],
            'brightness_scores': []
        }

        for crop, diseases in self.dataset_info['crops'].items():
            for disease, info in diseases.items():
                class_name = info['class_name']
                class_path = info['path']

                image_files = [f for f in os.listdir(class_path)
                             if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'))]

                # Sample images if sample_size is specified
                if sample_size and len(image_files) > sample_size:
                    image_files = random.sample(image_files, sample_size)

                class_quality = {'good': 0, 'poor': 0, 'details': []}

                for img_file in tqdm(image_files, desc=f"Checking {class_name}"):
                    img_path = os.path.join(class_path, img_file)
                    is_good, details = ImageQualityAssessment.is_good_quality(
                        img_path,
                        CONFIG['BLUR_THRESHOLD'],
                        CONFIG['BRIGHTNESS_THRESHOLD']
                    )

                    if is_good:
                        quality_report['good_quality'] += 1
                        class_quality['good'] += 1
                    else:
                        quality_report['poor_quality'] += 1
                        class_quality['poor'] += 1

                    quality_report['blur_scores'].append(details['blur_score'])
                    quality_report['brightness_scores'].append(details['brightness'])
                    class_quality['details'].append(details)

                quality_report['quality_by_class'][class_name] = class_quality

        self.quality_report = quality_report
        return quality_report

    def visualize_dataset_stats(self):
        """Visualize dataset statistics"""
        # Class distribution
        plt.figure(figsize=(15, 10))

        # Subplot 1: Images per class
        plt.subplot(2, 3, 1)
        class_counts = []
        class_names = []

        for crop, diseases in self.dataset_info['crops'].items():
            for disease, info in diseases.items():
                class_names.append(info['class_name'])
                class_counts.append(info['count'])

        plt.bar(range(len(class_names)), class_counts)
        plt.xticks(range(len(class_names)), class_names, rotation=45, ha='right')
        plt.title('Images per Class')
        plt.ylabel('Number of Images')

        # Subplot 2: Images per crop
        plt.subplot(2, 3, 2)
        crop_counts = {}
        for crop, diseases in self.dataset_info['crops'].items():
            crop_counts[crop] = sum(info['count'] for info in diseases.values())

        plt.pie(crop_counts.values(), labels=crop_counts.keys(), autopct='%1.1f%%')
        plt.title('Distribution by Crop Type')

        # Subplot 3: Quality distribution
        if self.quality_report:
            plt.subplot(2, 3, 3)
            quality_data = [self.quality_report['good_quality'], self.quality_report['poor_quality']]
            plt.pie(quality_data, labels=['Good Quality', 'Poor Quality'], autopct='%1.1f%%')
            plt.title('Image Quality Distribution')

            # Subplot 4: Blur scores distribution
            plt.subplot(2, 3, 4)
            plt.hist(self.quality_report['blur_scores'], bins=50, alpha=0.7)
            plt.axvline(CONFIG['BLUR_THRESHOLD'], color='r', linestyle='--', label='Threshold')
            plt.xlabel('Blur Score (Laplacian Variance)')
            plt.ylabel('Frequency')
            plt.title('Blur Score Distribution')
            plt.legend()

            # Subplot 5: Brightness distribution
            plt.subplot(2, 3, 5)
            plt.hist(self.quality_report['brightness_scores'], bins=50, alpha=0.7)
            plt.axvline(CONFIG['BRIGHTNESS_THRESHOLD'][0], color='r', linestyle='--', label='Min Threshold')
            plt.axvline(CONFIG['BRIGHTNESS_THRESHOLD'][1], color='r', linestyle='--', label='Max Threshold')
            plt.xlabel('Average Brightness')
            plt.ylabel('Frequency')
            plt.title('Brightness Distribution')
            plt.legend()

        plt.tight_layout()
        plt.show()

class AdvancedAugmentation:
    """Advanced data augmentation pipeline"""

    def __init__(self, img_size=224):
        self.img_size = img_size

        # Albumentations pipeline for advanced augmentation
        self.augmentation_pipeline = A.Compose([
            # Geometric transformations
            A.Rotate(limit=30, p=0.5),
            A.HorizontalFlip(p=0.5),
            A.VerticalFlip(p=0.2),
            A.ShiftScaleRotate(shift_limit=0.1, scale_limit=0.2, rotate_limit=15, p=0.5),
            A.ElasticTransform(p=0.3),

            # Color transformations
            A.RandomBrightnessContrast(brightness_limit=0.2, contrast_limit=0.2, p=0.5),
            A.HueSaturationValue(hue_shift_limit=10, sat_shift_limit=20, val_shift_limit=10, p=0.5),
            A.CLAHE(clip_limit=2.0, p=0.3),
            A.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1, hue=0.05, p=0.3),

            # Noise and blur
            A.GaussNoise(var_limit=(10.0, 50.0), p=0.3),
            A.GaussianBlur(blur_limit=3, p=0.2),

            # Cutout and erasing
            A.CoarseDropout(max_holes=8, max_height=16, max_width=16, p=0.3),
            A.Cutout(num_holes=8, max_h_size=16, max_w_size=16, p=0.2),

            # Final resize and normalize
            A.Resize(img_size, img_size),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

        # Simple pipeline for validation/test
        self.simple_pipeline = A.Compose([
            A.Resize(img_size, img_size),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    def augment_image(self, image, is_training=True):
        """Apply augmentation to an image"""
        if isinstance(image, str):
            image = cv2.imread(image)
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

        pipeline = self.augmentation_pipeline if is_training else self.simple_pipeline
        augmented = pipeline(image=image)
        return augmented['image']

class DatasetSplitter:
    """Smart dataset splitting with stratification and quality filtering"""

    def __init__(self, dataset_info, quality_report, output_dir):
        self.dataset_info = dataset_info
        self.quality_report = quality_report
        self.output_dir = output_dir

    def create_splits(self, filter_poor_quality=True):
        """Create train/val/test splits with stratification"""
        print("Creating dataset splits...")

        # Prepare data for splitting
        all_images = []
        all_labels = []

        for crop, diseases in self.dataset_info['crops'].items():
            for disease, info in diseases.items():
                class_name = info['class_name']
                class_path = info['path']

                image_files = [f for f in os.listdir(class_path)
                             if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'))]

                for img_file in image_files:
                    img_path = os.path.join(class_path, img_file)

                    # Filter poor quality images if requested
                    if filter_poor_quality:
                        is_good, _ = ImageQualityAssessment.is_good_quality(
                            img_path, CONFIG['BLUR_THRESHOLD'], CONFIG['BRIGHTNESS_THRESHOLD']
                        )
                        if not is_good:
                            continue

                    all_images.append(img_path)
                    all_labels.append(class_name)

        print(f"Total images after quality filtering: {len(all_images)}")

        # Check class distribution
        label_counts = Counter(all_labels)
        print("Class distribution:")
        for label, count in label_counts.items():
            if count < CONFIG['MIN_IMAGES_PER_CLASS']:
                print(f"WARNING: Class {label} has only {count} images (minimum recommended: {CONFIG['MIN_IMAGES_PER_CLASS']})")

        # First split: train vs (val + test)
        X_train, X_temp, y_train, y_temp = train_test_split(
            all_images, all_labels,
            test_size=(CONFIG['VAL_SPLIT'] + CONFIG['TEST_SPLIT']),
            stratify=all_labels,
            random_state=42
        )

        # Second split: val vs test
        val_size = CONFIG['VAL_SPLIT'] / (CONFIG['VAL_SPLIT'] + CONFIG['TEST_SPLIT'])
        X_val, X_test, y_val, y_test = train_test_split(
            X_temp, y_temp,
            test_size=(1 - val_size),
            stratify=y_temp,
            random_state=42
        )

        splits = {
            'train': {'images': X_train, 'labels': y_train},
            'val': {'images': X_val, 'labels': y_val},
            'test': {'images': X_test, 'labels': y_test}
        }

        # Create directory structure and copy files
        self._create_split_directories(splits)

        return splits

    def _create_split_directories(self, splits):
        """Create directory structure and copy files"""
        print("Creating directory structure and copying files...")

        # Create base directories
        for split_name in ['train', 'val', 'test']:
            split_dir = os.path.join(self.output_dir, split_name)
            os.makedirs(split_dir, exist_ok=True)

        # Get all unique classes
        all_classes = set()
        for split in splits.values():
            all_classes.update(split['labels'])

        # Create class directories
        for split_name in ['train', 'val', 'test']:
            for class_name in all_classes:
                class_dir = os.path.join(self.output_dir, split_name, class_name)
                os.makedirs(class_dir, exist_ok=True)

        # Copy files to appropriate directories
        for split_name, split_data in splits.items():
            print(f"Copying {split_name} set...")
            for img_path, label in tqdm(zip(split_data['images'], split_data['labels']),
                                      desc=f"Copying {split_name}"):
                src_path = img_path
                dst_path = os.path.join(self.output_dir, split_name, label, os.path.basename(img_path))
                shutil.copy2(src_path, dst_path)

def create_tensorflow_datasets(data_dir, img_size=224, batch_size=32):
    """Create TensorFlow datasets with advanced preprocessing"""

    # Training dataset with augmentation
    train_ds = tf.keras.preprocessing.image_dataset_from_directory(
        os.path.join(data_dir, 'train'),
        image_size=(img_size, img_size),
        batch_size=batch_size,
        label_mode='categorical'
    )

    # Validation dataset
    val_ds = tf.keras.preprocessing.image_dataset_from_directory(
        os.path.join(data_dir, 'val'),
        image_size=(img_size, img_size),
        batch_size=batch_size,
        label_mode='categorical'
    )

    # Test dataset
    test_ds = tf.keras.preprocessing.image_dataset_from_directory(
        os.path.join(data_dir, 'test'),
        image_size=(img_size, img_size),
        batch_size=batch_size,
        label_mode='categorical'
    )

    # Normalization
    # The normalization layer is defined but not used below.
    # Instead, division by 255.0 is used directly in the .map functions.
    # Keeping this line as-is, but noting the actual normalization method used.
    normalization_layer = tf.keras.utils.normalize

    # Advanced augmentation for training
    data_augmentation = tf.keras.Sequential([
        tf.keras.layers.RandomFlip("horizontal_and_vertical"),
        tf.keras.layers.RandomRotation(0.2),
        tf.keras.layers.RandomZoom(0.2),
        tf.keras.layers.RandomContrast(0.2),
    ])

    # Apply preprocessing
    train_ds = train_ds.map(lambda x, y: (tf.cast(x, tf.float32) / 255.0, y))
    train_ds = train_ds.map(lambda x, y: (data_augmentation(x, training=True), y))

    val_ds = val_ds.map(lambda x, y: (tf.cast(x, tf.float32) / 255.0, y))
    test_ds = test_ds.map(lambda x, y: (tf.cast(x, tf.float32) / 255.0, y))

    # Optimize performance
    AUTOTUNE = tf.data.AUTOTUNE
    train_ds = train_ds.cache().shuffle(1000).prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.cache().prefetch(buffer_size=AUTOTUNE)
    test_ds = test_ds.cache().prefetch(buffer_size=AUTOTUNE)

    return train_ds, val_ds, test_ds

def main_preprocessing_pipeline(input_data_path, output_data_path):
    """Main preprocessing pipeline"""

    print("🌱 Starting Crop Disease Dataset Preprocessing Pipeline")
    print("=" * 60)

    # Check if input path exists
    if not os.path.exists(input_data_path):
        print(f"\n❌ ERROR: Input data path does not exist: {input_data_path}")
        print("Please check the path and try again.")
        return None, None, None, {"error": "Input path does not exist"}

    # Step 1: Analyze dataset
    print("\n📊 Step 1: Dataset Analysis")
    analyzer = DatasetAnalyzer(input_data_path)
    dataset_info = analyzer.scan_dataset()

    # Check if any crops were found
    if not dataset_info['crops']:
        print("\n❌ ERROR: No crops found in the dataset.")
        print("Please check that your dataset follows the expected structure:")
        print("  - input_data_path/crop_type/disease_class/images")
        return None, None, None, dataset_info

    print(f"Total crops: {len(dataset_info['crops'])}")
    print(f"Total classes: {dataset_info['total_classes']}")
    print(f"Total images: {dataset_info['total_images']}")
    
    # Step 2: Quality assessment
    print("\n🔍 Step 2: Image Quality Assessment")
    quality_report = analyzer.assess_image_quality(sample_size=50)  # Sample 50 images per class

    print(f"Good quality images: {quality_report['good_quality']}")
    print(f"Poor quality images: {quality_report['poor_quality']}")

    # Step 3: Visualize statistics
    print("\n📈 Step 3: Dataset Visualization")
    analyzer.visualize_dataset_stats()

    # Step 4: Create splits
    print("\n✂️ Step 4: Creating Dataset Splits")
    splitter = DatasetSplitter(dataset_info, quality_report, output_data_path)
    splits = splitter.create_splits(filter_poor_quality=True)

    print("Split sizes:")
    for split_name, split_data in splits.items():
        print(f"  {split_name}: {len(split_data['images'])} images")

    # Step 5: Create TensorFlow datasets
    print("\n🔧 Step 5: Creating TensorFlow Datasets")
    train_ds, val_ds, test_ds = create_tensorflow_datasets(
        output_data_path,
        CONFIG['IMG_SIZE'],
        CONFIG['BATCH_SIZE']
    )

    # Step 6: Calculate class weights for imbalanced data
    print("\n⚖️ Step 6: Calculating Class Weights")
    all_labels = []
    for split_data in splits.values():
        all_labels.extend(split_data['labels'])

    unique_labels = sorted(list(set(all_labels)))
    label_to_index = {label: idx for idx, label in enumerate(unique_labels)}

    numeric_labels = [label_to_index[label] for label in splits['train']['labels']]
    class_weights = compute_class_weight(
        'balanced',
        classes=np.unique(numeric_labels),
        y=numeric_labels
    )

    class_weight_dict = {i: weight for i, weight in enumerate(class_weights)}

    print("Class weights:")
    for label, idx in label_to_index.items():
        print(f"  {label}: {class_weight_dict[idx]:.3f}")

    # Save preprocessing information
    # Create a serializable version of quality_report
    serializable_quality_report = {
        'good_quality': quality_report['good_quality'],
        'poor_quality': quality_report['poor_quality'],
        'quality_by_class': {}
    }
    for class_name, class_quality_data in quality_report['quality_by_class'].items():
        # Only include the counts, not the 'details' list which contains booleans
        serializable_quality_report['quality_by_class'][class_name] = {
            'good': class_quality_data['good'],
            'poor': class_quality_data['poor']
        }

    # Clean dataset_info for serialization
    clean_dataset_info = {}
    for key, value in dataset_info.items():
        if key == 'crops':
            crops_dict = {}
            for crop_name, crop_data in value.items():
                crops_dict[crop_name] = {}
                for disease_name, disease_data in crop_data.items():
                    disease_dict = {}
                    for k, v in disease_data.items():
                        if k != 'path':  # Don't include file paths
                            disease_dict[k] = make_serializable(v)
                        else:
                            disease_dict[k] = str(v)  # Convert paths to strings
                    crops_dict[crop_name][disease_name] = disease_dict
            clean_dataset_info['crops'] = crops_dict
        else:
            clean_dataset_info[key] = make_serializable(value)

    # Clean class weights
    clean_class_weights = {str(k): float(v) for k, v in class_weight_dict.items()}

    preprocessing_info = {
        'dataset_info': clean_dataset_info,  # Use clean version instead of original
        'quality_report': serializable_quality_report, # Use the serializable version
        'class_weights': clean_class_weights,  # Use clean version instead of original
        'label_mapping': {label: int(idx) for label, idx in label_to_index.items()},  # Ensure indexes are ints
        'config': CONFIG
    }

    # Try to serialize with error handling
    try:
        with open(os.path.join(output_data_path, 'preprocessing_info.json'), 'w') as f:
            json.dump(preprocessing_info, f, indent=2)
        print(f"Preprocessing info saved to: {os.path.join(output_data_path, 'preprocessing_info.json')}")
    except TypeError as e:
        print(f"JSON serialization error: {e}")
        # Let's find the problematic key
        problematic_keys = []
        for key in preprocessing_info:
            try:
                json.dumps({key: preprocessing_info[key]})
            except TypeError:
                problematic_keys.append(key)
        print(f"Problematic keys: {problematic_keys}")

    return train_ds, val_ds, test_ds, preprocessing_info

# Helper function to make values JSON serializable
def make_serializable(obj):
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, Path):
        return str(obj)
    elif hasattr(obj, 'to_dict'):
        return obj.to_dict()
    else:
        return obj

# Fix the image loading function to properly handle corrupt images
def load_and_process_image(image_path, img_size):
    try:
        img = Image.open(image_path)
        # Convert to RGB if needed
        if img.mode != 'RGB':
            img = img.convert('RGB')
        # Resize the image
        img = img.resize((img_size, img_size))
        # Convert to a numpy array
        processed_img = np.array(img)
        return processed_img, True
    except (UnidentifiedImageError, OSError, IOError) as e:
        print(f"Skipping corrupt image {image_path}: {str(e)}")
        return None, False

# Then in your main processing loop:
def process_images(image_paths, img_size):
    valid_images = []
    for path in image_paths:
        img, is_valid = load_and_process_image(path, img_size)
        if is_valid:
            valid_images.append(img)
    return valid_images

def compute_image_hash(image_path):
    """Compute SHA256 hash of an image file."""
    hash_func = hashlib.sha256()
    with open(image_path, 'rb') as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_func.update(chunk)
    return hash_func.hexdigest()

def extract_image_metadata(image_path):
    """Extract image size (bytes), dimensions, and original path."""
    try:
        with Image.open(image_path) as img:
            width, height = img.size
        size_bytes = os.path.getsize(image_path)
        return {
            "image_path": image_path,
            "width": width,
            "height": height,
            "size_bytes": size_bytes
        }
    except Exception as e:
        print(f"Error extracting metadata for {image_path}: {e}")
        return None

# Example stub for logging inference results to the database
import sqlite3

def insert_analysis_result(db_path, image_hash, metadata, model_id, prediction, confidence, feedback=None):
    """Insert analysis result into the database."""
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO analysis_history (
            image_hash, image_original_path, image_size_bytes, image_dimensions, model_id, top_prediction_disease_id, top_prediction_confidence, user_feedback
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        image_hash,
        metadata["image_path"],
        metadata["size_bytes"],
        f"{metadata['width']}x{metadata['height']}",
        model_id,
        prediction,
        confidence,
        feedback
    ))
    conn.commit()
    conn.close()

# Example usage
if __name__ == "__main__":
    # Set your paths here
    INPUT_DATA_PATH = r'C:\Users\adolp\PycharmProjects\crop-doc-knust-2025\datasets\content'  # Path to your raw dataset
    OUTPUT_DATA_PATH = r'C:\Users\adolp\PycharmProjects\crop-doc-knust-2025\datasets\processed_crop_data'  # Where to save processed data

    # Create output directory
    os.makedirs(OUTPUT_DATA_PATH, exist_ok=True)

    # Run the preprocessing pipeline
    train_ds, val_ds, test_ds, info = main_preprocessing_pipeline(
        INPUT_DATA_PATH,
        OUTPUT_DATA_PATH
    )

    print("\n🎯 Ready for model training!")
    print("Your datasets are now properly preprocessed and ready for transfer learning.")

# Additional utility functions for mobile app guidance
def generate_photo_guidelines():
    """Generate guidelines for mobile app users"""
    guidelines = {
        "lighting": [
            "Take photos in natural daylight when possible",
            "Avoid direct harsh sunlight that creates shadows",
            "Use phone flashlight for indoor shots if needed"
        ],
        "focus": [
            "Tap on the affected area to focus",
            "Ensure the disease symptoms are clearly visible",
            "Hold the phone steady to avoid blur"
        ],
        "composition": [
            "Fill the frame with the affected leaf/plant part",
            "Include some healthy areas for comparison",
            "Take multiple photos from different angles"
        ],
        "distance": [
            "Get close enough to see disease details",
            "Include the entire affected leaf when possible",
            "Avoid extreme close-ups that lose context"
        ]
    }
    return guidelines

print("\n📱 Photo Guidelines for Mobile App Users:")
guidelines = generate_photo_guidelines()
for category, tips in guidelines.items():
    print(f"\n{category.upper()}:")
    for tip in tips:
        print(f"  • {tip}")


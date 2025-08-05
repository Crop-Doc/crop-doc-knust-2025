import os

# Get the absolute path to the project root
current_file_path = os.path.abspath(__file__)  # Get the full path of the current script
ml_training_dir = os.path.dirname(current_file_path)  # Get ml-training directory
src_dir = os.path.dirname(ml_training_dir)  # Get src directory
project_root = os.path.dirname(src_dir)  # Get the project root directory


def check_dataset_structure(path):
    """Check and display your dataset structure"""
    print(f" Analyzing dataset at: {path}")
    print("=" * 50)

    if not os.path.exists(path):
        print(f" ERROR: Path '{path}' does not exist!")
        # Try to show available directories in the parent folder
        parent_dir = os.path.dirname(path)
        if os.path.exists(parent_dir):
            print(f"\n Available paths in {parent_dir}:")
            try:
                for item in os.listdir(parent_dir):
                    item_path = os.path.join(parent_dir, item)
                    if os.path.isdir(item_path):
                        print(f"{item}/")
                    else:
                        print(f"{item}")
            except PermissionError:
                print("  Permission denied when trying to list directory contents")
            except Exception as e:
                print(f"  Error listing directory: {str(e)}")
        else:
            print(f"\n Parent directory {parent_dir} also does not exist.")
        return False

    print(f" Path exists: {path}")
    print("\n Dataset Structure:")

    image_extensions = ('.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp')
    total_images = 0

    crops = {}  # Dictionary to store crops and their disease classes

    # Get top-level crop directories
    try:
        crop_dirs = [d for d in os.listdir(path) if os.path.isdir(os.path.join(path, d)) and not d.startswith('.')]
    except Exception as e:
        print(f"Error accessing directory: {str(e)}")
        return False

    # Process each crop directory
    for crop_name in sorted(crop_dirs):
        crop_path = os.path.join(path, crop_name)
        print(f" {crop_name}/")

        crops[crop_name] = []
        crop_total_images = 0

        # Get disease class directories for this crop
        try:
            class_dirs = [d for d in os.listdir(crop_path) if
                          os.path.isdir(os.path.join(crop_path, d)) and not d.startswith('.')]
        except Exception as e:
            print(f"  Error accessing {crop_name} directory: {str(e)}")
            continue

        # Process each disease class directory
        for class_name in sorted(class_dirs):
            class_path = os.path.join(crop_path, class_name)
            crops[crop_name].append(class_name)

            # Count images in this class
            image_files = []
            other_files = []

            for file in os.listdir(class_path):
                file_path = os.path.join(class_path, file)
                if os.path.isfile(file_path):
                    if file.lower().endswith(image_extensions):
                        image_files.append(file)
                    else:
                        other_files.append(file)

            class_image_count = len(image_files)
            crop_total_images += class_image_count
            total_images += class_image_count

            # Print class info
            print(f"   ├── {class_name}/ ({class_image_count} images)")

            # Show example images
            if image_files:
                for img in sorted(image_files)[:3]:
                    print(f"   │    📷 {img}")
                if len(image_files) > 3:
                    print(f"   │    ... and {len(image_files) - 3} more images")

            # Show problematic files
            if other_files:
                problematic = [f for f in other_files if not f.startswith('.')]
                if problematic:
                    print(f"   │    ⚠️ Non-image files: {problematic[:3]}")

        print(f"   └── Total: {crop_total_images} images")

    # Count unique classes
    all_classes = set()
    for crop in crops:
        for class_name in crops[crop]:
            all_classes.add(class_name)

    # Print summary
    print("\n📊 Summary:")
    print(f"   Total crops found: {len(crops)}")
    print(f"   Total disease classes: {len(all_classes)}")
    print(f"   Total images: {total_images}")

    # Print detailed breakdown
    print("\n🔍 Detailed Breakdown:")
    for crop in sorted(crops.keys()):
        print(f"   {crop}: {len(crops[crop])} classes")
        for i, class_name in enumerate(sorted(crops[crop])):
            if i < len(crops[crop]) - 1:
                print(f"     ├── {class_name}")
            else:
                print(f"     └── {class_name}")

    # Check if structure matches expectations
    expected_crops = {"maize", "cassava", "tomato"}
    expected_classes = {"healthy", "blight", "mosaic", "leaf spot", "early blight", "late blight"}

    missing_crops = expected_crops - set(crops.keys())
    extra_crops = set(crops.keys()) - expected_crops

    if missing_crops:
        print(f"\n⚠️ Missing expected crops: {', '.join(missing_crops)}")
    if extra_crops:
        print(f"\n⚠️ Unexpected additional crops: {', '.join(extra_crops)}")

    if total_images == 0:
        print("\n⚠️ No images found! Make sure your image files are in the correct directories.")

    return total_images > 0


# Check your dataset
# Use an absolute path to the dataset folder
DATASET_PATH = os.path.join(project_root, 'datasets', 'content')

success = check_dataset_structure(DATASET_PATH)

if not success:
    print("\n🔧 Next Steps:")
    print("1. Make sure your dataset is in the correct location")
    print("2. Make sure your images are organized in the expected structure")
    print("3. Remove any .ipynb_checkpoints folders")
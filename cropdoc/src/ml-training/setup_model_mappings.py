import sqlite3
import os


def setup_model_class_mappings(db_path, model_id):
    """Set up the mappings between model class indices and disease IDs in the database."""

    print(f"Setting up class mappings for model ID {model_id} in {db_path}")

    # First, ensure we have a connection to the database
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Check if we have a model with this ID
    cursor.execute("SELECT id, model_name FROM ml_models WHERE id = ?", (model_id,))
    model = cursor.fetchone()

    if not model:
        print(f"Model with ID {model_id} not found in database. Creating it...")
        cursor.execute("""
                       INSERT INTO ml_models (id, model_name, model_version, model_file_path, accuracy_percentage)
                       VALUES (?, ?, ?, ?, ?)
                       """, (model_id, "CropDisease ResNet Model", "1.0", "models/best_initial_model.h5", 85.0))
        conn.commit()

    # Clear existing crops and diseases to avoid conflicts
    print("Clearing existing disease and crop data...")
    cursor.execute("DELETE FROM model_class_mappings WHERE model_id = ?", (model_id,))
    cursor.execute("DELETE FROM diseases")
    cursor.execute("DELETE FROM crops")
    conn.commit()

    # Create the three main crops based on your dataset
    print("Creating crops: Cassava, Maize, and Tomato...")
    crop_data = [
        (1, "Cassava", "Manihot esculenta"),
        (2, "Maize", "Zea mays"),
        (3, "Tomato", "Solanum lycopersicum")
    ]

    cursor.executemany("""
                       INSERT INTO crops (id, name, scientific_name)
                       VALUES (?, ?, ?)
                       """, crop_data)
    conn.commit()

    # Create the diseases based on your training data folders
    print("Creating diseases based on your dataset structure...")
    disease_data = [
        (1, 1, "Cassava Mosaic Disease", "Yellow/green mosaic pattern on leaves, leaf distortion", "Viral", "High"),
        (2, 2, "Maize Leaf Spot", "Circular or oval lesions on leaves with tan centers and brown borders", "Fungal",
         "Medium"),
        (3, 3, "Tomato Leaf Blight", "Dark brown spots that enlarge and cause leaves to wither", "Fungal", "High")
    ]

    cursor.executemany("""
                       INSERT INTO diseases (id, crop_id, name, visual_symptoms, pathogen_type, severity_level)
                       VALUES (?, ?, ?, ?, ?, ?)
                       """, disease_data)
    conn.commit()

    # Now we need to determine the correct class index mapping based on your model's training
    # Based on your folder structure, we can infer the following mapping:
    # Class 0 = cassava_healthy
    # Class 1 = cassava_mosaic
    # Class 2 = maize_healthy
    # Class 3 = maize_leaf spot
    # Class 4 = tomato_healthy
    # Class 5 = tomato_leaf blight

    print("Creating model class mappings based on your dataset structure...")
    mapping_data = [
        (model_id, 0, "Cassava Healthy", None),  # Class 0 = Cassava Healthy
        (model_id, 1, "Cassava Mosaic Disease", 1),  # Class 1 = Cassava Mosaic Disease
        (model_id, 2, "Maize Healthy", None),  # Class 2 = Maize Healthy
        (model_id, 3, "Maize Leaf Spot", 2),  # Class 3 = Maize Leaf Spot
        (model_id, 4, "Tomato Healthy", None),  # Class 4 = Tomato Healthy
        (model_id, 5, "Tomato Leaf Blight", 3)  # Class 5 = Tomato Leaf Blight
    ]

    cursor.executemany("""
                       INSERT INTO model_class_mappings (model_id, class_index, class_label, disease_id)
                       VALUES (?, ?, ?, ?)
                       """, mapping_data)

    conn.commit()

    # Verify the mappings were created
    cursor.execute("""
                   SELECT m.class_index, m.class_label, d.name
                   FROM model_class_mappings m
                            LEFT JOIN diseases d ON m.disease_id = d.id
                   WHERE m.model_id = ?
                   ORDER BY m.class_index
                   """, (model_id,))

    print("\nClass index to disease mappings:")
    for row in cursor.fetchall():
        class_index = row[0]
        class_label = row[1]
        disease_name = row[2] if row[2] else "Healthy (no disease)"
        print(f"  Class {class_index} ({class_label}) → {disease_name}")

    conn.close()
    print("\n✅ Setup complete. The model_class_mappings table has been populated.")
    print("You can now run the model_inference.py script to process and log inferences.")


# Run the setup
if __name__ == "__main__":
    # Use a relative path to make it more portable
    script_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(os.path.dirname(script_dir), "database", "cropdoc.db")

    # Make sure the database file exists
    if not os.path.exists(db_path):
        print(f"Error: Database file not found at {db_path}")
        print("Please make sure the cropdoc.db file exists.")
        exit(1)

    MODEL_ID = 1
    setup_model_class_mappings(db_path, MODEL_ID)
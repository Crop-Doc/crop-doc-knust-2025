BEGIN TRANSACTION;
-- Add this at the beginning of your script
DELETE FROM prevention_methods;
DELETE FROM treatments;
DELETE FROM diseases;
DELETE FROM crops;
-- Add other tables as needed

-- Drop all FTS tables and recreate them
DROP TABLE IF EXISTS diseases_fts;
DROP TABLE IF EXISTS diseases_fts_config;
DROP TABLE IF EXISTS diseases_fts_data;
DROP TABLE IF EXISTS diseases_fts_docsize; 
DROP TABLE IF EXISTS diseases_fts_idx;
DROP TABLE IF EXISTS treatments_fts;
DROP TABLE IF EXISTS treatments_fts_config;
DROP TABLE IF EXISTS treatments_fts_data;
DROP TABLE IF EXISTS treatments_fts_docsize;
DROP TABLE IF EXISTS treatments_fts_idx;

CREATE TABLE IF NOT EXISTS "analysis_history" (
	"id"	INTEGER,
	"image_hash"	TEXT UNIQUE,
	"image_original_path"	TEXT,
	"image_size_bytes"	INTEGER,
	"image_dimensions"	TEXT,
	"image_capture_method"	TEXT CHECK("image_capture_method" IN ('Camera', 'Gallery')),
	"model_id"	INTEGER NOT NULL,
	"analysis_timestamp"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	"processing_time_ms"	INTEGER,
	"preprocessing_time_ms"	INTEGER,
	"inference_time_ms"	INTEGER,
	"top_prediction_disease_id"	INTEGER,
	"top_prediction_confidence"	REAL,
	"all_predictions"	TEXT,
	"user_feedback"	TEXT CHECK("user_feedback" IN ('Correct', 'Incorrect', 'Unsure', 'Partially Correct')),
	"user_corrected_disease_id"	INTEGER,
	"user_notes"	TEXT,
	"device_model"	TEXT,
	"android_version"	TEXT,
	"app_version"	TEXT,
	"location_region"	TEXT,
	"location_coordinates"	TEXT,
	PRIMARY KEY("id" AUTOINCREMENT),
	FOREIGN KEY("model_id") REFERENCES "ml_models"("id"),
	FOREIGN KEY("top_prediction_disease_id") REFERENCES "diseases"("id"),
	FOREIGN KEY("user_corrected_disease_id") REFERENCES "diseases"("id")
);
CREATE TABLE IF NOT EXISTS "crops" (
	"id"	INTEGER,
	"name"	TEXT NOT NULL UNIQUE,
	"scientific_name"	TEXT,
	"description"	TEXT,
	"growing_season"	TEXT,
	"economic_importance"	TEXT,
	"cultivation_tips"	TEXT,
	"optimal_conditions"	TEXT,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	"updated_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT)
);
CREATE TABLE IF NOT EXISTS "diseases" (
	"id"	INTEGER,
	"crop_id"	INTEGER NOT NULL,
	"name"	TEXT NOT NULL,
	"scientific_name"	TEXT,
	"common_names"	TEXT,
	"severity_level"	TEXT CHECK("severity_level" IN ('Low', 'Medium', 'High', 'Critical')),
	"visual_symptoms"	TEXT NOT NULL,
	"physical_symptoms"	TEXT,
	"environmental_symptoms"	TEXT,
	"disease_stage_progression"	TEXT,
	"pathogen_type"	TEXT CHECK("pathogen_type" IN ('Fungal', 'Bacterial', 'Viral', 'Nutritional', 'Other')),
	"causative_agent"	TEXT,
	"transmission_method"	TEXT,
	"favorable_temperature_range"	TEXT,
	"favorable_humidity_range"	TEXT,
	"favorable_conditions"	TEXT,
	"seasonal_occurrence"	TEXT,
	"yield_loss_percentage_min"	REAL,
	"yield_loss_percentage_max"	REAL,
	"economic_impact_description"	TEXT,
	"affected_plant_parts"	TEXT,
	"occurrence_in_ghana"	TEXT CHECK("occurrence_in_ghana" IN ('Common', 'Occasional', 'Rare')),
	"regional_prevalence"	TEXT,
	"reference_images"	TEXT,
	"external_references"	TEXT,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	"updated_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT),
	FOREIGN KEY("crop_id") REFERENCES "crops"("id") ON DELETE CASCADE
);

-- Create FTS virtual tables
CREATE VIRTUAL TABLE IF NOT EXISTS diseases_fts USING fts5(
 name, visual_symptoms, causative_agent, 
content='diseases', content_rowid='id'
 );

CREATE TABLE IF NOT EXISTS "diseases_fts_config" (
	"k"	,
	"v"	,
	PRIMARY KEY("k")
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS "diseases_fts_data" (
	"id"	INTEGER,
	"block"	BLOB,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "diseases_fts_docsize" (
	"id"	INTEGER,
	"sz"	BLOB,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "diseases_fts_idx" (
	"segid"	,
	"term"	,
	"pgno"	,
	PRIMARY KEY("segid","term")
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS "localized_content" (
	"id"	INTEGER,
	"content_type"	TEXT CHECK("content_type" IN ('disease_name', 'treatment_name', 'symptom', 'instruction', 'prevention_method')),
	"reference_id"	INTEGER NOT NULL,
	"language_code"	TEXT NOT NULL,
	"localized_text"	TEXT NOT NULL,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	UNIQUE("content_type","reference_id","language_code"),
	PRIMARY KEY("id" AUTOINCREMENT)
);

CREATE TABLE IF NOT EXISTS "ml_models" (
	"id"	INTEGER,
	"model_name"	TEXT NOT NULL,
	"model_version"	TEXT NOT NULL,
	"model_file_path"	TEXT NOT NULL,
	"accuracy_percentage"	REAL,
	"training_date"	TIMESTAMP,
	"total_classes"	INTEGER,
	"input_image_size"	TEXT,
	"model_size_mb"	REAL,
	"inference_time_ms"	INTEGER,
	"is_active"	BOOLEAN DEFAULT TRUE,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT)
);

CREATE TABLE IF NOT EXISTS "model_class_mappings" (
	"id"	INTEGER,
	"model_id"	INTEGER NOT NULL,
	"class_index"	INTEGER NOT NULL,
	"class_label"	TEXT NOT NULL,
	"disease_id"	INTEGER,
	"confidence_threshold"	REAL DEFAULT 0.65,
	PRIMARY KEY("id" AUTOINCREMENT),
	UNIQUE("model_id","class_index"),
	FOREIGN KEY("disease_id") REFERENCES "diseases"("id") ON DELETE SET NULL,
	FOREIGN KEY("model_id") REFERENCES "ml_models"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "prevention_methods" (
	"id"	INTEGER,
	"disease_id"	INTEGER NOT NULL,
	"prevention_category"	TEXT CHECK("prevention_category" IN ('Cultural', 'Biological', 'Chemical', 'Genetic')),
	"method_name"	TEXT NOT NULL,
	"description"	TEXT NOT NULL,
	"detailed_steps"	TEXT,
	"timing_description"	TEXT,
	"frequency"	TEXT,
	"seasonal_application"	TEXT,
	"crop_stage_application"	TEXT,
	"resources_needed"	TEXT,
	"skill_level_required"	TEXT CHECK("skill_level_required" IN ('Beginner', 'Intermediate', 'Advanced')),
	"labor_intensity"	TEXT CHECK("labor_intensity" IN ('Low', 'Medium', 'High')),
	"cost_level"	TEXT CHECK("cost_level" IN ('Very Low', 'Low', 'Medium', 'High', 'Very High')),
	"estimated_cost_ghs"	REAL,
	"accessibility_rural_areas"	TEXT CHECK("accessibility_rural_areas" IN ('Excellent', 'Good', 'Fair', 'Poor')),
	"effectiveness_rating"	INTEGER CHECK("effectiveness_rating" BETWEEN 1 AND 5),
	"scientific_evidence_level"	TEXT CHECK("scientific_evidence_level" IN ('Strong', 'Moderate', 'Limited', 'Anecdotal')),
	"compatible_with_other_methods"	TEXT,
	"integration_recommendations"	TEXT,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT),
	FOREIGN KEY("disease_id") REFERENCES "diseases"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "treatments" (
	"id"	INTEGER,
	"disease_id"	INTEGER NOT NULL,
	"treatment_category"	TEXT CHECK("treatment_category" IN ('Chemical', 'Biological', 'Cultural', 'Mechanical')),
	"treatment_type"	TEXT CHECK("treatment_type" IN ('Fungicide', 'Bactericide', 'Insecticide', 'Nematicide', 'Cultural Control', 'Biological Control')),
	"name"	TEXT NOT NULL,
	"active_ingredient"	TEXT,
	"product_examples"	TEXT,
	"description"	TEXT NOT NULL,
	"detailed_instructions"	TEXT,
	"application_method"	TEXT,
	"application_timing"	TEXT,
	"application_frequency"	TEXT,
	"dosage_rate"	TEXT,
	"dilution_ratio"	TEXT,
	"equipment_needed"	TEXT,
	"availability_status"	TEXT CHECK("availability_status" IN ('Readily Available', 'Commonly Available', 'Limited Availability', 'Rare')),
	"estimated_cost_ghs_min"	REAL,
	"estimated_cost_ghs_max"	REAL,
	"local_suppliers"	TEXT,
	"alternative_products"	TEXT,
	"effectiveness_rating"	INTEGER CHECK("effectiveness_rating" BETWEEN 1 AND 5),
	"safety_level"	TEXT CHECK("safety_level" IN ('Safe', 'Caution Required', 'Restricted Use', 'Prohibited')),
	"safety_precautions"	TEXT,
	"side_effects"	TEXT,
	"environmental_impact"	TEXT,
	"resistance_risk"	TEXT CHECK("resistance_risk" IN ('Low', 'Medium', 'High')),
	"rotation_compatibility"	TEXT,
	"organic_alternative"	BOOLEAN DEFAULT FALSE,
	"traditional_remedy"	BOOLEAN DEFAULT FALSE,
	"local_knowledge_source"	TEXT,
	"weather_restrictions"	TEXT,
	"soil_type_suitability"	TEXT,
	"crop_stage_restrictions"	TEXT,
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	"updated_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT),
	FOREIGN KEY("disease_id") REFERENCES "diseases"("id") ON DELETE CASCADE
);

CREATE VIRTUAL TABLE IF NOT EXISTS treatments_fts USING fts5(
 name, description, active_ingredient,
 content='treatments', content_rowid='id'
 );

CREATE TABLE IF NOT EXISTS "treatments_fts_config" (
	"k"	,
	"v"	,
	PRIMARY KEY("k")
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS "treatments_fts_data" (
	"id"	INTEGER,
	"block"	BLOB,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "treatments_fts_docsize" (
	"id"	INTEGER,
	"sz"	BLOB,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "treatments_fts_idx" (
	"segid"	,
	"term"	,
	"pgno"	,
	PRIMARY KEY("segid","term")
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS "usage_analytics" (
	"id"	INTEGER,
	"event_type"	TEXT NOT NULL,
	"event_data"	TEXT,
	"session_id"	TEXT,
	"timestamp"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT)
);

CREATE TABLE IF NOT EXISTS "user_preferences" (
	"id"	INTEGER,
	"preference_key"	TEXT NOT NULL UNIQUE,
	"preference_value"	TEXT NOT NULL,
	"preference_type"	TEXT CHECK("preference_type" IN ('STRING', 'INTEGER', 'BOOLEAN', 'FLOAT', 'JSON')),
	"created_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	"updated_at"	TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY("id" AUTOINCREMENT)
);

-- Create triggers for FTS tables
DROP TRIGGER IF EXISTS diseases_fts_delete;
CREATE TRIGGER diseases_fts_delete AFTER DELETE ON diseases
BEGIN
    DELETE FROM diseases_fts WHERE rowid = OLD.id;
END;

DROP TRIGGER IF EXISTS diseases_fts_insert;
CREATE TRIGGER diseases_fts_insert AFTER INSERT ON diseases
BEGIN
    INSERT INTO diseases_fts(rowid, name, visual_symptoms, causative_agent)
    VALUES (NEW.id, NEW.name, NEW.visual_symptoms, NEW.causative_agent);
END;

DROP TRIGGER IF EXISTS diseases_fts_update;
CREATE TRIGGER diseases_fts_update AFTER UPDATE ON diseases
BEGIN
    DELETE FROM diseases_fts WHERE rowid = OLD.id;
    INSERT INTO diseases_fts(rowid, name, visual_symptoms, causative_agent)
    VALUES (NEW.id, NEW.name, NEW.visual_symptoms, NEW.causative_agent);
END;

-- For treatments FTS triggers as well
DROP TRIGGER IF EXISTS treatments_fts_delete;
CREATE TRIGGER treatments_fts_delete AFTER DELETE ON treatments
BEGIN
    DELETE FROM treatments_fts WHERE rowid = OLD.id;
END;

DROP TRIGGER IF EXISTS treatments_fts_insert;
CREATE TRIGGER treatments_fts_insert AFTER INSERT ON treatments
BEGIN
    INSERT INTO treatments_fts(rowid, name, description, active_ingredient)
    VALUES (NEW.id, NEW.name, NEW.description, NEW.active_ingredient);
END;

DROP TRIGGER IF EXISTS treatments_fts_update;
CREATE TRIGGER treatments_fts_update AFTER UPDATE ON treatments
BEGIN
    DELETE FROM treatments_fts WHERE rowid = OLD.id;
    INSERT INTO treatments_fts(rowid, name, description, active_ingredient)
    VALUES (NEW.id, NEW.name, NEW.description, NEW.active_ingredient);
END;

-- Data insertion with INSERT OR IGNORE
INSERT OR IGNORE INTO "crops" VALUES (1,'Cassava','Manihot esculenta','A resilient staple crop, providing a significant carbohydrate source and income.',NULL,'A cornerstone of Ghana''s agricultural sector, indispensable for national food security, nutritional well-being, and the economic livelihoods of millions of smallholder farmers.',NULL,NULL,'2025-06-05 16:16:42','2025-06-05 16:16:42');
INSERT OR IGNORE INTO "crops" VALUES (2,'Maize','Zea mays','The most widely cultivated cereal, vital for both human consumption and animal feed.',NULL,'A cornerstone of Ghana''s agricultural sector, vital for food security and as a major source of feed for the livestock industry.',NULL,NULL,'2025-06-05 16:16:42','2025-06-05 16:16:42');
INSERT OR IGNORE INTO "crops" VALUES (3,'Tomato','Solanum lycopersicum','A key vegetable, integral to Ghanaian cuisine and a major cash crop for many farmers.',NULL,'An essential crop for national food security and a significant source of income for smallholder farmers in Ghana.',NULL,NULL,'2025-06-05 16:16:42','2025-06-05 16:16:42');

INSERT OR IGNORE INTO "diseases" VALUES (1,1,'Cassava Mosaic Disease',NULL,NULL,NULL,'Distinct mosaic pattern on leaves (light green/yellow patches), leaf distortion (curling, twisting), stunting of the plant, and reduced size and number of storage roots.',NULL,NULL,NULL,'Viral','mosaic geminiviruses (CMGs), primarily African Cassava Mosaic Virus (ACMV) and East African Cassava Mosaic Virus (EACMV)','Primarily through infected stem cuttings and secondary spread by the whitefly vector (Bemisia tabaci).',NULL,NULL,'Conditions favoring the whitefly vector, such as moderate temperatures and rainfall. Lower plant densities can also encourage faster spread.',NULL,12.0,90.0,'Recognized as the most significant biotic constraint to cassava production in sub-Saharan Africa. Causes substantial yield loss, reduces the quality of harvested roots, and threatens food security and income for farming households.','Leaves, Stems, Shoots, Roots','Common','Widespread across sub-Saharan Africa, including Ghana.',NULL,NULL,'2025-06-05 16:17:07','2025-06-05 16:17:07');
INSERT OR IGNORE INTO "diseases" VALUES (2,2,'Northern Corn Leaf Blight',NULL,NULL,NULL,'Long (2.5-15 cm), elliptical, "cigar-shaped" tan or grayish-green lesions on leaves. Lesions are not restricted by veins and may have dark, sooty spores in the center.',NULL,NULL,NULL,'Fungal','Exserohilum turcicum (Setosphaeria turcica)','Spores are dispersed by wind and rain splash from infected maize residue left on the soil surface.',NULL,NULL,'Moderate temperatures (18-27°C), high humidity, and prolonged leaf wetness.',NULL,15.0,50.0,'A significant threat to maize production, causing substantial grain yield reduction. It also negatively impacts the quality and quantity of maize stover used for animal fodder.','Leaves','Common','Significant threat in Ghana and across Sub-Saharan Africa.',NULL,NULL,'2025-06-05 16:17:07','2025-06-05 16:17:07');
INSERT OR IGNORE INTO "diseases" VALUES (3,2,'Southern Corn Leaf Blight',NULL,NULL,NULL,'Tan, elongated, rectangular lesions between leaf veins. Race T, historically significant, also caused lesions with chlorotic halos and could affect all plant parts.',NULL,NULL,NULL,'Fungal','Bipolaris maydis (Cochliobolus heterostrophus)','Spores are dispersed by wind or rain splash from infested maize residue.',NULL,NULL,'Warm temperatures (20-32°C) and high humidity.',NULL,10.0,40.0,'Capable of causing significant yield losses. The historic epidemic caused by Race T highlighted the risks of genetic uniformity in crops. Race O continues to be a concern.','Leaves (primarily Race O); Stems, Husks, Kernels (historically with Race T)','Occasional','Reported in Ghana and many maize-growing regions globally.',NULL,NULL,'2025-06-05 16:17:07','2025-06-05 16:17:07');
INSERT OR IGNORE INTO "diseases" VALUES (4,2,'Gray Leaf Spot',NULL,NULL,NULL,'Long, narrow, rectangular, brown to gray lesions that are sharply delimited by leaf veins, giving a "blocky" appearance.',NULL,NULL,NULL,'Fungal','Cercospora zeae-maydis, Cercospora zeina','Spores are dispersed by wind and splashing rain from infested maize residue.',NULL,NULL,'Warm temperatures (24-30°C) and prolonged high humidity (>90%).',NULL,0.0,70.0,'Considered one of the most economically damaging foliar diseases of maize globally. Can cause severe yield losses and reduce fodder quality.','Leaves, Sheaths, Husks','Common','Widespread across maize-growing regions of Africa, including Ghana.',NULL,NULL,'2025-06-05 16:17:07','2025-06-05 16:17:07');
INSERT OR IGNORE INTO "diseases" VALUES (5,3,'Tomato Late Blight',NULL,NULL,NULL,'Irregularly shaped, dark brown to purplish-black lesions on leaves, often with a white, downy mold on the underside. Dark lesions on stems. Large, firm, brownish-green blotches on fruits.',NULL,NULL,NULL,'Other','Phytophthora infestans','Airborne sporangia dispersed by wind and rain splash from infected tomato or potato plants and debris.',NULL,NULL,'Cool to mild temperatures (10-26°C) and high moisture levels (rain, dew, fog).',NULL,20.0,100.0,'One of the most destructive diseases of tomato, capable of causing rapid and complete crop loss. It impacts yield, fruit quality, and farmer income significantly.','Leaves, Stems, Fruits','Common','A significant threat to tomato production in Ghana, particularly during the main rainy season.',NULL,NULL,'2025-06-05 16:17:07','2025-06-05 16:17:07');

-- Note: We've removed the direct inserts into the FTS tables that were causing problems
-- The triggers will handle populating the FTS tables automatically

COMMIT;
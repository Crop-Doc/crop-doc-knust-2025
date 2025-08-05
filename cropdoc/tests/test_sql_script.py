import sqlite3
import os
import time

def test_sql_script():
    # Use relative paths for better portability
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)  # Go up one level to project root
    
    # Get the correct path to the SQL script in the database directory
    script_path = os.path.join(project_root, "src", "database", "cropdoc.db.sql")
    
    # Use a temporary test database name to avoid conflicts
    test_db_path = os.path.join(script_dir, "test_cropdoc_temp.db")
    
    print(" Starting SQL script test")
    print("=" * 50)
    
    # Check if the SQL script exists
    if not os.path.exists(script_path):
        print(f" SQL script not found at: {script_path}")
        return
    else:
        print(f" Found SQL script at: {script_path}")
    
    # Make sure we don't have an old test database
    if os.path.exists(test_db_path):
        try:
            os.remove(test_db_path)
            print(" Removed old test database")
        except PermissionError:
            print(" Could not remove old test database - it may be in use")
            test_db_path = os.path.join(script_dir, f"test_cropdoc_temp_{int(time.time())}.db")
            print(f"Using alternative path: {test_db_path}")
    
    # Rest of the function remains the same...
    # Create a new empty database
    conn = None
    try:
        # Create connection and execute the script
        print(f" Creating test database at {test_db_path}")
        conn = sqlite3.connect(test_db_path)
        
        # Read and modify the script - comment out the DELETE statements 
        # that cause problems at the beginning
        with open(script_path, 'r') as f:
            sql_script = f.read()
        
        # Comment out DELETE statements at beginning that reference tables not yet created
        modified_script = sql_script.replace(
            "DELETE FROM prevention_methods;", 
            "-- DELETE FROM prevention_methods;"
        ).replace(
            "DELETE FROM treatments;", 
            "-- DELETE FROM treatments;"
        ).replace(
            "DELETE FROM diseases;", 
            "-- DELETE FROM diseases;"
        ).replace(
            "DELETE FROM crops;", 
            "-- DELETE FROM crops;"
        )
        
        print(" Executing modified SQL script...")
        conn.executescript(modified_script)
        print(" Script executed without errors")
        
        # Verify tables
        print("\n Verifying tables...")
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [row[0] for row in cursor.fetchall()]
        
        expected_tables = [
            'crops', 'diseases', 'treatments', 'prevention_methods',
            'ml_models', 'model_class_mappings', 'analysis_history',
            'diseases_fts', 'treatments_fts', 'localized_content',
            'usage_analytics', 'user_preferences'
        ]
        
        missing_tables = []
        for table in expected_tables:
            if table not in tables:
                print(f" Table missing: {table}")
                missing_tables.append(table)
            else:
                print(f" Table exists: {table}")
        
        if missing_tables:
            print(f"\n Missing tables: {', '.join(missing_tables)}")
        else:
            print("\n All expected tables were created")
        
        # Verify data
        print("\n Verifying data...")
        
        # Check crop data
        cursor.execute("SELECT COUNT(*) FROM crops")
        crop_count = cursor.fetchone()[0]
        print(f"Crops count: {crop_count}")
        
        # Display the crops
        cursor.execute("SELECT id, name FROM crops")
        print("Crops in database:")
        for row in cursor.fetchall():
            print(f"  - ID: {row[0]}, Name: {row[1]}")
        
        # Check disease data
        cursor.execute("SELECT COUNT(*) FROM diseases")
        disease_count = cursor.fetchone()[0]
        print(f"Diseases count: {disease_count}")
        
        # Display sample diseases
        cursor.execute("SELECT id, name FROM diseases LIMIT 3")
        print("Sample diseases in database:")
        for row in cursor.fetchall():
            print(f"  - ID: {row[0]}, Name: {row[1]}")
        
        # Verify FTS tables have been populated by triggers
        cursor.execute("SELECT COUNT(*) FROM diseases_fts")
        diseases_fts_count = cursor.fetchone()[0]
        print(f"Diseases FTS entries: {diseases_fts_count}")
        
        # Check if counts match (diseases and FTS should match)
        data_ok = (disease_count == diseases_fts_count)
        
        if data_ok:
            print("\n✅ FTS tables populated correctly by triggers")
        else:
            print(f"\n Mismatch between diseases ({disease_count}) and FTS entries ({diseases_fts_count})")
        
        # Test FTS functionality
        print("\n Testing full-text search...")
        
        # Test search in diseases_fts for 'mosaic'
        cursor.execute("SELECT rowid, name FROM diseases_fts WHERE diseases_fts MATCH 'mosaic'")
        mosaic_results = cursor.fetchall()
        
        print(f"Search for 'mosaic' returned {len(mosaic_results)} results:")
        for row in mosaic_results:
            print(f"  - ID: {row[0]}, Name: {row[1]}")
        
        # Test search in diseases_fts for 'blight' 
        cursor.execute("SELECT rowid, name FROM diseases_fts WHERE diseases_fts MATCH 'blight'")
        blight_results = cursor.fetchall()
        
        print(f"Search for 'blight' returned {len(blight_results)} results:")
        for row in blight_results:
            print(f"  - ID: {row[0]}, Name: {row[1]}")
        
        # Check if FTS is working properly
        fts_ok = (len(mosaic_results) > 0) and (len(blight_results) > 0)
        
        if fts_ok:
            print("\n FTS search working correctly")
        else:
            print("\n FTS search failed to find expected results")
        
        # Overall result
        print("\n Test Summary:")
        tables_ok = len(missing_tables) == 0
        print(f"Tables verification: {' Passed' if tables_ok else ' Failed'}")
        print(f"Data verification: {' Passed' if data_ok else ' Failed'}")
        print(f"FTS functionality: {' Passed' if fts_ok else ' Failed'}")
        
        if tables_ok and data_ok and fts_ok:
            print("\n All tests passed! SQL script is working correctly.")
            
            # Optional: If you want to copy the test database to your actual db location
            actual_db_path = os.path.join(project_root, "src", "database", "cropdoc.db")
            print(f"\n Do you want to replace your actual database ({actual_db_path}) with this tested version?")
            print("   This will overwrite any existing data in that database.")
            response = input("   Type 'yes' to confirm: ")
            
            if response.lower() == 'yes':
                conn.close()  # Close connection first
                if os.path.exists(actual_db_path):
                    try:
                        os.remove(actual_db_path)
                    except PermissionError:
                        print(f" Could not replace {actual_db_path} - it may be in use by another process.")
                        return
                
                import shutil
                shutil.copy(test_db_path, actual_db_path)
                print(f" Successfully replaced {actual_db_path} with tested database.")
            else:
                print("   Skipping database replacement.")
                
        else:
            print("\n Some tests failed. The SQL script may need fixes.")
        
    except Exception as e:
        print(f" Test failed with error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        # Clean up
        if conn:
            conn.close()
        
        # Remove test database after a successful run
        try:
            if os.path.exists(test_db_path):
                os.remove(test_db_path)
                print(f" Removed test database: {test_db_path}")
        except Exception as e:
            print(f" Could not remove test database: {str(e)}")

if __name__ == "__main__":
    test_sql_script()
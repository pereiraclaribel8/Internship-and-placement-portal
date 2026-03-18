"""
Migration script to add missing fields to tbl_student table:
- Phno (phone number)
- Graduation_year
- cgpa
"""
import sqlite3
import os

# Get the database path
base_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(base_dir, 'instance', 'project.db')

print(f"Connecting to database: {db_path}")

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check existing columns
    cursor.execute("PRAGMA table_info(tbl_student)")
    columns = [column[1] for column in cursor.fetchall()]
    print(f"Existing columns: {columns}")
    
    # Add Phno column if it doesn't exist
    if 'Phno' not in columns:
        print("Adding 'Phno' column...")
        cursor.execute("ALTER TABLE tbl_student ADD COLUMN Phno VARCHAR(20)")
        print("+ Added 'Phno' column")
    else:
        print("'Phno' column already exists")
    
    # Add Graduation_year column if it doesn't exist
    if 'Graduation_year' not in columns:
        print("Adding 'Graduation_year' column...")
        cursor.execute("ALTER TABLE tbl_student ADD COLUMN Graduation_year INTEGER")
        print("+ Added 'Graduation_year' column")
    else:
        print("'Graduation_year' column already exists")
    
    # Add cgpa column if it doesn't exist
    if 'cgpa' not in columns:
        print("Adding 'cgpa' column...")
        cursor.execute("ALTER TABLE tbl_student ADD COLUMN cgpa DECIMAL(4, 2)")
        print("+ Added 'cgpa' column")
    else:
        print("'cgpa' column already exists")
    
    conn.commit()
    print("\nMigration completed successfully!")
    
except sqlite3.Error as e:
    print(f"Database error: {e}")
    conn.rollback()
finally:
    conn.close()

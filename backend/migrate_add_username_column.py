"""
Migration script to add 'username' column to tbl_student table
and update existing records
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
    
    # Add username column if it doesn't exist
    if 'username' not in columns:
        print("\nAdding 'username' column...")
        cursor.execute("ALTER TABLE tbl_student ADD COLUMN username VARCHAR(255)")
        print("+ Added 'username' column")
        
        # Copy college_id values to username for existing records
        # (since college_id currently contains the username)
        print("\nMigrating existing data...")
        cursor.execute("UPDATE tbl_student SET username = college_id")
        print("+ Copied college_id to username for existing records")
        
        print("\nWARNING: You need to manually update college_id values to actual college IDs")
        print("The current college_id values (usernames) have been copied to the new username column")
        
    else:
        print("'username' column already exists")
    
    conn.commit()
    print("\nMigration completed successfully!")
    print("\nNEXT STEPS:")
    print("1. Update college_id values in tbl_student to actual college IDs")
    print("2. Restart the backend server")
    
except sqlite3.Error as e:
    print(f"Database error: {e}")
    conn.rollback()
finally:
    conn.close()

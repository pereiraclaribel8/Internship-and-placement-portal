"""
Migration script to add verification_status and rejection_reason columns to tbl_internship
Run this script to update the existing database schema.
"""
import sqlite3
import os

def migrate():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, 'instance', 'project.db')
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check if columns already exist
    cursor.execute("PRAGMA table_info(tbl_internship)")
    columns = [col[1] for col in cursor.fetchall()]
    
    if 'verification_status' not in columns:
        cursor.execute("""
            ALTER TABLE tbl_internship 
            ADD COLUMN verification_status VARCHAR(50) DEFAULT 'Pending'
        """)
        print("Added verification_status column to tbl_internship")
    else:
        print("verification_status column already exists")
    
    if 'rejection_reason' not in columns:
        cursor.execute("""
            ALTER TABLE tbl_internship 
            ADD COLUMN rejection_reason TEXT
        """)
        print("Added rejection_reason column to tbl_internship")
    else:
        print("rejection_reason column already exists")
    
    conn.commit()
    conn.close()
    print("Migration completed successfully!")

if __name__ == "__main__":
    migrate()

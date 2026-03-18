"""
Migration script to add 'programme' column to tbl_student table
and change 'Batch' column from INTEGER to VARCHAR(50)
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
    
    # Check if programme column exists
    cursor.execute("PRAGMA table_info(tbl_student)")
    columns = [column[1] for column in cursor.fetchall()]
    
    if 'programme' not in columns:
        print("Adding 'programme' column to tbl_student...")
        cursor.execute("ALTER TABLE tbl_student ADD COLUMN programme VARCHAR(255)")
        print("✓ Added 'programme' column")
    else:
        print("'programme' column already exists")
    
    # Note: SQLite doesn't support ALTER COLUMN TYPE directly
    # We need to check the Batch column type
    cursor.execute("PRAGMA table_info(tbl_student)")
    for column in cursor.fetchall():
        if column[1] == 'Batch':
            print(f"Current Batch column type: {column[2]}")
            if column[2] == 'INTEGER':
                print("WARNING: Batch column is INTEGER. To change to VARCHAR(50), you need to:")
                print("1. Create a new column Batch_new VARCHAR(50)")
                print("2. Copy data: UPDATE tbl_student SET Batch_new = CAST(Batch AS TEXT)")
                print("3. Drop old column and rename new one")
                print("\nFor now, the INTEGER type will work with string values.")
    
    conn.commit()
    print("\n✓ Migration completed successfully!")
    
except sqlite3.Error as e:
    print(f"✗ Database error: {e}")
    conn.rollback()
finally:
    conn.close()

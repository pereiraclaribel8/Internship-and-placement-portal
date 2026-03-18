"""
One-time migration: add application form columns to tbl_drive_application.
Run from backend folder: python migrate_drive_application_columns.py
"""
import os
import sqlite3

base_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(base_dir, 'instance', 'project.db')

COLUMNS = [
    ('applicant_name', 'VARCHAR(255)'),
    ('phone', 'VARCHAR(50)'),
    ('email', 'VARCHAR(255)'),
    ('grade_10', 'NUMERIC(5,2)'),
    ('grade_12', 'NUMERIC(5,2)'),
    ('cgpa', 'NUMERIC(4,2)'),
    ('resume_path', 'VARCHAR(500)'),
]

def main():
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}. Skipping migration.")
        return
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    for col_name, col_type in COLUMNS:
        try:
            cur.execute(f'ALTER TABLE tbl_drive_application ADD COLUMN {col_name} {col_type}')
            print(f"Added column: {col_name}")
        except sqlite3.OperationalError as e:
            if 'duplicate column name' in str(e).lower():
                print(f"Column already exists: {col_name}")
            else:
                raise
    conn.commit()
    conn.close()
    print("Migration done.")

if __name__ == '__main__':
    main()

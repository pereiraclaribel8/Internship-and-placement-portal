"""
One-time migration: create tbl_verification.
Run from backend folder: python migrate_tbl_verification.py
"""
import os
import sqlite3

base_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(base_dir, 'instance', 'project.db')

SQL = """
CREATE TABLE IF NOT EXISTS tbl_verification (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    record_type VARCHAR(50) NOT NULL,
    record_id INTEGER NOT NULL,
    verification_status VARCHAR(50) NOT NULL,
    rejection_reason TEXT,
    verified_by VARCHAR(100),
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

def main():
    if not os.path.exists(db_path):
        print("Database not found at:", db_path)
        return
    conn = sqlite3.connect(db_path)
    conn.execute(SQL)
    conn.commit()
    conn.close()
    print("tbl_verification created or already exists. Done.")

if __name__ == '__main__':
    main()

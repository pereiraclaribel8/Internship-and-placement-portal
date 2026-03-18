"""Quick script to inspect project.db - run from backend folder: python check_db.py"""
import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'instance', 'project.db')
if not os.path.exists(db_path):
    print("Database not found at:", db_path)
    exit(1)

conn = sqlite3.connect(db_path)
cur = conn.cursor()

print("=== TABLES ===")
cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
for t in cur.fetchall():
    print(" ", t[0])

print("\n=== TBL_STUDENT COLUMNS ===")
cur.execute("PRAGMA table_info(tbl_student)")
for c in cur.fetchall():
    print(" ", c[1], "-", c[2])

print("\n=== ROW COUNT ===")
cur.execute("SELECT COUNT(*) FROM tbl_student")
print(" tbl_student:", cur.fetchone()[0], "rows")

print("\n=== ALL ROWS IN TBL_STUDENT ===")
cur.execute("PRAGMA table_info(tbl_student)")
cols = [c[1] for c in cur.fetchall()]
cur.execute("SELECT * FROM tbl_student")
for i, row in enumerate(cur.fetchall(), 1):
    print(" ", i, dict(zip(cols, row)))

conn.close()
print("\nDone.")

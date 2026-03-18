"""
Script to update college_id values in tbl_student table
Run this to set actual college IDs for existing students
"""
import sqlite3
import os

# Get the database path
base_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(base_dir, 'instance', 'project.db')

print(f"Connecting to database: {db_path}")
print("\nThis script will help you update college_id values for existing students")
print("=" * 70)

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get all students
    cursor.execute("SELECT std_id, college_id, username, First_name, Last_name FROM tbl_student")
    students = cursor.fetchall()
    
    if not students:
        print("No students found in database")
        conn.close()
        exit()
    
    print(f"\nFound {len(students)} student(s):\n")
    
    for student in students:
        std_id, old_college_id, username, first_name, last_name = student
        print(f"Student ID: {std_id}")
        print(f"Name: {first_name} {last_name}")
        print(f"Username: {username}")
        print(f"Current College ID: {old_college_id}")
        
        # Prompt for new college ID
        new_college_id = input(f"Enter actual College ID (roll number) for {first_name} {last_name}: ").strip()
        
        if new_college_id:
            cursor.execute("UPDATE tbl_student SET college_id = ? WHERE std_id = ?", (new_college_id, std_id))
            print(f"+ Updated college_id to: {new_college_id}\n")
        else:
            print("Skipped (no input provided)\n")
        
        print("-" * 70)
    
    conn.commit()
    print("\nAll updates completed successfully!")
    print("Please restart the backend server.")
    
except sqlite3.Error as e:
    print(f"Database error: {e}")
    conn.rollback()
except KeyboardInterrupt:
    print("\n\nOperation cancelled by user")
    conn.rollback()
finally:
    conn.close()

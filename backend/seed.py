from app import app
from models import db, User
from werkzeug.security import generate_password_hash

def seed_data():
    with app.app_context():
        # Drop and recreate for a clean start (Optional: remove db.drop_all() if you have data)
        db.create_all()

        # Define users to create
        users = [
            {"username": "admin1", "password": "password123", "role": "Admin"},
            {"username": "faculty1", "password": "password123", "role": "Faculty"},
            {"username": "student1", "password": "password123", "role": "Student"}
        ]

        for user_data in users:
            # Check if user already exists
            if not User.query.filter_by(username=user_data["username"]).first():
                new_user = User(
                    username=user_data["username"],
                    password_hash=generate_password_hash(user_data["password"]),
                    role=user_data["role"]
                )
                db.session.add(new_user)
        
        db.session.commit()
        print("Test users created: admin1, faculty1, student1 (Password: password123)")

if __name__ == "__main__":
    seed_data()
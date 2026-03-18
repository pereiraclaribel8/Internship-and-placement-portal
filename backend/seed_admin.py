from app import app, db, User
from werkzeug.security import generate_password_hash

def create_admin():
    with app.app_context():
        # Check if admin already exists
        admin = User.query.filter_by(role='Admin').first()
        if not admin:
            new_admin = User(
                id='ADMIN001',
                username='admin_user',
                password_hash=generate_password_hash('admin123'), # Change this password!
                role='Admin',
                is_first_login=False
            )
            db.session.add(new_admin)
            db.session.commit()
            print("Admin user created successfully!")
        else:
            print("Admin already exists.")

if __name__ == '__main__':
    create_admin()
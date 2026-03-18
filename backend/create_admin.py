from app import app, db, User
from werkzeug.security import generate_password_hash

with app.app_context():
    admin = User(
        id="ADMIN001",
        username="admin_user",
        password_hash=generate_password_hash("admin123"),
        role="Admin",
        is_first_login=False
    )
    db.session.add(admin)
    db.session.commit()
    print("Admin user created!")
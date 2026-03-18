from app import app
from models import db, User, Student

with app.app_context():
    u = User.query.filter_by(username='student1').first()
    if not u:
        print('User student1 not found')
    else:
        if not Student.query.filter_by(college_id='C001').first():
            s = Student(user_id=u.id, college_id='C001', First_name='John', Last_name='Doe', email='john@example.com', department='CS', Batch=2024)
            db.session.add(s)
            db.session.commit()
            print('Student created')
        else:
            print('Student already exists')

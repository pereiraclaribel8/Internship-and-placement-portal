from app import app
from models import db, Faculty

with app.app_context():
    rows = Faculty.query.all()
    for r in rows:
        print({
            'fac_id': r.fac_id,
            'First_name': r.First_name,
            'Last_name': r.Last_name,
            'email': r.email,
            'department': r.department,
            'designation': r.designation
        })
    if not rows:
        print('No faculty rows found')

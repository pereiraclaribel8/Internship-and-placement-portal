import os
import random
import re
import string
import smtplib
from datetime import datetime
from email.message import EmailMessage
from flask import Flask, request, jsonify, make_response
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash 
import io
import xlsxwriter
from datetime import datetime

from sqlalchemy import text
from models import (
    db, Student, Faculty, User, Progression, Placement, 
    Internship, Study, Exam, Startup, CampusDrive, 
    DriveApplication, Verification, Notification
)

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
base_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(base_dir, 'instance', 'project.db')
uploads_dir = os.path.join(base_dir, 'uploads')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'dev_secret_key'
app.config['UPLOAD_FOLDER'] = uploads_dir

db.init_app(app)

# Serve uploaded files
@app.route('/uploads/<path:filename>')
def serve_upload(filename):
    from flask import send_from_directory
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# --- HELPERS ---
def model_to_dict(obj):
    if obj is None: return {}
    return {col.name: getattr(obj, col.name) for col in obj.__table__.columns}

def generate_custom_username(first_name, last_name, unique_id):
    """Generates username in f.lastname format (e.g., a.suresh)"""
    if not first_name or not last_name:
        return str(unique_id).lower()
    
    base_username = f"{first_name[0].lower()}.{last_name.lower()}"
    
    # Handle duplicate usernames by appending part of the ID
    exists = User.query.filter_by(username=base_username).first()
    if exists:
        return f"{base_username}_{str(unique_id)[-3:]}"
    
    return base_username

def normalize_student_type(value, default='final_year'):
    raw = (value or default or '').strip().lower()
    if raw in ('final_year', 'finalyear', 'final-year', 'final'):
        return 'final_year'
    if raw in ('passout', 'passed_out', 'passed-out', 'alumni', 'alumnus'):
        return 'passout'
    return None

def build_batch_from_start_year(start_year):
    duration = 3 if start_year <= 2023 else 4
    return f"{start_year}-{start_year + duration}"

def normalize_batch_value(value, required=True):
    raw = (value or '').strip()
    if not raw:
        return None if not required else None

    match = re.fullmatch(r'(\d{4})(?:\s*-\s*(\d{4}))?', raw)
    if not match:
        return None

    start_year = int(match.group(1))
    if start_year < 1990 or start_year > 2100:
        return None

    return build_batch_from_start_year(start_year)


def get_current_academic_end_year():
    now = datetime.now()
    return now.year + 1 if now.month >= 7 else now.year


def derive_student_type(student):
    """Derive effective student type, prioritizing explicit student_type."""
    explicit = normalize_student_type(getattr(student, 'student_type', None), default='') if student else None
    if explicit in ('passout', 'final_year'):
        return explicit

    batch_value = str(getattr(student, 'Batch', '') or '').strip()
    years = [int(y) for y in re.findall(r'\d{4}', batch_value)]
    if years:
        batch_end = years[1] if len(years) >= 2 else years[0]
        return 'final_year' if batch_end == get_current_academic_end_year() else 'passout'

    return 'passout'

def ensure_student_type_column():
    """Best-effort migration helper for existing SQLite databases."""
    try:
        columns = db.session.execute(text("PRAGMA table_info('tbl_student')")).mappings().all()
        existing = {col['name'] for col in columns}
        if 'student_type' not in existing:
            db.session.execute(
                text("ALTER TABLE tbl_student ADD COLUMN student_type VARCHAR(20) NOT NULL DEFAULT 'final_year'")
            )
            db.session.commit()
    except Exception as migration_error:
        db.session.rollback()
        print(f"[WARN] Unable to ensure student_type column: {migration_error}")

def ensure_student_status_column():
    """Best-effort migration helper for student active/inactive status."""
    try:
        columns = db.session.execute(text("PRAGMA table_info('tbl_student')")).mappings().all()
        existing = {col['name'] for col in columns}
        if 'status' not in existing:
            db.session.execute(
                text("ALTER TABLE tbl_student ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'Active'")
            )
            db.session.commit()
    except Exception as migration_error:
        db.session.rollback()
        print(f"[WARN] Unable to ensure student status column: {migration_error}")


def ensure_drive_application_rejection_reason_column():
    """Best-effort migration helper for existing SQLite databases."""
    try:
        columns = db.session.execute(text("PRAGMA table_info('tbl_drive_application')")).mappings().all()
        existing = {col['name'] for col in columns}
        if 'rejection_reason' not in existing:
            db.session.execute(
                text("ALTER TABLE tbl_drive_application ADD COLUMN rejection_reason TEXT")
            )
            db.session.commit()
    except Exception as migration_error:
        db.session.rollback()
        print(f"[WARN] Unable to ensure drive application rejection_reason column: {migration_error}")


def ensure_notification_target_student_username_column():
    """Best-effort migration helper for student-specific notifications."""
    try:
        columns = db.session.execute(text("PRAGMA table_info('tbl_notification')")).mappings().all()
        existing = {col['name'] for col in columns}
        if 'target_student_username' not in existing:
            db.session.execute(
                text("ALTER TABLE tbl_notification ADD COLUMN target_student_username VARCHAR(255)")
            )
            db.session.commit()
    except Exception as migration_error:
        db.session.rollback()
        print(f"[WARN] Unable to ensure notification target_student_username column: {migration_error}")


def send_credentials_email(recipient_email, full_name, username, temp_password, role):
    default_sender = 'placementportal32@gmail.com'
    smtp_host = os.getenv('SMTP_HOST', 'smtp.gmail.com')
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_username = os.getenv('SMTP_USERNAME', default_sender)
    smtp_password = 'ojut vrfr lxxd ijhs'
    smtp_sender = os.getenv('SMTP_SENDER', default_sender)
    smtp_use_tls = os.getenv('SMTP_USE_TLS', 'true').lower() == 'true'

    if not smtp_password:
        raise ValueError(
            'SMTP_PASSWORD is not configured for placementportal32@gmail.com. '
            'Set a Gmail App Password in SMTP_PASSWORD.'
        )

    msg = EmailMessage()
    msg['Subject'] = f'{role} Portal Account Credentials'
    msg['From'] = smtp_sender
    msg['To'] = recipient_email
    msg.set_content(
        f"Hello {full_name},\n\n"
        f"Your account has been created in the portal.\n\n"
        f"Username: {username}\n"
        f"Temporary Password: {temp_password}\n\n"
        "Please log in and change your password immediately.\n\n"
        "Regards,\n"
        "Portal Admin"
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        if smtp_use_tls:
            server.starttls()
        server.login(smtp_username, smtp_password)
        server.send_message(msg)

# -------------------------------------------------------------
# ------------------ 1. STUDENT MANAGEMENT --------------------
# -------------------------------------------------------------

@app.route('/students', methods=['GET', 'POST'])
def handle_students():
    if request.method == 'GET':
        try:
            students = Student.query.all()
            return jsonify([model_to_dict(s) for s in students]), 200
        except Exception as e:
            return jsonify({"error": "Failed to retrieve students: " + str(e)}), 500

    if request.method == 'POST':
        try:
            data = request.json
            c_id = data.get('college_id')
            f_name = data.get('First_name')
            l_name = data.get('Last_name')
            student_type = normalize_student_type(data.get('student_type'), default='final_year')
            batch = normalize_batch_value(data.get('Batch'), required=True)

            if student_type is None:
                return jsonify({"error": "Invalid student_type. Allowed values: final_year, passout"}), 400
            if student_type != 'final_year':
                return jsonify({"error": "Admin student onboarding supports only final_year students. Passout students must self-register."}), 400
            if batch is None:
                return jsonify({"error": "Invalid Batch. Provide admission start year (e.g., 2022) or range (e.g., 2022-2025)."}), 400

            # 1. Generate Username
            username = generate_custom_username(f_name, l_name, c_id)

            # 2. Prevent duplicate User ID
            if User.query.get(c_id):
                return jsonify({"error": f"User ID {c_id} already exists"}), 400

            temp_password = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
            
            # 3. Create Login Record
            new_user = User(
                id=c_id,
                username=username,
                password_hash=generate_password_hash(temp_password),
                role='Student',
                is_first_login=True
            )
            db.session.add(new_user)
            db.session.flush() 
            
            # 4. Create Student Record
            new_student = Student(
                college_id=c_id,  # Store the actual college ID
                username=username,  # Link to login username
                First_name=f_name,
                Last_name=l_name,
                email=data.get('email'),
                department=data.get('department'),
                student_type=student_type,
                Batch=batch,
                programme=data.get('programme')
            )
            db.session.add(new_student)
            email_sent = True
            email_error = None
            try:
                send_credentials_email(
                    recipient_email=data.get('email'),
                    full_name=f"{f_name} {l_name}".strip(),
                    username=username,
                    temp_password=temp_password,
                    role='Student'
                )
            except Exception as mail_error:
                email_sent = False
                email_error = str(mail_error)
            db.session.commit()
            
            return jsonify({
                "success": True, 
                "generated_username": username,
                "temp_password": temp_password,
                "email_sent": email_sent,
                "email_error": email_error
            }), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Failed to create student: " + str(e)}), 500


@app.route('/students/bulk', methods=['POST'])
def bulk_create_students():
    try:
        data = request.json or {}
        rows = data.get('students', [])

        if not isinstance(rows, list) or len(rows) == 0:
            return jsonify({"error": "students must be a non-empty array"}), 400

        results = []
        success_count = 0
        failure_count = 0

        for index, row in enumerate(rows, start=1):
            try:
                college_id = (row.get('college_id') or '').strip()
                first_name = (row.get('First_name') or row.get('first_name') or '').strip()
                last_name = (row.get('Last_name') or row.get('last_name') or '').strip()
                email = (row.get('email') or '').strip()
                department = (row.get('department') or '').strip()
                batch = (row.get('Batch') or row.get('batch') or '').strip()
                programme = (row.get('programme') or row.get('Programme') or '').strip()
                student_type = normalize_student_type(row.get('student_type'), default='final_year')
                normalized_batch = normalize_batch_value(batch, required=True)

                if not all([college_id, first_name, last_name, email, department, batch, programme]):
                    raise ValueError("Missing required fields")
                if student_type is None:
                    raise ValueError("Invalid student_type. Allowed values: final_year, passout")
                if student_type != 'final_year':
                    raise ValueError("Bulk onboarding supports only final_year students. Passout students must self-register.")
                if normalized_batch is None:
                    raise ValueError("Invalid Batch. Provide admission start year (e.g., 2022) or range (e.g., 2022-2025).")

                if User.query.get(college_id):
                    raise ValueError(f"User ID {college_id} already exists")

                if Student.query.filter_by(college_id=college_id).first():
                    raise ValueError(f"Student college_id {college_id} already exists")

                if Student.query.filter_by(email=email).first():
                    raise ValueError(f"Student email {email} already exists")

                username = generate_custom_username(first_name, last_name, college_id)
                temp_password = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

                new_user = User(
                    id=college_id,
                    username=username,
                    password_hash=generate_password_hash(temp_password),
                    role='Student',
                    is_first_login=True
                )
                db.session.add(new_user)
                db.session.flush()

                new_student = Student(
                    college_id=college_id,
                    username=username,
                    First_name=first_name,
                    Last_name=last_name,
                    email=email,
                    department=department,
                    student_type=student_type,
                    Batch=normalized_batch,
                    programme=programme
                )
                db.session.add(new_student)
                email_sent = True
                email_error = None
                try:
                    send_credentials_email(
                        recipient_email=email,
                        full_name=f"{first_name} {last_name}".strip(),
                        username=username,
                        temp_password=temp_password,
                        role='Student'
                    )
                except Exception as mail_error:
                    email_sent = False
                    email_error = str(mail_error)
                db.session.commit()

                success_count += 1
                results.append({
                    "row": index,
                    "college_id": college_id,
                    "success": True,
                    "generated_username": username,
                    "temp_password": temp_password,
                    "email_sent": email_sent,
                    "email_error": email_error
                })
            except Exception as row_error:
                db.session.rollback()
                failure_count += 1
                results.append({
                    "row": index,
                    "college_id": row.get('college_id'),
                    "success": False,
                    "error": str(row_error)
                })

        return jsonify({
            "success": True,
            "summary": {
                "total": len(rows),
                "success": success_count,
                "failed": failure_count
            },
            "results": results
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Bulk student upload failed: " + str(e)}), 500

@app.route('/students/<int:std_id>', methods=['PUT'])
def update_student(std_id):
    try:
        student = Student.query.get(std_id)
        if not student:
            return jsonify({"error": "Student not found"}), 404
        
        data = request.json
        
        # Update only the fields that are provided
        if 'First_name' in data:
            student.First_name = data['First_name']
        if 'Last_name' in data:
            student.Last_name = data['Last_name']
        if 'email' in data:
            student.email = data['email']
        if 'Phno' in data:
            student.Phno = data['Phno']
        if 'programme' in data:
            student.programme = data['programme']
        if 'department' in data:
            student.department = data['department']
        if 'Batch' in data:
            normalized_batch = normalize_batch_value(data['Batch'], required=True)
            if normalized_batch is None:
                return jsonify({"error": "Invalid Batch. Provide admission start year (e.g., 2022) or range (e.g., 2022-2025)."}), 400
            student.Batch = normalized_batch
        if 'Graduation_year' in data:
            student.Graduation_year = data['Graduation_year']
        if 'cgpa' in data:
            student.cgpa = data['cgpa']
        if 'status' in data:
            normalized_status = str(data['status']).strip().lower()
            if normalized_status not in ('active', 'inactive'):
                return jsonify({"error": "Invalid status. Allowed values: Active, Inactive"}), 400
            student.status = 'Active' if normalized_status == 'active' else 'Inactive'
        
        db.session.commit()
        return jsonify({"success": True, "message": "Student updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update student: " + str(e)}), 500

# -------------------------------------------------------------
# ------------------ 2. FACULTY MANAGEMENT --------------------
# -------------------------------------------------------------

@app.route('/faculty', methods=['GET', 'POST'])
def handle_faculty():
    if request.method == 'GET':
        try:
            faculty_members = Faculty.query.all()
            return jsonify([model_to_dict(f) for f in faculty_members]), 200
        except Exception as e:
            return jsonify({"error": "Failed to retrieve faculty: " + str(e)}), 500

    if request.method == 'POST':
        try:
            data = request.json
            fac_id = data.get('faculty_id')
            f_name = data.get('First_name')
            l_name = data.get('Last_name')

            username = generate_custom_username(f_name, l_name, fac_id)

            if User.query.get(fac_id):
                return jsonify({"error": f"Faculty ID {fac_id} already exists"}), 400

            temp_password = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
            
            new_user = User(
                id=fac_id,
                username=username,
                password_hash=generate_password_hash(temp_password),
                role='Faculty',
                is_first_login=True
            )
            db.session.add(new_user)
            db.session.flush()

            new_faculty = Faculty(
                faculty_id=fac_id, 
                First_name=f_name,
                Last_name=l_name,
                email=data.get('email'),
                department=data.get('department'),
                designation=data.get('designation')
            )
            db.session.add(new_faculty)

            send_credentials_email(
                recipient_email=data.get('email'),
                full_name=f"{f_name} {l_name}".strip(),
                username=username,
                temp_password=temp_password,
                role='Faculty'
            )

            db.session.commit()
            
            return jsonify({
                "success": True, 
                "generated_username": username,
                "temp_password": temp_password,
                "email_sent": True
            }), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Failed to create faculty: " + str(e)}), 500


@app.route('/faculty/bulk', methods=['POST'])
def bulk_create_faculty():
    try:
        data = request.json or {}
        rows = data.get('faculty', [])

        if not isinstance(rows, list) or len(rows) == 0:
            return jsonify({"error": "faculty must be a non-empty array"}), 400

        results = []
        success_count = 0
        failure_count = 0

        for index, row in enumerate(rows, start=1):
            try:
                faculty_id = (row.get('faculty_id') or '').strip()
                first_name = (row.get('First_name') or row.get('first_name') or '').strip()
                last_name = (row.get('Last_name') or row.get('last_name') or '').strip()
                email = (row.get('email') or '').strip()
                department = (row.get('department') or '').strip()
                designation = (row.get('designation') or '').strip()

                if not all([faculty_id, first_name, last_name, email, department, designation]):
                    raise ValueError("Missing required fields")

                if User.query.get(faculty_id):
                    raise ValueError(f"Faculty ID {faculty_id} already exists")

                if Faculty.query.filter_by(faculty_id=faculty_id).first():
                    raise ValueError(f"Faculty ID {faculty_id} already exists in faculty table")

                if Faculty.query.filter_by(email=email).first():
                    raise ValueError(f"Faculty email {email} already exists")

                username = generate_custom_username(first_name, last_name, faculty_id)
                temp_password = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

                new_user = User(
                    id=faculty_id,
                    username=username,
                    password_hash=generate_password_hash(temp_password),
                    role='Faculty',
                    is_first_login=True
                )
                db.session.add(new_user)
                db.session.flush()

                new_faculty = Faculty(
                    faculty_id=faculty_id,
                    First_name=first_name,
                    Last_name=last_name,
                    email=email,
                    department=department,
                    designation=designation
                )
                db.session.add(new_faculty)

                send_credentials_email(
                    recipient_email=email,
                    full_name=f"{first_name} {last_name}".strip(),
                    username=username,
                    temp_password=temp_password,
                    role='Faculty'
                )

                db.session.commit()

                success_count += 1
                results.append({
                    "row": index,
                    "faculty_id": faculty_id,
                    "success": True,
                    "generated_username": username,
                    "temp_password": temp_password,
                    "email_sent": True
                })
            except Exception as row_error:
                db.session.rollback()
                failure_count += 1
                results.append({
                    "row": index,
                    "faculty_id": row.get('faculty_id'),
                    "success": False,
                    "error": str(row_error)
                })

        return jsonify({
            "success": True,
            "summary": {
                "total": len(rows),
                "success": success_count,
                "failed": failure_count
            },
            "results": results
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Bulk faculty upload failed: " + str(e)}), 500

# -------------------------------------------------------------
# ----------------- 3. LOGIN & AUTH ROUTES --------------------
# -------------------------------------------------------------

@app.route('/login', methods=['POST'])
def login():
    data = request.json or {}
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    
    if user and check_password_hash(user.password_hash, password):
        profile_id = None
        student_type = None
        if user.role == 'Student':
            std = Student.query.filter_by(username=user.username).first()
            profile_id = std.std_id if std else None
            student_type = derive_student_type(std) if std else None

        return jsonify({
            "success": True,
            "user": {
                "id": user.id,
                "profile_id": profile_id,
                "username": user.username,
                "role": user.role,
                "is_first_login": user.is_first_login,
                "student_type": student_type
            }
        }), 200
    return jsonify({"error": "Invalid username or password"}), 401


@app.route('/api/student/profile/<path:user_id>', methods=['GET'])
def get_student_profile(user_id):
    """Student profile summary used by dashboard and student UI."""
    try:
        user = User.query.get(user_id)
        student = None
        if user:
            student = Student.query.filter_by(username=user.username).first()
        if not student:
            student = Student.query.filter_by(username=user_id).first()
        if not student:
            return jsonify({"error": "Student not found"}), 404

        return jsonify({
            "first_name": student.First_name or "",
            "last_name": student.Last_name or "",
            "programme": student.programme or "",
            "batch": student.Batch or "",
            "student_type": derive_student_type(student)
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/students/passout/register', methods=['POST'])
def register_passout_student():
    """Self-registration endpoint for passout students."""
    try:
        data = request.json or {}
        college_id = (data.get('college_id') or '').strip()
        first_name = (data.get('First_name') or data.get('first_name') or '').strip()
        last_name = (data.get('Last_name') or data.get('last_name') or '').strip()
        email = (data.get('email') or '').strip()
        department = (data.get('department') or '').strip()
        batch = (data.get('Batch') or data.get('batch') or '').strip()
        programme = (data.get('programme') or data.get('Programme') or '').strip()
        normalized_batch = normalize_batch_value(batch, required=False) if batch else None

        if not all([college_id, first_name, last_name, email]):
            return jsonify({"error": "college_id, first_name, last_name, and email are required"}), 400
        if batch and normalized_batch is None:
            return jsonify({"error": "Invalid Batch. Provide admission start year (e.g., 2022) or range (e.g., 2022-2025)."}), 400
        if User.query.get(college_id):
            return jsonify({"error": f"User ID {college_id} already exists"}), 400
        if Student.query.filter_by(college_id=college_id).first():
            return jsonify({"error": f"Student college_id {college_id} already exists"}), 400
        if Student.query.filter_by(email=email).first():
            return jsonify({"error": f"Student email {email} already exists"}), 400

        # Auto-generate password
        import secrets
        import string
        password = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(10))
        
        username = generate_custom_username(first_name, last_name, college_id)
        if User.query.filter_by(username=username).first():
            username = f"{username}_{str(college_id)[-3:]}"

        new_user = User(
            id=college_id,
            username=username,
            password_hash=generate_password_hash(password),
            role='Student',
            is_first_login=False
        )
        db.session.add(new_user)
        db.session.flush()

        new_student = Student(
            college_id=college_id,
            username=username,
            First_name=first_name,
            Last_name=last_name,
            email=email,
            department=department or None,
            student_type='passout',
            Batch=normalized_batch,
            programme=programme or None
        )
        db.session.add(new_student)
        
        # Send email with credentials
        email_sent = True
        email_error = None
        try:
            send_credentials_email(
                recipient_email=email,
                full_name=f"{first_name} {last_name}".strip(),
                username=username,
                temp_password=password,
                role='Student'
            )
        except Exception as mail_error:
            email_sent = False
            email_error = str(mail_error)
        
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Passout student registration successful",
            "username": username,
            "temp_password": password if not email_sent else None,
            "email_sent": email_sent,
            "email_error": email_error
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Passout registration failed: " + str(e)}), 500

@app.route('/change-password', methods=['POST'])
def update_password():
    try:
        data = request.json
        username = data.get('username')
        new_pwd = data.get('new_password')
        
        user = User.query.filter_by(username=username).first()
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        user.password_hash = generate_password_hash(new_pwd)
        user.is_first_login = False
        db.session.commit()
        return jsonify({"success": True, "message": "Account activated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# -------------------------------------------------------------
# ------------------ 3. PROGRESSION MANAGEMENT ----------------
# -------------------------------------------------------------

@app.route('/api/student/progression/<path:student_id>', methods=['GET'])
def get_progression(student_id):
    try:
        # Support both username and login id from frontend localStorage.
        student = Student.query.filter_by(username=student_id).first()
        if not student:
            user = User.query.get(student_id)
            if user:
                student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"success": False, "error": "Student not found"}), 404
        
        # Get all progression records for the student
        progressions = Progression.query.filter_by(student_id=student.username).all()
        if not progressions:
            return jsonify({"success": True, "progression": []}), 200
        
        results = []

        def to_url_path(abs_path):
            if abs_path and abs_path.startswith(uploads_dir):
                rel = abs_path[len(uploads_dir):].replace('\\', '/')
                return f"/uploads{rel}" if rel else "/uploads"
            return abs_path

        for progression in progressions:
            verification_status = progression.verification_status or "Pending"
            progression_entries = []

            placements = Placement.query.filter_by(progression_id=progression.id).all()
            for placement in placements:
                progression_entries.append({
                    "id": f"placement-{placement.placement_id}",
                    "student_id": progression.student_id,
                    "category": "placement",
                    "verification_status": verification_status,
                    "rejection_reason": progression.rejection_reason,
                    "status": placement.status,
                    "details": {
                        "company_name": placement.company_name,
                        "designation": placement.designation,
                        "package": str(placement.package),
                        "location": placement.location,
                        "joining_date": str(placement.joining_date) if placement.joining_date else None,
                        "status": placement.status,
                        "offer_letter": to_url_path(placement.offer_letter)
                    }
                })

            studies = Study.query.filter_by(prog_id=progression.id).all()
            for study in studies:
                progression_entries.append({
                    "id": f"study-{study.study_id}",
                    "student_id": progression.student_id,
                    "category": "higher_studies",
                    "verification_status": verification_status,
                    "rejection_reason": progression.rejection_reason,
                    "status": study.admission_status,
                    "details": {
                        "university_name": study.university_name,
                        "program_name": study.program_name,
                        "program_type": study.program_type,
                        "field": study.field,
                        "admission_status": study.admission_status,
                        "admission_date": str(study.admission_date) if study.admission_date else None,
                        "joining_date": str(study.joining_date) if study.joining_date else None,
                        "admission_letter": to_url_path(study.admission_letter)
                    }
                })

            exams = Exam.query.filter_by(prog_id=progression.id).all()
            for exam in exams:
                progression_entries.append({
                    "id": f"exam-{exam.exam_id}",
                    "student_id": progression.student_id,
                    "category": "competitive_exam",
                    "verification_status": verification_status,
                    "rejection_reason": progression.rejection_reason,
                    "status": exam.status,
                    "details": {
                        "exam_name": exam.exam_name,
                        "exam_type": exam.exam_type,
                        "score": exam.score,
                        "status": exam.status,
                        "result": to_url_path(exam.result)
                    }
                })

            startups = Startup.query.filter_by(prog_id=progression.id).all()
            for startup in startups:
                progression_entries.append({
                    "id": f"startup-{startup.id}",
                    "student_id": progression.student_id,
                    "category": "entrepreneurship",
                    "verification_status": verification_status,
                    "rejection_reason": progression.rejection_reason,
                    "status": startup.status,
                    "details": {
                        "startup_name": startup.startup_name,
                        "industry": startup.industry,
                        "website": startup.website,
                        "founding_year": startup.founding_year,
                        "status": startup.status,
                        "description": startup.description,
                        "email": startup.email,
                        "phone": startup.phone,
                        "certificate": to_url_path(startup.certificate)
                    }
                })

            # Fallback: progression exists but no detail table row yet.
            if not progression_entries:
                progression_entries.append({
                    "id": progression.id,
                    "student_id": progression.student_id,
                    "category": progression.chosen_path,
                    "verification_status": verification_status,
                    "rejection_reason": progression.rejection_reason,
                    "status": "Pending",
                    "details": {}
                })

            results.extend(progression_entries)

        return jsonify({"success": True, "progression": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/student/progression/submit', methods=['POST'])
def submit_progression():
    try:
        user_id = request.form.get('user_id')
        category = request.form.get('category')
        
        # Get student by user_id
        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"error": "Student not found"}), 404
        
        # Check if progression already exists
        existing_progression = Progression.query.filter_by(student_id=user.username).first()
        if not existing_progression:
            # Create progression record
            new_progression = Progression(
                student_id=user.username,
                chosen_path=category
            )
            db.session.add(new_progression)
            db.session.flush()
            progression_id = new_progression.id
        else:
            progression_id = existing_progression.id
            existing_progression.chosen_path = category
        
        # Handle file uploads
        upload_folder = os.path.join(os.path.dirname(__file__), 'uploads')
        
        # Route to appropriate table based on category
        if category == 'placement':
            # Save to tbl_placement
            offer_letter_file = request.files.get('offer_letter')
            offer_letter_path = None
            if offer_letter_file:
                offer_letter_folder = os.path.join(upload_folder, 'offer_letters')
                os.makedirs(offer_letter_folder, exist_ok=True)
                offer_letter_path = os.path.join(offer_letter_folder, offer_letter_file.filename)
                offer_letter_file.save(offer_letter_path)
            
            placement = Placement(
                std_id=student.std_id,
                progression_id=progression_id,
                company_name=request.form.get('company_name'),
                designation=request.form.get('designation'),
                package=float(request.form.get('package')),
                joining_date=datetime.strptime(request.form.get('joining_date'), '%Y-%m-%d').date(),
                location=request.form.get('location'),
                status=request.form.get('status'),
                offer_letter=offer_letter_path
            )
            db.session.add(placement)
            
        elif category == 'higher_studies':
            # Save to tbl_study
            admission_letter_file = request.files.get('admission_letter')
            admission_letter_path = None
            if admission_letter_file:
                admission_folder = os.path.join(upload_folder, 'admission_letters')
                os.makedirs(admission_folder, exist_ok=True)
                admission_letter_path = os.path.join(admission_folder, admission_letter_file.filename)
                admission_letter_file.save(admission_letter_path)
            
            study = Study(
                prog_id=progression_id,
                std_id=student.std_id,
                university_name=request.form.get('university_name'),
                program_name=request.form.get('program_name'),
                program_type=request.form.get('program_type'),
                field=request.form.get('field'),
                admission_status=request.form.get('admission_status'),
                admission_date=datetime.strptime(request.form.get('admission_date'), '%Y-%m-%d').date(),
                joining_date=datetime.strptime(request.form.get('joining_date'), '%Y-%m-%d').date(),
                admission_letter=admission_letter_path
            )
            db.session.add(study)
            
        elif category == 'competitive_exam':
            # Save to tbl_exam
            result_file = request.files.get('result_file')
            result_path = None
            if result_file:
                scorecard_folder = os.path.join(upload_folder, 'scorecards')
                os.makedirs(scorecard_folder, exist_ok=True)
                result_path = os.path.join(scorecard_folder, result_file.filename)
                result_file.save(result_path)
            
            exam = Exam(
                prog_id=progression_id,
                std_id=student.std_id,
                exam_name=request.form.get('exam_name'),
                exam_type=request.form.get('exam_type'),
                score=int(request.form.get('score')),
                status=request.form.get('status'),
                result=result_path or ''
            )
            db.session.add(exam)
            
        elif category == 'entrepreneurship':
            # Save to tbl_startup
            certificate_file = request.files.get('certificate_file')
            certificate_path = None
            if certificate_file:
                startup_folder = os.path.join(upload_folder, 'startup_certificates')
                os.makedirs(startup_folder, exist_ok=True)
                certificate_path = os.path.join(startup_folder, certificate_file.filename)
                certificate_file.save(certificate_path)
            
            startup = Startup(
                prog_id=progression_id,
                std_id=student.std_id,
                startup_name=request.form.get('startup_name'),
                industry=request.form.get('industry'),
                website=request.form.get('website'),
                founding_year=int(request.form.get('founding_year')),
                description=request.form.get('description'),
                email=request.form.get('email'),
                phone=request.form.get('phone'),
                status=request.form.get('status'),
                certificate=certificate_path
            )
            db.session.add(startup)
        
        db.session.commit()
        return jsonify({"success": True, "message": "Progression added successfully"}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@app.route('/api/student/progression/update', methods=['POST'])
def update_progression():
    """Student API to edit an existing progression detail row."""
    try:
        user_id = request.form.get('user_id')
        category = request.form.get('category')
        item_id = request.form.get('item_id')  # e.g., placement-3

        if not user_id or not category or not item_id:
            return jsonify({"error": "user_id, category and item_id are required"}), 400

        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404

        student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"error": "Student not found"}), 404

        progression = Progression.query.filter_by(student_id=user.username).first()
        if not progression:
            return jsonify({"error": "Progression not found"}), 404

        upload_folder = os.path.join(os.path.dirname(__file__), 'uploads')
        progression.chosen_path = category
        progression.verification_status = 'Pending'
        progression.rejection_reason = None

        try:
            _, raw_id = item_id.split('-', 1)
            row_id = int(raw_id)
        except Exception:
            return jsonify({"error": "Invalid item_id format"}), 400

        if category == 'placement':
            row = Placement.query.get(row_id)
            if not row or row.progression_id != progression.id:
                return jsonify({"error": "Placement record not found"}), 404

            offer_letter_file = request.files.get('offer_letter')
            if offer_letter_file:
                offer_letter_folder = os.path.join(upload_folder, 'offer_letters')
                os.makedirs(offer_letter_folder, exist_ok=True)
                offer_letter_path = os.path.join(offer_letter_folder, offer_letter_file.filename)
                offer_letter_file.save(offer_letter_path)
                row.offer_letter = offer_letter_path

            row.company_name = request.form.get('company_name')
            row.designation = request.form.get('designation')
            row.package = float(request.form.get('package'))
            row.joining_date = datetime.strptime(request.form.get('joining_date'), '%Y-%m-%d').date()
            row.location = request.form.get('location')
            row.status = request.form.get('status')

        elif category == 'higher_studies':
            row = Study.query.get(row_id)
            if not row or row.prog_id != progression.id:
                return jsonify({"error": "Higher studies record not found"}), 404

            admission_letter_file = request.files.get('admission_letter')
            if admission_letter_file:
                admission_folder = os.path.join(upload_folder, 'admission_letters')
                os.makedirs(admission_folder, exist_ok=True)
                admission_letter_path = os.path.join(admission_folder, admission_letter_file.filename)
                admission_letter_file.save(admission_letter_path)
                row.admission_letter = admission_letter_path

            row.university_name = request.form.get('university_name')
            row.program_name = request.form.get('program_name')
            row.program_type = request.form.get('program_type')
            row.field = request.form.get('field')
            row.admission_status = request.form.get('admission_status')
            row.admission_date = datetime.strptime(request.form.get('admission_date'), '%Y-%m-%d').date()
            row.joining_date = datetime.strptime(request.form.get('joining_date'), '%Y-%m-%d').date()

        elif category == 'competitive_exam':
            row = Exam.query.get(row_id)
            if not row or row.prog_id != progression.id:
                return jsonify({"error": "Exam record not found"}), 404

            result_file = request.files.get('result_file')
            if result_file:
                scorecard_folder = os.path.join(upload_folder, 'scorecards')
                os.makedirs(scorecard_folder, exist_ok=True)
                result_path = os.path.join(scorecard_folder, result_file.filename)
                result_file.save(result_path)
                row.result = result_path

            row.exam_name = request.form.get('exam_name')
            row.exam_type = request.form.get('exam_type')
            row.score = int(request.form.get('score'))
            row.status = request.form.get('status')

        elif category == 'entrepreneurship':
            row = Startup.query.get(row_id)
            if not row or row.prog_id != progression.id:
                return jsonify({"error": "Startup record not found"}), 404

            certificate_file = request.files.get('certificate_file')
            if certificate_file:
                startup_folder = os.path.join(upload_folder, 'startup_certificates')
                os.makedirs(startup_folder, exist_ok=True)
                certificate_path = os.path.join(startup_folder, certificate_file.filename)
                certificate_file.save(certificate_path)
                row.certificate = certificate_path

            row.startup_name = request.form.get('startup_name')
            row.industry = request.form.get('industry')
            row.website = request.form.get('website')
            row.founding_year = int(request.form.get('founding_year'))
            row.description = request.form.get('description')
            row.email = request.form.get('email')
            row.phone = request.form.get('phone')
            row.status = request.form.get('status')
        else:
            return jsonify({"error": "Invalid category"}), 400

        db.session.commit()
        return jsonify({"success": True, "message": "Progression updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# -------------------------------------------------------------
# ------------------ ADMIN PROGRESSION MANAGEMENT --------------
# -------------------------------------------------------------

@app.route('/api/admin/progressions', methods=['GET'])
def get_all_progressions():
    """Admin API to get all student progressions"""
    try:
        # Get all progressions with student info
        progressions = Progression.query.all()
        if not progressions:
            return jsonify({"success": True, "progressions": []}), 200
        
        results = []
        for progression in progressions:
            # Get student info
            student = Student.query.filter_by(username=progression.student_id).first()
            
            result = {
                "id": progression.id,
                "student_id": progression.student_id,
                "student_name": f"{student.First_name} {student.Last_name}" if student else "Unknown",
                "college_id": student.college_id if student else "N/A",
                "department": student.department if student else "N/A",
                "category": progression.chosen_path,
                "verification_status": progression.verification_status or "Pending",
                "details": {}
            }
            
            # Helper function to convert absolute path to URL path
            def to_url_path(abs_path):
                if abs_path and uploads_dir:
                    # Normalize paths for comparison (handle Windows case sensitivity)
                    abs_path_normalized = abs_path.lower().replace('\\', '/')
                    uploads_dir_normalized = uploads_dir.lower().replace('\\', '/')
                    if abs_path_normalized.startswith(uploads_dir_normalized):
                        # Return the relative path with /uploads prefix
                        relative_path = abs_path[len(uploads_dir):].replace('\\', '/')
                        return f'/uploads{relative_path}' if relative_path else f'/uploads/{abs_path.split("/")[-1]}'
                return abs_path
            
            # Get category-specific details
            if progression.chosen_path == 'placement':
                placement = Placement.query.filter_by(progression_id=progression.id).first()
                if placement:
                    result["details"] = {
                        "company_name": placement.company_name,
                        "designation": placement.designation,
                        "package": str(placement.package),
                        "location": placement.location,
                        "joining_date": str(placement.joining_date) if placement.joining_date else None,
                        "status": placement.status,
                        "offer_letter": to_url_path(placement.offer_letter)
                    }
            elif progression.chosen_path == 'higher_studies':
                study = Study.query.filter_by(prog_id=progression.id).first()
                if study:
                    result["details"] = {
                        "university_name": study.university_name,
                        "program_name": study.program_name,
                        "program_type": study.program_type,
                        "field": study.field,
                        "admission_status": study.admission_status,
                        "admission_date": str(study.admission_date) if study.admission_date else None,
                        "joining_date": str(study.joining_date) if study.joining_date else None,
                        "admission_letter": to_url_path(study.admission_letter)
                    }
            elif progression.chosen_path == 'competitive_exam':
                exam = Exam.query.filter_by(prog_id=progression.id).first()
                if exam:
                    result["details"] = {
                        "exam_name": exam.exam_name,
                        "exam_type": exam.exam_type,
                        "score": exam.score,
                        "status": exam.status,
                        "result": to_url_path(exam.result)
                    }
            elif progression.chosen_path == 'entrepreneurship':
                startup = Startup.query.filter_by(prog_id=progression.id).first()
                if startup:
                    result["details"] = {
                        "startup_name": startup.startup_name,
                        "industry": startup.industry,
                        "website": startup.website,
                        "founding_year": startup.founding_year,
                        "status": startup.status,
                        "description": startup.description,
                        "email": startup.email,
                        "phone": startup.phone,
                        "certificate": to_url_path(startup.certificate)
                    }
            
            results.append(result)
        
        return jsonify({"success": True, "progressions": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ FACULTY VERIFICATION MANAGEMENT -----------
# -------------------------------------------------------------

@app.route('/api/faculty/verifications', methods=['GET'])
def get_faculty_verifications():
    """Faculty API to get progressions and internships for their department"""
    try:
        data = request.args
        department = data.get('department')
        batch_year = data.get('batch_year')
        
        print(f"[DEBUG] Fetching verifications - department: {department}, batch_year: {batch_year}")
        
        results = {}
        
        # Build query for students - show all if no department filter
        student_query = db.session.query(Student)
        
        if department:
            # Use case-insensitive comparison and trim whitespace
            from sqlalchemy import func
            department_lower = department.lower().strip()
            student_query = student_query.filter(func.lower(func.trim(Student.department)) == department_lower)
        if batch_year:
            student_query = student_query.filter(Student.Batch == batch_year)
        
        students = student_query.all()
        
        # If no students found with filter, get all students (show all for verification)
        if len(students) == 0 and department:
            print(f"[DEBUG] No students found for department '{department}', showing all students")
            student_query = db.session.query(Student)
            if batch_year:
                student_query = student_query.filter(Student.Batch == batch_year)
            students = student_query.all()
        
        print(f"[DEBUG] Found {len(students)} students")
        
        total_progressions = 0
        total_internships = 0
        
        for student in students:
            student_key = student.username
            
            # Get progression records
            progressions = Progression.query.filter_by(student_id=student.username).all()
            total_progressions += len(progressions)
            
            # Get internship records
            internships = Internship.query.filter_by(Std_id=student.std_id).all()
            total_internships += len(internships)
            
            # Store records (full logic continues)
            prog_list = []
            for prog in progressions:
                prog_data = {
                    "id": prog.id,
                    "type": "progression",
                    "student_id": student.username,
                    "student_name": f"{student.First_name} {student.Last_name}",
                    "college_id": student.college_id,
                    "department": student.department,
                    "batch": student.Batch,
                    "category": prog.chosen_path,
                    "verification_status": prog.verification_status or 'Pending',
                    "rejection_reason": prog.rejection_reason
                }
                
                # Helper function to convert absolute path to URL path
                def to_url_path(abs_path):
                    if abs_path and uploads_dir:
                        abs_path_normalized = abs_path.lower().replace('\\', '/')
                        uploads_dir_normalized = uploads_dir.lower().replace('\\', '/')
                        if abs_path_normalized.startswith(uploads_dir_normalized):
                            relative_path = abs_path[len(uploads_dir):].replace('\\', '/')
                            return f'/uploads{relative_path}' if relative_path else f'/uploads/{abs_path.split("/")[-1]}'
                    return abs_path
                
                # Get category-specific details
                if prog.chosen_path == 'placement':
                    placement = Placement.query.filter_by(progression_id=prog.id).first()
                    if placement:
                        prog_data["details"] = {
                            "company_name": placement.company_name,
                            "designation": placement.designation,
                            "package": str(placement.package),
                            "location": placement.location,
                            "joining_date": str(placement.joining_date) if placement.joining_date else None,
                            "status": placement.status,
                            "offer_letter": to_url_path(placement.offer_letter)
                        }
                elif prog.chosen_path == 'higher_studies':
                    study = Study.query.filter_by(prog_id=prog.id).first()
                    if study:
                        prog_data["details"] = {
                            "university_name": study.university_name,
                            "program_name": study.program_name,
                            "program_type": study.program_type,
                            "field": study.field,
                            "admission_status": study.admission_status,
                            "admission_date": str(study.admission_date) if study.admission_date else None,
                            "joining_date": str(study.joining_date) if study.joining_date else None,
                            "admission_letter": to_url_path(study.admission_letter)
                        }
                elif prog.chosen_path == 'competitive_exam':
                    exam = Exam.query.filter_by(prog_id=prog.id).first()
                    if exam:
                        prog_data["details"] = {
                            "exam_name": exam.exam_name,
                            "exam_type": exam.exam_type,
                            "score": exam.score,
                            "status": exam.status,
                            "result": to_url_path(exam.result)
                        }
                elif prog.chosen_path == 'entrepreneurship':
                    startup = Startup.query.filter_by(prog_id=prog.id).first()
                    if startup:
                        prog_data["details"] = {
                            "startup_name": startup.startup_name,
                            "industry": startup.industry,
                            "website": startup.website,
                            "founding_year": startup.founding_year,
                            "status": startup.status,
                            "description": startup.description,
                            "email": startup.email,
                            "phone": startup.phone,
                            "certificate": to_url_path(startup.certificate)
                        }
                
                prog_list.append(prog_data)
            
            # Get internship records
            internships = Internship.query.filter_by(Std_id=student.std_id).all()
            intern_list = []
            for intern in internships:
                def to_url_path_intern(abs_path):
                    if abs_path and uploads_dir:
                        abs_path_normalized = abs_path.lower().replace('\\', '/')
                        uploads_dir_normalized = uploads_dir.lower().replace('\\', '/')
                        if abs_path_normalized.startswith(uploads_dir_normalized):
                            relative_path = abs_path[len(uploads_dir):].replace('\\', '/')
                            return f'/uploads{relative_path}' if relative_path else f'/uploads/{abs_path.split("/")[-1]}'
                    return abs_path
                
                intern_data = {
                    "id": intern.Internship_id,
                    "type": "internship",
                    "student_id": student.username,
                    "student_name": f"{student.First_name} {student.Last_name}",
                    "college_id": student.college_id,
                    "department": student.department,
                    "batch": student.Batch,
                    "category": "internship",
                    "company_name": intern.Company_name,
                    "role": intern.Role,
                    "duration": intern.Duration,
                    "stipend": intern.Stipend,
                    "start_date": str(intern.Start_date) if intern.Start_date else None,
                    "certificate": to_url_path_intern(intern.Certificate),
                    "verification_status": intern.verification_status or 'Pending',
                    "rejection_reason": intern.rejection_reason,
                    "details": {
                        "company_name": intern.Company_name,
                        "role": intern.Role,
                        "duration": intern.Duration,
                        "stipend": intern.Stipend,
                        "start_date": str(intern.Start_date) if intern.Start_date else None,
                        "certificate": to_url_path_intern(intern.Certificate)
                    }
                }
                intern_list.append(intern_data)
            
            results[student_key] = {
                "student": {
                    "id": student.std_id,
                    "username": student.username,
                    "name": f"{student.First_name} {student.Last_name}",
                    "college_id": student.college_id,
                    "department": student.department,
                    "batch": student.Batch
                },
                "progressions": prog_list,
                "internships": intern_list
            }
        
        # Flatten to list for easier frontend consumption
        all_records = []
        for student_key, data in results.items():
            for prog in data["progressions"]:
                all_records.append(prog)
            for intern in data["internships"]:
                all_records.append(intern)
        
        print(f"[DEBUG] Total records to return: {len(all_records)}")
        
        return jsonify({"success": True, "records": all_records, "by_student": results}), 200
    except Exception as e:
        print(f"[DEBUG] Error: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/faculty/verification/update', methods=['POST'])
def update_verification():
    """Faculty API to update verification status for progression or internship"""
    try:
        data = request.json
        record_id = data.get('id')
        record_type = data.get('type')  # 'progression' or 'internship'
        new_status = data.get('status')
        custom_reason = data.get('rejection_reason', '').strip() or None

        allowed_statuses = {'Verified', 'Not Verified', 'Pending'}
        if new_status not in allowed_statuses:
            return jsonify({"success": False, "error": "Invalid status. Allowed: Verified, Not Verified, Pending"}), 400
        
        if new_status in ('Rejected', 'Not Verified') and not custom_reason:
            return jsonify({"success": False, "error": "Reason is required for rejected/resubmit status"}), 400

        # Rejection reason
        rejection_msg = None
        if new_status == 'Not Verified':
            rejection_msg = custom_reason
        
        verified_by = data.get('verified_by')  # faculty_id or user id from frontend

        student_username = None
        record_label = None

        if record_type == 'progression':
            progression = Progression.query.get(record_id)
            if not progression:
                return jsonify({"success": False, "error": "Progression not found"}), 404

            current_status = progression.verification_status or 'Pending'
            if current_status == 'Verified' and new_status != 'Verified':
                return jsonify({"success": False, "error": "Status is locked after verification and cannot be changed"}), 400
            if current_status == new_status:
                return jsonify({"success": True, "message": f"Verification status is already {new_status}"}), 200

            progression.verification_status = new_status
            progression.rejection_reason = rejection_msg
            student_username = progression.student_id
            record_label = 'Progression'

            verification_row = Verification(
                record_type='progression',
                record_id=record_id,
                verification_status=new_status,
                rejection_reason=rejection_msg,
                verified_by=verified_by
            )
            db.session.add(verification_row)

        elif record_type == 'internship':
            internship = Internship.query.get(record_id)
            if not internship:
                return jsonify({"success": False, "error": "Internship not found"}), 404

            current_status = internship.verification_status or 'Pending'
            if current_status == 'Verified' and new_status != 'Verified':
                return jsonify({"success": False, "error": "Status is locked after verification and cannot be changed"}), 400
            if current_status == new_status:
                return jsonify({"success": True, "message": f"Verification status is already {new_status}"}), 200

            internship.verification_status = new_status
            internship.rejection_reason = rejection_msg
            student = Student.query.filter_by(std_id=internship.Std_id).first()
            student_username = student.username if student else None
            record_label = 'Internship'

            verification_row = Verification(
                record_type='internship',
                record_id=record_id,
                verification_status=new_status,
                rejection_reason=rejection_msg,
                verified_by=verified_by
            )
            db.session.add(verification_row)

        else:
            return jsonify({"success": False, "error": "Invalid record type"}), 400

        if new_status == 'Not Verified' and student_username:
            resubmit_notification = Notification(
                title=f"{record_label} marked for resubmission",
                message_body=f"Your {record_label.lower()} was marked as Resubmit by faculty. Reason: {rejection_msg}",
                target_audience='students',
                delivery_method='in_app',
                target_student_username=student_username
            )
            db.session.add(resubmit_notification)

        db.session.commit()

        return jsonify({"success": True, "message": f"Verification status updated to {new_status}"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 5. CAMPUS DRIVE MANAGEMENT ----------------
# -------------------------------------------------------------

@app.route('/api/student/drives/all', methods=['GET'])
def get_all_drives():
    """Get all campus drives"""
    try:
        user_id = request.args.get('user_id')
        drives = CampusDrive.query.order_by(CampusDrive.posted_on.desc()).all()
        results = []
        for drive in drives:
            # Check if student has already applied
            has_applied = False
            if user_id:
                # Try to find student by college_id (user_id from localStorage is the college_id)
                student = Student.query.filter_by(college_id=user_id).first()
                if not student:
                    # Try by username
                    student = Student.query.filter_by(username=user_id).first()
                if student:
                    application = DriveApplication.query.filter_by(drive_id=drive.drive_id, std_id=student.std_id).first()
                    has_applied = application is not None
            
            results.append({
                "drive_id": drive.drive_id,
                "company_name": drive.company_name,
                "role": drive.role,
                "eligibility": drive.eligibility,
                "apply_link": drive.apply_link,
                "last_date": str(drive.last_date) if drive.last_date else None,
                "drive_date": str(drive.drive_date) if drive.drive_date else None,
                "posted_on": str(drive.posted_on) if drive.posted_on else None,
                "has_applied": has_applied
            })
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": "Failed to fetch drives: " + str(e)}), 500


@app.route('/api/student/applications/<int:std_id>', methods=['GET'])
def get_student_applications(std_id):
    """Get student's drive applications"""
    try:
        applications = DriveApplication.query.filter_by(std_id=std_id).all()
        results = []
        for app in applications:
            drive = CampusDrive.query.get(app.drive_id)
            results.append({
                "app_id": app.app_id,
                "drive_id": app.drive_id,
                "std_id": app.std_id,
                "company_name": drive.company_name if drive else "Unknown",
                "role": drive.role if drive else "Unknown",
                "applied_on": str(app.applied_on),
                "status": app.status,
                "rejection_reason": app.rejection_reason
            })
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": "Failed to fetch applications: " + str(e)}), 500


@app.route('/api/student/drives/apply', methods=['POST'])
def apply_for_drive():
    """Apply for a campus drive with form data and optional resume upload"""
    try:
        # Support both JSON (legacy) and multipart form data
        if request.is_json:
            data = request.json or {}
            drive_id = data.get('drive_id')
            std_id = data.get('std_id')
            applicant_name = data.get('applicant_name')
            phone = data.get('phone')
            email = data.get('email')
            grade_10 = data.get('grade_10')
            grade_12 = data.get('grade_12')
            cgpa = data.get('cgpa')
            resume_path = None
        else:
            data = request.form
            raw_drive = data.get('drive_id')
            raw_std = data.get('std_id')
            drive_id = int(raw_drive) if raw_drive not in (None, '') else None
            std_id = int(raw_std) if raw_std not in (None, '') else None
            user_id = data.get('user_id')
            applicant_name = data.get('applicant_name')
            phone = data.get('phone')
            email = data.get('email')
            grade_10 = data.get('grade_10', type=float) if data.get('grade_10') else None
            grade_12 = data.get('grade_12', type=float) if data.get('grade_12') else None
            cgpa = data.get('cgpa', type=float) if data.get('cgpa') else None
            resume_path = None
            resume_file = request.files.get('resume')
            if resume_file and resume_file.filename:
                upload_folder = os.path.join(os.path.dirname(__file__), 'uploads', 'drive_resumes')
                os.makedirs(upload_folder, exist_ok=True)
                safe_name = f"{std_id or user_id or 'user'}_{drive_id}_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{resume_file.filename}"
                file_path = os.path.join(upload_folder, safe_name)
                resume_file.save(file_path)
                resume_path = os.path.join('drive_resumes', safe_name).replace('\\', '/')

        if not drive_id:
            return jsonify({"error": "drive_id is required"}), 400

        # Resolve std_id from user_id (college_id/username) if needed
        if not std_id and request.is_json:
            user_id = data.get('user_id')
            if user_id:
                student = Student.query.filter_by(college_id=user_id).first() or Student.query.filter_by(username=user_id).first()
                if student:
                    std_id = student.std_id
        if not std_id and not request.is_json:
            user_id = data.get('user_id')
            if user_id:
                student = Student.query.filter_by(college_id=str(user_id)).first() or Student.query.filter_by(username=user_id).first()
                if student:
                    std_id = student.std_id

        if not std_id:
            return jsonify({"error": "Student identity (std_id or user_id) is required"}), 400

        # Check if already applied
        existing = DriveApplication.query.filter_by(drive_id=drive_id, std_id=std_id).first()
        if existing:
            return jsonify({"error": "You have already applied for this drive"}), 400

        new_application = DriveApplication(
            drive_id=drive_id,
            std_id=std_id,
            status='Pending',
            applicant_name=applicant_name or None,
            phone=phone or None,
            email=email or None,
            grade_10=grade_10,
            grade_12=grade_12,
            cgpa=cgpa,
            resume_path=resume_path
        )
        db.session.add(new_application)
        db.session.commit()

        return jsonify({"success": True, "message": "Application submitted successfully"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to apply: " + str(e)}), 500


# -------------------------------------------------------------
# ------------------ 6. FACULTY CAMPUS DRIVE MANAGEMENT ----------
# -------------------------------------------------------------

@app.route('/api/faculty/drives', methods=['GET', 'POST'])
def manage_faculty_drives():
    """Faculty API to get all drives or create new drive"""
    if request.method == 'GET':
        try:
            drives = CampusDrive.query.order_by(CampusDrive.posted_on.desc()).all()
            results = []
            for drive in drives:
                # Count applications for each drive
                application_count = DriveApplication.query.filter_by(drive_id=drive.drive_id).count()
                results.append({
                    "drive_id": drive.drive_id,
                    "company_name": drive.company_name,
                    "role": drive.role,
                    "eligibility": drive.eligibility,
                    "apply_link": drive.apply_link,
                    "last_date": str(drive.last_date) if drive.last_date else None,
                    "drive_date": str(drive.drive_date) if drive.drive_date else None,
                    "posted_on": str(drive.posted_on) if drive.posted_on else None,
                    "application_count": application_count
                })
            return jsonify({"success": True, "drives": results}), 200
        except Exception as e:
            return jsonify({"success": False, "error": str(e)}), 500
    
    if request.method == 'POST':
        try:
            data = request.json
            new_drive = CampusDrive(
                company_name=data.get('company_name'),
                role=data.get('role'),
                eligibility=data.get('eligibility'),
                apply_link=data.get('apply_link'),
                last_date=datetime.strptime(data.get('last_date'), '%Y-%m-%d').date() if data.get('last_date') else None,
                drive_date=datetime.strptime(data.get('drive_date'), '%Y-%m-%d').date() if data.get('drive_date') else None
            )
            db.session.add(new_drive)
            db.session.commit()
            return jsonify({"success": True, "message": "Campus drive added successfully"}), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/faculty/drives/<int:drive_id>', methods=['DELETE'])
def delete_drive(drive_id):
    """Faculty API to delete a campus drive"""
    try:
        drive = CampusDrive.query.get(drive_id)
        if not drive:
            return jsonify({"success": False, "error": "Drive not found"}), 404
        
        # Delete associated applications first
        DriveApplication.query.filter_by(drive_id=drive_id).delete()
        db.session.delete(drive)
        db.session.commit()
        
        return jsonify({"success": True, "message": "Drive deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/faculty/drives/<int:drive_id>/applications', methods=['GET'])
def get_drive_applications(drive_id):
    """Faculty API to get applications for a specific drive"""
    try:
        applications = DriveApplication.query.filter_by(drive_id=drive_id).all()
        results = []
        for app in applications:
            student = Student.query.get(app.std_id)
            resume_url = None
            if app.resume_path:
                resume_url = app.resume_path if str(app.resume_path).startswith('/uploads/') else f"/uploads/{app.resume_path}"
            results.append({
                "app_id": app.app_id,
                "std_id": app.std_id,
                "student_name": f"{student.First_name} {student.Last_name}" if student else "Unknown",
                "college_id": student.college_id if student else "N/A",
                "department": student.department if student else "N/A",
                "applied_on": str(app.applied_on),
                "status": app.status,
                "applicant_name": app.applicant_name,
                "phone": app.phone,
                "email": app.email,
                "grade_10": float(app.grade_10) if app.grade_10 is not None else None,
                "grade_12": float(app.grade_12) if app.grade_12 is not None else None,
                "cgpa": float(app.cgpa) if app.cgpa is not None else None,
                "resume_url": resume_url,
                "rejection_reason": app.rejection_reason
            })
        return jsonify({"success": True, "applications": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/faculty/drives/applications/<int:app_id>/status', methods=['POST'])
def update_drive_application_status(app_id):
    """Faculty API to update a campus drive application status with optional reason."""
    try:
        data = request.json or {}
        status = (data.get('status') or '').strip()
        rejection_reason = (data.get('rejection_reason') or '').strip()

        if status not in ('Pending', 'Approved', 'Rejected'):
            return jsonify({"success": False, "error": "Invalid status"}), 400

        if status == 'Rejected' and not rejection_reason:
            return jsonify({"success": False, "error": "Reason is required when rejecting an application"}), 400

        application = DriveApplication.query.get(app_id)
        if not application:
            return jsonify({"success": False, "error": "Application not found"}), 404

        application.status = status
        application.rejection_reason = rejection_reason if status == 'Rejected' else None
        db.session.commit()

        return jsonify({"success": True, "message": "Application status updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 7. ADMIN CAMPUS DRIVE MANAGEMENT -----------
# -------------------------------------------------------------

@app.route('/api/admin/drives', methods=['GET', 'POST'])
def manage_drives():
    """Admin API to get all drives or create new drive"""
    if request.method == 'GET':
        try:
            drives = CampusDrive.query.order_by(CampusDrive.posted_on.desc()).all()
            results = []
            for drive in drives:
                application_count = DriveApplication.query.filter_by(drive_id=drive.drive_id).count()
                results.append({
                    "drive_id": drive.drive_id,
                    "company_name": drive.company_name,
                    "role": drive.role,
                    "eligibility": drive.eligibility,
                    "apply_link": drive.apply_link,
                    "last_date": str(drive.last_date) if drive.last_date else None,
                    "drive_date": str(drive.drive_date) if drive.drive_date else None,
                    "posted_on": str(drive.posted_on) if drive.posted_on else None,
                    "application_count": application_count
                })
            return jsonify({"success": True, "drives": results}), 200
        except Exception as e:
            return jsonify({"success": False, "error": str(e)}), 500
    
    if request.method == 'POST':
        try:
            data = request.json
            new_drive = CampusDrive(
                company_name=data.get('company_name'),
                role=data.get('role'),
                eligibility=data.get('eligibility'),
                apply_link=data.get('apply_link'),
                last_date=datetime.strptime(data.get('last_date'), '%Y-%m-%d').date() if data.get('last_date') else None,
                drive_date=datetime.strptime(data.get('drive_date'), '%Y-%m-%d').date() if data.get('drive_date') else None
            )
            db.session.add(new_drive)
            db.session.commit()
            return jsonify({"success": True, "message": "Drive created successfully"}), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/admin/drives/<int:drive_id>/applications', methods=['GET'])
def get_admin_drive_applications(drive_id):
    """Admin API to get all applications for a specific campus drive."""
    try:
        applications = DriveApplication.query.filter_by(drive_id=drive_id).order_by(DriveApplication.applied_on.desc()).all()
        results = []
        for app_row in applications:
            student = Student.query.get(app_row.std_id)
            resume_url = None
            if app_row.resume_path:
                resume_url = app_row.resume_path if str(app_row.resume_path).startswith('/uploads/') else f"/uploads/{app_row.resume_path}"

            results.append({
                "app_id": app_row.app_id,
                "std_id": app_row.std_id,
                "student_name": f"{student.First_name} {student.Last_name}" if student else "Unknown",
                "college_id": student.college_id if student else "N/A",
                "department": student.department if student else "N/A",
                "programme": student.programme if student else "N/A",
                "batch": student.Batch if student else "N/A",
                "student_email": student.email if student else None,
                "student_phone": student.Phno if student else None,
                "applied_on": str(app_row.applied_on),
                "status": app_row.status,
                "applicant_name": app_row.applicant_name,
                "phone": app_row.phone,
                "email": app_row.email,
                "grade_10": float(app_row.grade_10) if app_row.grade_10 is not None else None,
                "grade_12": float(app_row.grade_12) if app_row.grade_12 is not None else None,
                "cgpa": float(app_row.cgpa) if app_row.cgpa is not None else None,
                "resume_url": resume_url,
                "rejection_reason": app_row.rejection_reason
            })

        return jsonify({"success": True, "applications": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ STUDENT INTERNSHIP MANAGEMENT --------------
# -------------------------------------------------------------

@app.route('/api/student/internships/<path:student_id>', methods=['GET'])
def get_student_internships(student_id):
    """Student API to get all internships for a single student."""
    try:
        # Support both username and login id from frontend localStorage.
        student = Student.query.filter_by(username=student_id).first()
        if not student:
            user = User.query.get(student_id)
            if user:
                student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"success": False, "error": "Student not found"}), 404

        internships = Internship.query.filter_by(Std_id=student.std_id).order_by(Internship.Internship_id.desc()).all()

        def to_url_path(abs_path):
            if abs_path and abs_path.startswith(uploads_dir):
                rel = abs_path[len(uploads_dir):].replace('\\', '/')
                return f"/uploads{rel}" if rel else "/uploads"
            return abs_path

        results = []
        for internship in internships:
            results.append({
                "id": internship.Internship_id,
                "company_name": internship.Company_name,
                "role": internship.Role,
                "duration": internship.Duration,
                "stipend": internship.Stipend,
                "start_date": str(internship.Start_date) if internship.Start_date else None,
                "certificate": to_url_path(internship.Certificate),
                "verification_status": internship.verification_status or "Pending",
                "rejection_reason": internship.rejection_reason
            })

        return jsonify(results), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/internship/add', methods=['POST'])
def add_internship():
    """Student API to add internship"""
    try:
        student_id = request.form.get('student_id')
        company_name = request.form.get('company_name')
        role = request.form.get('role')
        start_date = request.form.get('start_date')
        end_date = request.form.get('end_date')
        stipend = request.form.get('stipend')
        description = request.form.get('description')
        certificate = request.files.get('certificate')
        
        # Get student to find std_id
        user = User.query.get(student_id)
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"error": "Student profile not found"}), 404
        
        # Calculate duration
        start = datetime.strptime(start_date, '%Y-%m-%d').date()
        end = datetime.strptime(end_date, '%Y-%m-%d').date()
        duration_months = (end.year - start.year) * 12 + end.month - start.month
        duration = f"{duration_months} months" if duration_months > 0 else "1 month"
        
        # Handle certificate upload
        certificate_path = None
        if certificate:
            upload_folder = os.path.join(os.path.dirname(__file__), 'uploads', 'internship_certificates')
            os.makedirs(upload_folder, exist_ok=True)
            certificate_path = os.path.join(upload_folder, certificate.filename)
            certificate.save(certificate_path)
        
        new_internship = Internship(
            Std_id=student.std_id,
            Company_name=company_name,
            Role=role,
            Duration=duration,
            Stipend=int(stipend) if stipend else 0,
            Start_date=start,
            Certificate=certificate_path
        )
        db.session.add(new_internship)
        db.session.commit()
        
        return jsonify({"success": True, "message": "Internship added successfully"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@app.route('/api/student/internship/<int:internship_id>', methods=['GET'])
def get_internship_by_id(internship_id):
    """Student API to fetch one internship record by id."""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id is required"}), 400

        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404

        student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"error": "Student not found"}), 404

        internship = Internship.query.get(internship_id)
        if not internship or internship.Std_id != student.std_id:
            return jsonify({"error": "Internship not found"}), 404

        def to_url_path(abs_path):
            if abs_path and abs_path.startswith(uploads_dir):
                rel = abs_path[len(uploads_dir):].replace('\\', '/')
                return f"/uploads{rel}" if rel else "/uploads"
            return abs_path

        return jsonify({
            "id": internship.Internship_id,
            "company_name": internship.Company_name,
            "role": internship.Role,
            "duration": internship.Duration,
            "stipend": internship.Stipend,
            "start_date": str(internship.Start_date) if internship.Start_date else None,
            "certificate": to_url_path(internship.Certificate)
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/internship/<int:internship_id>', methods=['PUT'])
def update_internship(internship_id):
    """Student API to edit internship."""
    try:
        user_id = request.form.get('student_id')
        if not user_id:
            return jsonify({"error": "student_id is required"}), 400

        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404

        student = Student.query.filter_by(username=user.username).first()
        if not student:
            return jsonify({"error": "Student profile not found"}), 404

        internship = Internship.query.get(internship_id)
        if not internship or internship.Std_id != student.std_id:
            return jsonify({"error": "Internship not found"}), 404

        company_name = request.form.get('company_name')
        role = request.form.get('role')
        start_date = request.form.get('start_date')
        end_date = request.form.get('end_date')
        stipend = request.form.get('stipend')
        certificate = request.files.get('certificate')

        start = datetime.strptime(start_date, '%Y-%m-%d').date()
        end = datetime.strptime(end_date, '%Y-%m-%d').date()
        duration_months = (end.year - start.year) * 12 + end.month - start.month
        duration = f"{duration_months} months" if duration_months > 0 else "1 month"

        if certificate:
            upload_folder = os.path.join(os.path.dirname(__file__), 'uploads', 'internship_certificates')
            os.makedirs(upload_folder, exist_ok=True)
            certificate_path = os.path.join(upload_folder, certificate.filename)
            certificate.save(certificate_path)
            internship.Certificate = certificate_path

        internship.Company_name = company_name
        internship.Role = role
        internship.Start_date = start
        internship.Duration = duration
        internship.Stipend = int(stipend) if stipend else 0
        internship.verification_status = 'Pending'
        internship.rejection_reason = None

        db.session.commit()
        return jsonify({"success": True, "message": "Internship updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 7b. FACULTY STUDENT MANAGEMENT -------------
# -------------------------------------------------------------

@app.route('/api/faculty/students', methods=['GET'])
def get_faculty_students():
    """Faculty API to get all students from tbl_student (raw SQL so works with dept or department column)"""
    try:
        result = db.session.execute(text("SELECT * FROM tbl_student ORDER BY Batch, college_id"))
        keys = result.keys()
        rows = [dict(zip(keys, r)) for r in result.fetchall()]
        results = []
        for row in rows:
            r = dict(row)
            batch_val = r.get('Batch')
            if batch_val is not None and not isinstance(batch_val, str):
                batch_val = str(batch_val)
            dept = (r.get('dept') or r.get('department') or '').strip() if (r.get('dept') or r.get('department')) else ''
            cgpa_val = r.get('cgpa')
            if cgpa_val is not None and hasattr(cgpa_val, '__float__'):
                try:
                    cgpa_val = float(cgpa_val)
                except (TypeError, ValueError):
                    cgpa_val = None
            results.append({
                "std_id": r.get('std_id'),
                "college_id": r.get('college_id') or "",
                "username": r.get('username') or "",
                "First_name": r.get('First_name') or "",
                "Last_name": r.get('Last_name') or "",
                "email": r.get('email') or "",
                "Phno": r.get('Phno') or "",
                "programme": r.get('programme') or "",
                "department": dept,
                "Batch": batch_val or "",
                "Graduation_year": r.get('Graduation_year'),
                "cgpa": cgpa_val,
            })
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": "Failed to retrieve students: " + str(e)}), 500


# -------------------------------------------------------------
# ------------------ 8. FACULTY INTERNSHIP MANAGEMENT ----------
# -------------------------------------------------------------

@app.route('/api/faculty/internships', methods=['GET'])
def get_all_internships():
    """Faculty API to get all student internships"""
    try:
        internships = Internship.query.order_by(Internship.Internship_id.desc()).all()
        results = []
        for internship in internships:
            student = Student.query.get(internship.Std_id)
            results.append({
                "internship_id": internship.Internship_id,
                "std_id": internship.Std_id,
                "student_name": f"{student.First_name} {student.Last_name}" if student else "Unknown",
                "college_id": student.college_id if student else "N/A",
                "department": student.department if student else "N/A",
                "company_name": internship.Company_name,
                "role": internship.Role,
                "duration": internship.Duration,
                "stipend": internship.Stipend,
                "start_date": str(internship.Start_date) if internship.Start_date else None,
                "certificate": internship.Certificate
            })
        return jsonify({"success": True, "internships": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 9. NOTIFICATION MANAGEMENT --------------
# -------------------------------------------------------------

@app.route('/api/faculty/notifications/create', methods=['POST'])
def faculty_create_notification():
    """Faculty API to send notification to students"""
    try:
        data = request.json
        title = data.get('title')
        message_body = data.get('message_body')
        target_audience = data.get('target_audience', 'students')  # Default to students
        target_student_username = (data.get('target_student_username') or '').strip() or None
        
        # Validate inputs
        if not title or not message_body:
            return jsonify({"success": False, "error": "Title and message are required"}), 400
        
        if target_audience not in ['students', 'faculty', 'all']:
            return jsonify({"success": False, "error": "Invalid target audience"}), 400
        
        new_notification = Notification(
            title=title,
            message_body=message_body,
            target_audience=target_audience,
            delivery_method='in_app',
            target_student_username=target_student_username
        )
        db.session.add(new_notification)
        db.session.commit()
        
        return jsonify({
            "success": True,
            "message": "Notification sent successfully"
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/admin/notifications/create', methods=['POST'])
def create_notification():
    """Admin API to broadcast notification to students and/or faculty"""
    try:
        data = request.json
        title = data.get('title')
        message_body = data.get('message_body')
        target_audience = data.get('target_audience')  # 'students', 'faculty', or 'all'
        target_student_username = (data.get('target_student_username') or '').strip() or None
        
        new_notification = Notification(
            title=title,
            message_body=message_body,
            target_audience=target_audience,
            delivery_method='in_app',
            target_student_username=target_student_username
        )
        db.session.add(new_notification)
        db.session.commit()
        
        return jsonify({
            "success": True,
            "message": "Notification broadcasted successfully"
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/admin/notifications', methods=['GET'])
def get_all_notifications():
    """Admin API to get all notifications"""
    try:
        notifications = Notification.query.order_by(Notification.created_at.desc()).all()
        results = []
        for notif in notifications:
            results.append({
                "notification_id": notif.notification_id,
                "title": notif.title,
                "message_body": notif.message_body,
                "target_audience": notif.target_audience,
                "created_at": str(notif.created_at),
                "delivery_method": notif.delivery_method,
                "target_student_username": notif.target_student_username
            })
        return jsonify({"success": True, "notifications": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/notifications/<string:audience>', methods=['GET'])
def get_notifications(audience):
    """API to get notifications for specific audience (students or faculty)"""
    try:
        requested_username = (request.args.get('username') or '').strip()
        if audience == 'students':
            base_filter = db.or_(
                Notification.target_audience == 'students',
                Notification.target_audience == 'all'
            )
            if requested_username:
                notifications = Notification.query.filter(
                    base_filter,
                    db.or_(
                        Notification.target_student_username.is_(None),
                        Notification.target_student_username == requested_username
                    )
                ).order_by(Notification.created_at.desc()).all()
            else:
                notifications = Notification.query.filter(base_filter).order_by(Notification.created_at.desc()).all()
        elif audience == 'faculty':
            notifications = Notification.query.filter(
                db.or_(
                    Notification.target_audience == 'faculty',
                    Notification.target_audience == 'all'
                )
            ).order_by(Notification.created_at.desc()).all()
        else:
            return jsonify({"success": False, "error": "Invalid audience"}), 400
        
        results = []
        for notif in notifications:
            results.append({
                "notification_id": notif.notification_id,
                "title": notif.title,
                "message_body": notif.message_body,
                "target_audience": notif.target_audience,
                "created_at": str(notif.created_at),
                "target_student_username": notif.target_student_username
            })
        return jsonify({"success": True, "notifications": results}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 11. EXPORT REPORTS ---------------------------
# -------------------------------------------------------------

def build_timestamp_slug(dt_obj=None):
    dt = dt_obj or datetime.now()
    return dt.strftime('%Y%m%d_%H%M%S')


def make_excel_report_response(data_rows, sheet_name, report_prefix):
    output = io.BytesIO()
    workbook = xlsxwriter.Workbook(output, {'in_memory': True})
    worksheet = workbook.add_worksheet(sheet_name)

    headers = list(data_rows[0].keys()) if data_rows else []
    for col, header in enumerate(headers):
        worksheet.write(0, col, header)

    for row, data in enumerate(data_rows, 1):
        for col, (_, value) in enumerate(data.items()):
            worksheet.write(row, col, value)

    workbook.close()
    output.seek(0)

    timestamp = build_timestamp_slug()
    return make_response(output.getvalue(), {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': f'attachment; filename={report_prefix}_{timestamp}.xlsx'
    })


@app.route('/api/export/students/<format_type>', methods=['GET'])
def export_students(format_type):
    """Export all students to Excel or PDF"""
    try:
        students = Student.query.all()
        student_data = []
        
        for student in students:
            student_data.append({
                'College ID': student.college_id or '',
                'Name': f"{student.First_name or ''} {student.Last_name or ''}",
                'Email': student.email or '',
                'Department': student.department or '',
                'Batch': student.Batch or '',
                'Programme': student.programme or '',
                'CGPA': student.cgpa or '',
                'Graduation Year': student.Graduation_year or ''
            })
        
        if format_type == 'excel':
            return make_excel_report_response(student_data, 'Students', 'students_report')
        
        elif format_type == 'pdf':
            # Return JSON data for frontend PDF generation
            return jsonify({
                "success": True,
                "data": student_data,
                "title": "Students Report",
                "generated_at": str(datetime.now())
            })
        
        return jsonify({"error": "Invalid format"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/export/progressions/<format_type>', methods=['GET'])
def export_progressions(format_type):
    """Export all student progressions to Excel or PDF"""
    try:
        progressions = Progression.query.all()
        progression_data = []
        
        for prog in progressions:
            student = Student.query.filter_by(username=prog.student_id).first()
            
            # Get category-specific details
            details = {}
            if prog.chosen_path == 'placement':
                placement = Placement.query.filter_by(progression_id=prog.id).first()
                if placement:
                    details = {
                        'Company': placement.company_name or '',
                        'Designation': placement.designation or '',
                        'Package': placement.package or '',
                        'Location': placement.location or '',
                        'Joining Date': str(placement.joining_date) if placement.joining_date else ''
                    }
            elif prog.chosen_path == 'higher_studies':
                study = Study.query.filter_by(prog_id=prog.id).first()
                if study:
                    details = {
                        'University': study.university_name or '',
                        'Program': study.program_name or '',
                        'Type': study.program_type or '',
                        'Field': study.field or '',
                        'Admission Status': study.admission_status or ''
                    }
            elif prog.chosen_path == 'competitive_exam':
                exam = Exam.query.filter_by(prog_id=prog.id).first()
                if exam:
                    details = {
                        'Exam Name': exam.exam_name or '',
                        'Type': exam.exam_type or '',
                        'Score': exam.score or '',
                        'Status': exam.status or ''
                    }
            elif prog.chosen_path == 'entrepreneurship':
                startup = Startup.query.filter_by(prog_id=prog.id).first()
                if startup:
                    details = {
                        'Startup Name': startup.startup_name or '',
                        'Industry': startup.industry or '',
                        'Status': startup.status or ''
                    }
            
            row_data = {
                'Student Name': f"{student.First_name or ''} {student.Last_name or ''}" if student else 'Unknown',
                'College ID': student.college_id if student else 'N/A',
                'Department': student.department if student else 'N/A',
                'Category': prog.chosen_path or '',
                'Status': prog.verification_status or 'Pending'
            }
            row_data.update(details)
            progression_data.append(row_data)
        
        if format_type == 'excel':
            return make_excel_report_response(progression_data, 'Progressions', 'progressions_report')
        
        elif format_type == 'pdf':
            return jsonify({
                "success": True,
                "data": progression_data,
                "title": "Student Progressions Report",
                "generated_at": str(datetime.now())
            })
        
        return jsonify({"error": "Invalid format"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/export/internships/<format_type>', methods=['GET'])
def export_internships(format_type):
    """Export all student internships to Excel or PDF"""
    try:
        internships = Internship.query.all()
        internship_data = []
        
        for intern in internships:
            student = Student.query.get(intern.Std_id)
            end_date = getattr(intern, 'End_date', None)
            internship_data.append({
                'Student Name': f"{student.First_name or ''} {student.Last_name or ''}" if student else 'Unknown',
                'College ID': student.college_id if student else 'N/A',
                'Department': student.department if student else 'N/A',
                'Company': intern.Company_name or '',
                'Role': intern.Role or '',
                'Duration': intern.Duration or '',
                'Stipend': intern.Stipend or 0,
                'Start Date': str(intern.Start_date) if intern.Start_date else '',
                'End Date': str(end_date) if end_date else ''
            })
        
        if format_type == 'excel':
            return make_excel_report_response(internship_data, 'Internships', 'internships_report')
        
        elif format_type == 'pdf':
            return jsonify({
                "success": True,
                "data": internship_data,
                "title": "Student Internships Report",
                "generated_at": str(datetime.now())
            })
        
        return jsonify({"error": "Invalid format"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/export/campus-drive-applications/<format_type>', methods=['GET'])
def export_campus_drive_applications(format_type):
    """Export all campus drive applications to Excel or PDF"""
    try:
        applications = DriveApplication.query.order_by(DriveApplication.applied_on.desc()).all()
        applications_data = []

        for app_row in applications:
            student = Student.query.get(app_row.std_id)
            drive = CampusDrive.query.get(app_row.drive_id)
            applications_data.append({
                'Application ID': app_row.app_id,
                'Applied On': str(app_row.applied_on) if app_row.applied_on else '',
                'Status': app_row.status or '',
                'Student Name': app_row.applicant_name or (f"{student.First_name or ''} {student.Last_name or ''}" if student else 'Unknown'),
                'Student College ID': student.college_id if student else 'N/A',
                'Student Email': app_row.email or (student.email if student else ''),
                'Student Phone': app_row.phone or '',
                'Department': student.department if student else '',
                'CGPA': app_row.cgpa or '',
                'Company': drive.company_name if drive else '',
                'Role': drive.role if drive else '',
                'Drive Date': str(drive.drive_date) if drive and drive.drive_date else '',
                'Last Date': str(drive.last_date) if drive and drive.last_date else ''
            })

        if format_type == 'excel':
            return make_excel_report_response(applications_data, 'Drive Applications', 'campus_drive_applications_report')

        if format_type == 'pdf':
            return jsonify({
                "success": True,
                "data": applications_data,
                "title": "Campus Drive Applications Report",
                "generated_at": str(datetime.now())
            })

        return jsonify({"error": "Invalid format"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/export/staff/<format_type>', methods=['GET'])
def export_staff(format_type):
    """Export all staff/faculty to Excel or PDF"""
    try:
        faculty_members = Faculty.query.all()
        staff_data = []

        for faculty in faculty_members:
            staff_data.append({
                'Faculty ID': faculty.faculty_id or '',
                'Name': f"{faculty.First_name or ''} {faculty.Last_name or ''}",
                'Email': faculty.email or '',
                'Department': faculty.department or '',
                'Designation': faculty.designation or ''
            })

        if format_type == 'excel':
            return make_excel_report_response(staff_data, 'Staff', 'staff_report')

        if format_type == 'pdf':
            return jsonify({
                "success": True,
                "data": staff_data,
                "title": "Staff Report",
                "generated_at": str(datetime.now())
            })

        return jsonify({"error": "Invalid format"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -------------------------------------------------------------
# ------------------ 12. DATABASE INITIALIZATION ---------------
# -------------------------------------------------------------

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        ensure_student_type_column()
        ensure_student_status_column()
        ensure_drive_application_rejection_reason_column()
        ensure_notification_target_student_username_column()
        
        if not User.query.filter_by(role='Admin').first():
            print("--- Seeding Admin ---")
            admin = User(
                id='ADMIN001',
                username='admin_user',
                password_hash=generate_password_hash('admin123'),
                role='Admin',
                is_first_login=False
            )
            db.session.add(admin)
            db.session.commit()
            
    app.run(host='0.0.0.0', port=5000, debug=True)

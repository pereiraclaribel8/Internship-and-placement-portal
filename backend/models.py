from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# ------------------- AUTH & USER -------------------
class User(db.Model):
    __tablename__ = 'tbl_login'

    # REMOVED autoincrement=True because you are passing String IDs manually
    id = db.Column('user_id', db.String(50), primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column('password', db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    is_first_login = db.Column(db.Boolean, default=True)

class Student(db.Model):
    __tablename__ = 'tbl_student'

    std_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    college_id = db.Column(db.String(255), unique=True, nullable=False)  # Actual college ID (roll number)
    username = db.Column(db.String(255), db.ForeignKey('tbl_login.username'), unique=True)  # Link to login
    First_name = db.Column(db.String(255), nullable=False)
    Last_name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True)
    Phno = db.Column(db.String(20))
    programme = db.Column(db.String(255))
    department = db.Column(db.String(255))
    student_type = db.Column(db.String(20), nullable=False, default='final_year')
    status = db.Column(db.String(20), nullable=False, default='Active')
    Batch = db.Column(db.String(50))
    Graduation_year = db.Column(db.Integer)
    cgpa = db.Column(db.Numeric(4, 2))

    internships = db.relationship('Internship', backref='student', lazy=True)
    progression = db.relationship('Progression', backref='student', uselist=False, lazy=True)

class Faculty(db.Model):
    __tablename__ = 'tbl_faculty'

    fac_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    faculty_id = db.Column(db.String(50), unique=True, nullable=False) 
    First_name = db.Column(db.String(255), nullable=False)
    Last_name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    department = db.Column(db.String(255), nullable=False)
    designation = db.Column(db.String(255), nullable=False)

class Progression(db.Model):
    __tablename__ = 'tbl_progression'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    student_id = db.Column('student_college_id', db.String(255), db.ForeignKey('tbl_student.username'), unique=True)
    chosen_path = db.Column('Progression_type', db.String(255))
    verification_status = db.Column(db.String(50), default='Pending')
    rejection_reason = db.Column(db.Text, nullable=True)

class Placement(db.Model):
    __tablename__ = 'tbl_placement'
    
    placement_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    progression_id = db.Column(db.Integer, db.ForeignKey('tbl_progression.id'), nullable=False) 
    company_name = db.Column(db.String(50), nullable=False)
    designation = db.Column(db.String(50), nullable=False)
    package = db.Column(db.Numeric(10, 2), nullable=False)
    joining_date = db.Column(db.Date, nullable=False)
    location = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(50), nullable=False)
    offer_letter = db.Column(db.String(255), nullable=True)

class Study(db.Model):
    __tablename__ = 'tbl_study'
    
    study_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    prog_id = db.Column(db.Integer, db.ForeignKey('tbl_progression.id'), nullable=False)
    std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    university_name = db.Column(db.String(255), nullable=False)
    program_name = db.Column(db.String(255), nullable=False)
    program_type = db.Column(db.String(50), nullable=False) 
    field = db.Column(db.String(255), nullable=False)
    admission_status = db.Column(db.String(50), nullable=False)
    admission_date = db.Column(db.Date, nullable=False)
    joining_date = db.Column(db.Date, nullable=False)
    admission_letter = db.Column(db.String(255), nullable=False)

class Exam(db.Model):
    __tablename__ = 'tbl_exam'
    
    exam_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    prog_id = db.Column(db.Integer, db.ForeignKey('tbl_progression.id'), nullable=False)
    std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    exam_name = db.Column(db.String(255), nullable=False)
    exam_type = db.Column(db.String(50), nullable=False) 
    score = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(50), nullable=False) 
    result = db.Column(db.String(255), nullable=False) 

class Startup(db.Model):
    __tablename__ = 'tbl_startup'
    
    id = db.Column(db.Integer, primary_key=True)
    prog_id = db.Column(db.Integer, db.ForeignKey('tbl_progression.id'), nullable=False)
    std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    startup_name = db.Column(db.String(255), nullable=False)
    industry = db.Column(db.String(100), nullable=False)
    website = db.Column(db.String(255))
    founding_year = db.Column(db.Integer)
    description = db.Column(db.Text)
    email = db.Column(db.String(120))
    phone = db.Column(db.String(20))
    status = db.Column(db.String(50))  
    certificate = db.Column(db.String(255)) 
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

class Internship(db.Model):
    __tablename__ = 'tbl_internship'

    Internship_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    Std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    Company_name = db.Column(db.String(255), nullable=False)
    Role = db.Column(db.String(255), nullable=False)
    Duration = db.Column(db.String(255), nullable=False)
    Stipend = db.Column(db.Integer, nullable=False)
    Start_date = db.Column(db.Date, nullable=False)
    Certificate = db.Column(db.String(255), nullable=True)
    verification_status = db.Column(db.String(50), default='Pending')
    rejection_reason = db.Column(db.Text, nullable=True)

class CampusDrive(db.Model):
    __tablename__ = 'tbl_campus_drive'
    
    drive_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    company_name = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(255), nullable=False)
    eligibility = db.Column(db.Text)
    apply_link = db.Column(db.String(500), nullable=False)
    last_date = db.Column(db.Date)
    drive_date = db.Column(db.Date)
    posted_on = db.Column(db.DateTime, default=datetime.utcnow)
    applications = db.relationship('DriveApplication', backref='drive', lazy=True)

class DriveApplication(db.Model):
    __tablename__ = 'tbl_drive_application'
    
    app_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    drive_id = db.Column(db.Integer, db.ForeignKey('tbl_campus_drive.drive_id'), nullable=False)
    std_id = db.Column(db.Integer, db.ForeignKey('tbl_student.std_id'), nullable=False)
    applied_on = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(50), default='Pending')
    # Application form fields
    applicant_name = db.Column(db.String(255), nullable=True)
    phone = db.Column(db.String(50), nullable=True)
    email = db.Column(db.String(255), nullable=True)
    grade_10 = db.Column(db.Numeric(5, 2), nullable=True)
    grade_12 = db.Column(db.Numeric(5, 2), nullable=True)
    cgpa = db.Column(db.Numeric(4, 2), nullable=True)
    resume_path = db.Column(db.String(500), nullable=True)
    rejection_reason = db.Column(db.Text, nullable=True)

class Verification(db.Model):
    """Stores each verification status change for progressions and internships."""
    __tablename__ = 'tbl_verification'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    record_type = db.Column(db.String(50), nullable=False)  # 'progression' or 'internship'
    record_id = db.Column(db.Integer, nullable=False)  # progression.id or internship.Internship_id
    verification_status = db.Column(db.String(50), nullable=False)
    rejection_reason = db.Column(db.Text, nullable=True)
    verified_by = db.Column(db.String(100), nullable=True)  # faculty_id or user id
    verified_at = db.Column(db.DateTime, default=datetime.utcnow)


class Notification(db.Model):
    __tablename__ = 'tbl_notification'

    notification_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(255), nullable=False)
    message_body = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    target_audience = db.Column(db.String(100), nullable=False)
    delivery_method = db.Column(db.String(50), nullable=False)
    target_student_username = db.Column(db.String(255), nullable=True)  # For student-specific notifications (e.g., resubmit)

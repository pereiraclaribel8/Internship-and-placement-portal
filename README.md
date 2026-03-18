# Portal - Student Management System

A comprehensive student management system with features for student registration, faculty management, campus drives, internships, and progression tracking.

## Project Structure

```
portal/
├── backend/              # Flask backend API
│   ├── app.py           # Main application file
│   ├── models.py        # Database models
│   ├── requirements.txt # Python dependencies
│   └── instance/        # Database files (excluded from git)
├── frontend/            # React frontend
│   ├── src/            # Source files
│   ├── public/         # Public assets
│   └── package.json    # Node dependencies
└── .gitignore          # Git ignore rules
```

## Features

### Admin Dashboard
- Student management
- Faculty management
- Campus drive management
- Internship verification
- Progression tracking
- Reports and analytics
- Notifications

### Faculty Dashboard
- Student verification
- Campus drive management
- Internship management
- Student management
- Notifications

### Student Dashboard
- Profile management
- Campus drive applications
- Internship submissions
- Progression tracking
- Notifications

## Technology Stack

### Backend
- Python Flask
- SQLite Database
- Flask-CORS for cross-origin requests
- File upload handling

### Frontend
- React.js
- Tailwind CSS
- React Router for navigation
- Axios for API calls

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Run the Flask application:
   ```bash
   python app.py
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The frontend will run on `http://localhost:3000`

## Database

The application uses SQLite database. The database file is located in `backend/instance/` directory and is excluded from version control for security reasons.

### Initial Setup

Run the seed scripts to create initial admin and test data:
```bash
cd backend
python seed_admin.py
python seed.py
```

## Uploading to GitHub

### Prerequisites
- Install Git from https://git-scm.com/downloads
- Create a GitHub account at https://github.com

### Step-by-Step Instructions

1. **Install Git** (if not already installed)
   - Download from https://git-scm.com/downloads
   - Run the installer and follow the setup wizard
   - Restart your terminal/command prompt

2. **Configure Git** (first time only)
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   ```

3. **Initialize Git Repository**
   ```bash
   cd c:/portal
   git init
   ```

4. **Add All Files**
   ```bash
   git add .
   ```

5. **Create Initial Commit**
   ```bash
   git commit -m "Initial commit: Student Management System"
   ```

6. **Create GitHub Repository**
   - Go to https://github.com/new
   - Enter repository name (e.g., "student-management-system")
   - Choose public or private
   - Do NOT initialize with README (we already have one)
   - Click "Create repository"

7. **Connect Local Repository to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git branch -M main
   ```

8. **Push to GitHub**
   ```bash
   git push -u origin main
   ```

### Alternative: Using GitHub Desktop

1. Download and install GitHub Desktop from https://desktop.github.com/
2. Open GitHub Desktop
3. Click "File" → "Add Local Repository"
4. Browse to `c:/portal`
5. Click "Create a repository" if prompted
6. Click "Publish repository" to upload to GitHub

## Security Notes

The following files/directories are excluded from version control (see `.gitignore`):
- Database files (`*.db`, `*.sqlite`)
- User uploads (`backend/uploads/`)
- Environment variables (`.env`)
- Node modules (`node_modules/`)
- Build files (`frontend/build/`)
- Python cache files (`__pycache__/`)
- IDE settings (`.vscode/`)

**Important:** Never commit sensitive data like:
- Database files with user information
- API keys or secrets
- User uploaded documents
- Password hashes

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is for educational purposes.

## Contact

For questions or support, please open an issue on GitHub.

# Complete Guide to Upload Your Project to GitHub

This guide will help you upload your Student Management System project to GitHub.

## Prerequisites

Before you begin, you need:
1. **Git installed** on your computer
2. **GitHub account** (free at https://github.com)

---

## Option 1: Using Command Line (Recommended)

### Step 1: Install Git

1. Download Git from: https://git-scm.com/downloads
2. Run the installer
3. Use default settings (just keep clicking "Next")
4. After installation, **restart your Command Prompt or PowerShell**

### Step 2: Configure Git (First Time Only)

Open Command Prompt or PowerShell and run:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Replace with your actual name and email.

### Step 3: Run the Setup Script

1. Open Command Prompt or PowerShell
2. Navigate to your project:
   ```bash
   cd c:\portal
   ```
3. Run the setup script:
   ```bash
   setup_github.bat
   ```

This script will:
- Check if Git is installed
- Initialize the Git repository
- Add all your files
- Create the initial commit

### Step 4: Create GitHub Repository

1. Go to https://github.com/new
2. Fill in the details:
   - **Repository name**: `student-management-system` (or any name you prefer)
   - **Description**: "Student Management System with Admin, Faculty, and Student portals"
   - **Visibility**: Choose Public or Private
   - **Important**: Do NOT check "Initialize this repository with a README"
3. Click **"Create repository"**

### Step 5: Connect and Push

After creating the repository, GitHub will show you commands. Copy your repository URL and run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual values.

**Example:**
```bash
git remote add origin https://github.com/johndoe/student-management-system.git
git branch -M main
git push -u origin main
```

### Step 6: Verify

Go to your GitHub repository URL in a browser. You should see all your files uploaded!

---

## Option 2: Using GitHub Desktop (Easier for Beginners)

### Step 1: Install GitHub Desktop

1. Download from: https://desktop.github.com/
2. Install and sign in with your GitHub account

### Step 2: Add Your Project

1. Open GitHub Desktop
2. Click **"File"** → **"Add Local Repository"**
3. Click **"Choose..."** and navigate to `c:\portal`
4. Click **"Add Repository"**

If it says the folder is not a Git repository:
1. Click **"Create a repository"**
2. Keep the default settings
3. Click **"Create Repository"**

### Step 3: Commit Your Files

1. You'll see all your files listed
2. In the bottom left, enter:
   - **Summary**: "Initial commit"
   - **Description**: "Student Management System"
3. Click **"Commit to main"**

### Step 4: Publish to GitHub

1. Click **"Publish repository"** at the top
2. Choose a name: `student-management-system`
3. Add description (optional)
4. Choose to keep code private or make it public
5. Click **"Publish Repository"**

Done! Your project is now on GitHub.

---

## Option 3: Manual Upload (If Git Doesn't Work)

### Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Create a new repository
3. Check **"Initialize this repository with a README"**
4. Click **"Create repository"**

### Step 2: Upload Files

1. In your repository, click **"Add file"** → **"Upload files"**
2. Drag and drop your project folders:
   - `backend` folder
   - `frontend` folder
   - `.gitignore` file
   - `README.md` file
   - `setup_github.bat` file
3. Add commit message: "Initial commit"
4. Click **"Commit changes"**

**Note:** This method has limitations:
- Cannot upload files larger than 25MB
- Cannot upload more than 100 files at once
- Need to upload in batches

---

## What Gets Uploaded?

The `.gitignore` file ensures these are **NOT** uploaded (for security and size):

✅ **Uploaded:**
- All source code files
- Configuration files
- Documentation

❌ **Not Uploaded:**
- Database files (`*.db`, `*.sqlite`)
- User uploads (`backend/uploads/`)
- Node modules (`node_modules/`)
- Build files (`frontend/build/`)
- Python cache (`__pycache__/`)
- IDE settings (`.vscode/`)
- Executable files (`*.exe`)
- Test data (`*.xlsx`)

This is important for:
- **Security**: Protects user data and sensitive information
- **Size**: Keeps repository small and fast
- **Cleanliness**: Only source code, not generated files

---

## After Uploading

### Clone on Another Computer

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

Then follow the setup instructions in README.md

### Make Changes and Update

```bash
# Make your changes to files
git add .
git commit -m "Description of changes"
git push
```

### Pull Latest Changes

```bash
git pull
```

---

## Troubleshooting

### "Git is not recognized"
- Git is not installed or not in PATH
- Solution: Install Git and restart your terminal

### "Permission denied"
- You need to authenticate with GitHub
- Solution: Use GitHub Desktop or set up SSH keys

### "Repository already exists"
- You already have a repository with that name
- Solution: Choose a different name or delete the old one

### "Failed to push"
- Remote repository has changes you don't have
- Solution: Run `git pull` first, then `git push`

### Files too large
- GitHub has a 100MB file size limit
- Solution: Remove large files or use Git LFS

---

## Need Help?

- GitHub Documentation: https://docs.github.com
- Git Documentation: https://git-scm.com/doc
- GitHub Support: https://support.github.com

---

## Quick Reference Commands

```bash
# Check Git version
git --version

# Initialize repository
git init

# Check status
git status

# Add all files
git add .

# Commit changes
git commit -m "Your message"

# Add remote
git remote add origin URL

# Push to GitHub
git push -u origin main

# Pull from GitHub
git pull

# View remotes
git remote -v

# View commit history
git log
```

---

## Security Reminders

⚠️ **Never commit:**
- Passwords or API keys
- Database files with real user data
- Personal information
- Credit card numbers
- Private keys

✅ **Always:**
- Use `.gitignore` properly
- Review files before committing
- Keep sensitive data in environment variables
- Use `.env` files (and add them to `.gitignore`)

---

Good luck with your project! 🚀

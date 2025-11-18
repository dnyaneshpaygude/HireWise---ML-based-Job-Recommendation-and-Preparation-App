# Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Backend Setup

1. **Open terminal and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create directories:**
   ```bash
   # Windows
   mkdir app\uploads
   mkdir app\ml\data

   # macOS/Linux
   mkdir -p app/uploads app/ml/data
   ```

5. **Initialize ML model (first time only - downloads ~500MB):**
   ```bash
   python -c "from app.services.ml_service import MLService; MLService()"
   ```
   ⏱️ This takes 2-5 minutes on first run

6. **Start backend server:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   ✅ Backend running at: `http://localhost:8000`
   ✅ API docs at: `http://localhost:8000/docs`

### Frontend Setup

1. **Open NEW terminal window and navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start frontend server:**
   ```bash
   npm run dev
   ```

   ✅ Frontend running at: `http://localhost:3000`

## 🎯 First Steps

1. **Open browser:** Go to `http://localhost:3000`

2. **Create account:** Click "Sign Up" and register

3. **Complete profile:**
   - Go to Profile page
   - Add skills (e.g., "Python", "React", "AWS")
   - Add years of experience
   - Upload a resume (PDF or TXT)

4. **Get recommendations:**
   - Go to Dashboard or Job Recommendations
   - See personalized job matches!

5. **Prepare for interviews:**
   - Go to Interview Prep
   - Enter job title and skills
   - Generate practice questions

## 📝 Sample Resume

Create a sample `resume.txt` file with this content:

```
John Doe
Software Engineer
Email: john@example.com
Phone: (555) 123-4567

PROFESSIONAL SUMMARY
Experienced Software Engineer with 5 years of expertise in Python, React, 
and cloud technologies. Passionate about building scalable web applications.

SKILLS
Python, React, JavaScript, AWS, Docker, SQL, Git

EXPERIENCE
Senior Software Engineer | TechCorp Inc. | 2020 - Present
- Developed scalable web applications using Python and React
- Designed and implemented REST APIs
- Deployed applications on AWS cloud infrastructure

Software Engineer | StartupXYZ | 2018 - 2020
- Built full-stack applications with React and Node.js
- Worked with MongoDB database
- Implemented CI/CD pipelines

EDUCATION
Bachelor of Science in Computer Science
State University | 2014 - 2018
```

## 🐛 Troubleshooting

### Backend won't start
- ✅ Check Python version: `python --version` (should be 3.9+)
- ✅ Ensure virtual environment is activated
- ✅ Try: `pip install --upgrade pip` then `pip install -r requirements.txt`

### Frontend won't start
- ✅ Check Node version: `node --version` (should be 18+)
- ✅ Try: `rm -rf node_modules` then `npm install`

### ML model download fails
- ✅ Check internet connection
- ✅ Model downloads on first use (one-time, ~500MB)
- ✅ It's cached after first download

### No job recommendations
- ✅ Ensure backend is running
- ✅ Add skills to your profile
- ✅ Upload a resume for better matching

## 📚 Need Help?

- Check full documentation in `README.md`
- API documentation: `http://localhost:8000/docs`
- View sample jobs in `backend/app/ml/data/jobs.json`

---

**Happy job hunting! 🎉**


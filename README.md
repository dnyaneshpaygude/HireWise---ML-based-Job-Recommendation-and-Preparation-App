# HireWise – ML-Driven Job Recommendation & Preparation Platform

A full-stack web application that uses machine learning to provide personalized job recommendations, resume analysis, interview question generation, and skill-gap roadmaps.

## Features

- 🔐 **User Authentication**: Secure login and registration system
- 👤 **User Profiles**: Manage personal information, skills, and experience
- 📄 **Resume Upload & Analysis**: Upload PDF/TXT resumes and get AI-powered insights
- 🎯 **ML Job Recommendations**: Personalized job matches using FAISS and cosine similarity
- 📊 **Resume Analyzer**: Extract skills, experience, and get improvement suggestions
- 💼 **Interview Question Generator**: Generate personalized interview questions
- 🗺️ **Skill-Gap Roadmap**: Identify missing skills and get learning paths

## Tech Stack

### Backend
- **Python 3.9+**
- **FastAPI** - Modern web framework
- **SQLAlchemy** - ORM for database operations
- **FAISS** - Vector similarity search for job matching
- **Sentence Transformers** - Text embeddings for ML pipeline
- **PyPDF2** - PDF text extraction
- **JWT** - Authentication tokens

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client

## Project Structure

```
Final_Year_Project/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py          # Configuration settings
│   │   │   └── security.py        # Authentication utilities
│   │   ├── ml/
│   │   │   └── data/
│   │   │       ├── jobs.json      # Sample job dataset
│   │   │       └── job_index.faiss # FAISS index (generated)
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── user.py            # Database models
│   │   ├── routes/
│   │   │   ├── auth.py            # Authentication routes
│   │   │   ├── users.py           # User management routes
│   │   │   └── jobs.py            # Job recommendation routes
│   │   ├── services/
│   │   │   ├── auth_service.py    # Authentication logic
│   │   │   ├── ml_service.py      # ML pipeline service
│   │   │   └── resume_parser.py   # Resume text extraction
│   │   ├── uploads/               # User uploaded files
│   │   ├── database.py            # Database configuration
│   │   ├── main.py                # FastAPI application
│   │   └── schemas.py             # Pydantic schemas
│   └── requirements.txt           # Python dependencies
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   │   └── Navbar.tsx         # Navigation component
│   │   ├── context/
│   │   │   └── AuthContext.tsx    # Authentication context
│   │   ├── dashboard/             # Dashboard page
│   │   ├── jobs/                  # Job recommendations page
│   │   ├── profile/               # User profile page
│   │   ├── interview-prep/        # Interview prep page
│   │   ├── login/                 # Login page
│   │   ├── register/              # Registration page
│   │   ├── layout.tsx             # Root layout
│   │   ├── page.tsx               # Home page
│   │   └── globals.css            # Global styles
│   ├── package.json               # Node dependencies
│   └── next.config.js             # Next.js configuration
└── README.md                      # This file
```

## Installation & Setup

### Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create necessary directories:**
   ```bash
   mkdir -p app/uploads
   mkdir -p app/ml/data
   ```

5. **Initialize the ML model (this will download the sentence transformer model):**
   ```bash
   python -c "from app.services.ml_service import MLService; MLService()"
   ```
   
   Note: This step may take a few minutes as it downloads the ML model.

6. **Start the FastAPI server:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The API will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Create a `.env.local` file (optional):**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The frontend will be available at `http://localhost:3000`

## Usage

1. **Start both backend and frontend servers** (follow setup steps above)

2. **Access the application:**
   - Open `http://localhost:3000` in your browser

3. **Create an account:**
   - Click "Sign Up" on the home page
   - Enter your email and password
   - Complete your profile with skills and experience

4. **Upload Resume:**
   - Go to Profile page
   - Upload a PDF or TXT resume
   - Click "Analyze Resume" to get insights

5. **Get Job Recommendations:**
   - Go to "Job Recommendations" page
   - View personalized job matches based on your profile
   - Click on a job to see skill gap roadmap

6. **Prepare for Interviews:**
   - Go to "Interview Prep" page
   - Enter a job title and required skills
   - Generate personalized interview questions

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Users
- `GET /api/users/{user_id}` - Get user by ID
- `PUT /api/users/{user_id}` - Update user profile
- `POST /api/users/{user_id}/resume` - Upload resume

### Jobs
- `GET /api/jobs/recommendations?user_id={id}&top_k={n}` - Get job recommendations
- `POST /api/jobs/analyze-resume?user_id={id}` - Analyze user's resume
- `GET /api/jobs/interview-questions?job_title={title}&required_skills={skills}` - Generate questions
- `GET /api/jobs/skill-gap-roadmap?user_id={id}&job_id={id}` - Get skill gap analysis

## ML Pipeline Details

### Job Recommendation System

1. **Embedding Generation**: Uses `sentence-transformers/all-MiniLM-L6-v2` to generate embeddings for:
   - Job descriptions (title, description, required skills)
   - User profiles (name, location, experience, skills)

2. **Vector Search**: Uses FAISS (Facebook AI Similarity Search) for fast similarity matching:
   - L2 distance index for efficient nearest neighbor search
   - Converts distances to similarity scores (0-1)

3. **Matching Algorithm**:
   - Combines user profile text with skills
   - Generates query embedding
   - Searches FAISS index for top-k similar jobs
   - Returns ranked results with match scores

### Resume Analysis

- Extracts text from PDF/TXT files
- Identifies skills using keyword matching
- Extracts experience and education sections
- Provides strengths and improvement suggestions

## Sample Data

The application comes with a sample dataset of 15 jobs in `backend/app/ml/data/jobs.json`. You can add more jobs by editing this file and restarting the server (the FAISS index will be regenerated).

## Environment Variables

### Backend (.env file - optional)
```env
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./hirewise.db
SENTENCE_TRANSFORMER_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

### Frontend (.env.local file - optional)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Troubleshooting

### Backend Issues

1. **Module not found errors:**
   - Make sure virtual environment is activated
   - Reinstall requirements: `pip install -r requirements.txt`

2. **FAISS installation issues:**
   - On Windows, you may need: `pip install faiss-cpu`
   - On macOS with Apple Silicon: `pip install faiss-cpu`

3. **ML model download issues:**
   - First run will download the model (500MB+)
   - Ensure stable internet connection
   - Model is cached after first download

### Frontend Issues

1. **API connection errors:**
   - Ensure backend is running on port 8000
   - Check `NEXT_PUBLIC_API_URL` in `.env.local`

2. **Build errors:**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

## Development

### Running Tests (Backend)
```bash
cd backend
pytest
```

### Building for Production

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## License

This project is open source and available under the MIT License.

## Contributing

Contributions, issues, and feature requests are welcome!

## Support

For issues and questions, please open an issue on the repository.

---

Built with ❤️ using FastAPI, Next.js, and Machine Learning


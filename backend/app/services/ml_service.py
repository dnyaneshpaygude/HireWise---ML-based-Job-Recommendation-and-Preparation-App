"""ML service for job recommendations and resume analysis."""

import json
import os
import numpy as np
from typing import List, Dict, Optional
from sentence_transformers import SentenceTransformer
import faiss
from app.core.config import settings
from app.schemas import JobRecommendation, ResumeAnalysis, InterviewQuestion, SkillGapRoadmap


class MLService:
    def __init__(self):
        self.model = None
        self.job_index = None
        self.jobs_data = []
        self._initialize_model()
        self._load_job_index()

    def _initialize_model(self):
        """Initialize the sentence transformer model."""
        if self.model is None:
            print("Loading sentence transformer model...")
            self.model = SentenceTransformer(settings.sentence_transformer_model)
            print("Model loaded successfully!")

    def _load_job_index(self):
        """Load FAISS index and jobs data."""
        jobs_path = settings.jobs_data_path
        index_path = settings.faiss_index_path

        # Load jobs data
        if os.path.exists(jobs_path):
            with open(jobs_path, 'r', encoding='utf-8') as f:
                self.jobs_data = json.load(f)
        
        # Load or create FAISS index
        if os.path.exists(index_path) and len(self.jobs_data) > 0:
            try:
                self.job_index = faiss.read_index(index_path)
                print(f"Loaded FAISS index with {self.job_index.ntotal} jobs")
            except Exception as e:
                print(f"Error loading FAISS index: {e}. Creating new index...")
                self._create_job_index()
        else:
            self._create_job_index()

    def _create_job_index(self):
        """Create FAISS index from jobs data."""
        if len(self.jobs_data) == 0:
            print("No jobs data available. Index will be created when data is available.")
            return

        print("Creating FAISS index...")
        # Combine job fields for embedding
        job_texts = []
        for job in self.jobs_data:
            text = f"{job.get('title', '')} {job.get('description', '')} {' '.join(job.get('required_skills', []))}"
            job_texts.append(text)

        # Generate embeddings
        embeddings = self.model.encode(job_texts, show_progress_bar=True)
        embeddings = np.array(embeddings).astype('float32')

        # Create FAISS index
        dimension = embeddings.shape[1]
        self.job_index = faiss.IndexFlatL2(dimension)  # L2 distance
        self.job_index.add(embeddings)

        # Save index
        os.makedirs(os.path.dirname(settings.faiss_index_path), exist_ok=True)
        faiss.write_index(self.job_index, settings.faiss_index_path)
        print(f"Created and saved FAISS index with {len(self.jobs_data)} jobs")

    def get_job_recommendations(
        self,
        user_profile: str,
        user_skills: List[str],
        top_k: int = 10
    ) -> List[JobRecommendation]:
        """Get job recommendations based on user profile."""
        if self.job_index is None or len(self.jobs_data) == 0:
            return []

        # Create query embedding
        profile_text = f"{user_profile} {' '.join(user_skills)}"
        query_embedding = self.model.encode([profile_text])[0].astype('float32').reshape(1, -1)

        # Search in FAISS
        k = min(top_k, len(self.jobs_data))
        distances, indices = self.job_index.search(query_embedding, k)

        recommendations = []
        for i, idx in enumerate(indices[0]):
            if idx < len(self.jobs_data):
                job = self.jobs_data[idx]
                # Convert distance to similarity score (cosine similarity approximation)
                # For L2 distance, we can use 1 / (1 + distance) as similarity
                match_score = float(1 / (1 + distances[0][i]))
                
                recommendations.append(JobRecommendation(
                    job_id=job.get('id', str(idx)),
                    title=job.get('title', 'Unknown'),
                    company=job.get('company', 'Unknown'),
                    location=job.get('location', 'Unknown'),
                    salary_range=job.get('salary_range'),
                    description=job.get('description', ''),
                    required_skills=job.get('required_skills', []),
                    match_score=round(match_score, 4)
                ))

        return recommendations

    def analyze_resume(self, resume_text: str, user_skills: List[str] = None) -> ResumeAnalysis:
        """Analyze resume and extract information."""
        user_skills = user_skills or []
        
        # Simple extraction (in production, use more sophisticated NLP)
        lines = resume_text.split('\n')
        
        # Extract skills (look for common skill keywords)
        extracted_skills = []
        skill_keywords = [
            'python', 'java', 'javascript', 'react', 'node', 'sql', 'aws', 'docker',
            'kubernetes', 'machine learning', 'ai', 'data science', 'agile', 'git',
            'mongodb', 'postgresql', 'flask', 'django', 'fastapi', 'typescript',
            'html', 'css', 'vue', 'angular', 'tensorflow', 'pytorch', 'pandas',
            'numpy', 'scikit-learn', 'redis', 'elasticsearch', 'kafka'
        ]
        
        resume_lower = resume_text.lower()
        for skill in skill_keywords:
            if skill in resume_lower:
                extracted_skills.append(skill.title())
        
        extracted_skills = list(set(extracted_skills))
        
        # Extract experience (look for years and positions)
        experience = []
        experience_keywords = ['years', 'experience', 'worked', 'developer', 'engineer', 'manager']
        for line in lines:
            if any(keyword in line.lower() for keyword in experience_keywords):
                if len(line.strip()) > 10:
                    experience.append({"description": line.strip()})
        
        # Extract education
        education = []
        education_keywords = ['university', 'college', 'degree', 'bachelor', 'master', 'phd', 'diploma']
        for line in lines:
            if any(keyword in line.lower() for keyword in education_keywords):
                if len(line.strip()) > 10:
                    education.append({"description": line.strip()})
        
        # Generate summary
        summary = f"Profile with {len(extracted_skills)} identified skills and professional experience."
        
        # Identify strengths
        strengths = []
        if len(extracted_skills) >= 5:
            strengths.append("Strong technical skill set")
        if len(experience) > 0:
            strengths.append("Relevant work experience")
        if len(education) > 0:
            strengths.append("Formal education background")
        
        # Identify improvements
        improvements = []
        if len(extracted_skills) < 3:
            improvements.append("Consider adding more technical skills to your resume")
        if len(experience) < 2:
            improvements.append("Expand on work experience descriptions")
        if len(education) == 0:
            improvements.append("Include educational background")
        
        return ResumeAnalysis(
            extracted_text=resume_text[:500] + "..." if len(resume_text) > 500 else resume_text,
            skills=extracted_skills,
            experience=experience,
            education=education,
            summary=summary,
            strengths=strengths,
            improvements=improvements
        )

    def generate_interview_questions(
        self,
        job_title: str,
        required_skills: List[str],
        num_questions: int = 10
    ) -> List[InterviewQuestion]:
        """Generate interview questions based on job requirements."""
        questions = []
        
        # Technical questions
        technical_questions = [
            {
                "question": f"Explain your experience with {skill} in detail.",
                "category": "technical",
                "difficulty": "medium"
            }
            for skill in required_skills[:3]
        ]
        
        # Behavioral questions
        behavioral_questions = [
            {
                "question": "Tell me about a challenging project you worked on and how you overcame obstacles.",
                "category": "behavioral",
                "difficulty": "medium"
            },
            {
                "question": "Describe a time when you had to work under pressure to meet a deadline.",
                "category": "behavioral",
                "difficulty": "medium"
            },
            {
                "question": "How do you handle conflicts with team members?",
                "category": "behavioral",
                "difficulty": "easy"
            }
        ]
        
        # Situational questions
        situational_questions = [
            {
                "question": f"If you were starting as a {job_title}, how would you approach your first 30 days?",
                "category": "situational",
                "difficulty": "medium"
            },
            {
                "question": "How would you prioritize tasks if you had multiple urgent deadlines?",
                "category": "situational",
                "difficulty": "hard"
            }
        ]
        
        all_questions = technical_questions + behavioral_questions + situational_questions
        questions = all_questions[:num_questions]
        
        return [InterviewQuestion(**q) for q in questions]

    def generate_skill_gap_roadmap(
        self,
        user_skills: List[str],
        target_job_skills: List[str]
    ) -> SkillGapRoadmap:
        """Generate skill gap analysis and learning roadmap."""
        user_skills_lower = [s.lower() for s in user_skills]
        target_skills_lower = [s.lower() for s in target_job_skills]
        
        missing_skills = [skill for skill in target_job_skills if skill.lower() not in user_skills_lower]
        
        # Recommended courses based on missing skills
        course_map = {
            'python': {'name': 'Python for Data Science', 'platform': 'Coursera', 'duration': '6 weeks'},
            'react': {'name': 'React - The Complete Guide', 'platform': 'Udemy', 'duration': '8 weeks'},
            'aws': {'name': 'AWS Certified Solutions Architect', 'platform': 'A Cloud Guru', 'duration': '10 weeks'},
            'machine learning': {'name': 'Machine Learning Specialization', 'platform': 'Coursera', 'duration': '12 weeks'},
            'docker': {'name': 'Docker and Kubernetes', 'platform': 'Pluralsight', 'duration': '4 weeks'},
            'sql': {'name': 'SQL for Data Science', 'platform': 'Coursera', 'duration': '4 weeks'}
        }
        
        recommended_courses = []
        for skill in missing_skills[:5]:  # Top 5 missing skills
            skill_lower = skill.lower()
            for key, course in course_map.items():
                if key in skill_lower:
                    recommended_courses.append(course)
                    break
        
        # Learning path
        learning_path = []
        for i, skill in enumerate(missing_skills[:5], 1):
            learning_path.append({
                "step": i,
                "skill": skill,
                "resources": f"Study materials and practice projects for {skill}",
                "estimated_weeks": 4 + i
            })
        
        # Estimated time
        total_weeks = len(missing_skills) * 4
        estimated_time = f"{total_weeks} weeks" if total_weeks < 52 else f"{total_weeks // 4} months"
        
        return SkillGapRoadmap(
            missing_skills=missing_skills,
            recommended_courses=recommended_courses,
            learning_path=learning_path,
            estimated_time=estimated_time
        )


# Global ML service instance
ml_service = MLService()


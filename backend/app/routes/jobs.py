"""Job recommendation routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import JobRecommendation, InterviewQuestion, SkillGapRoadmap
from app.models.user import User
from app.services.auth_service import get_user_by_email
from app.services.ml_service import ml_service
from app.services.resume_parser import extract_resume_text
from app.core.config import settings
from typing import List

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("/recommendations", response_model=List[JobRecommendation])
def get_job_recommendations(
    user_id: int,
    top_k: int = 10,
    db: Session = Depends(get_db)
):
    """Get personalized job recommendations for user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Build user profile
    user_profile = f"{user.full_name or 'User'} with {user.experience_years} years of experience"
    if user.location:
        user_profile += f" located in {user.location}"
    
    user_skills = user.skills or []
    
    # Get recommendations
    recommendations = ml_service.get_job_recommendations(
        user_profile=user_profile,
        user_skills=user_skills,
        top_k=top_k
    )
    
    return recommendations


@router.post("/analyze-resume")
def analyze_resume(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Analyze user's resume."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not user.resume_path:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No resume uploaded"
        )
    
    # Extract text from resume
    resume_text = extract_resume_text(user.resume_path)
    if not resume_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not extract text from resume"
        )
    
    # Analyze resume
    analysis = ml_service.analyze_resume(resume_text, user.skills or [])
    
    return analysis


@router.get("/interview-questions")
def get_interview_questions(
    job_title: str,
    required_skills: str = "",  # Comma-separated
    num_questions: int = 10
):
    """Generate interview questions for a job."""
    skills_list = [s.strip() for s in required_skills.split(",") if s.strip()]
    
    questions = ml_service.generate_interview_questions(
        job_title=job_title,
        required_skills=skills_list,
        num_questions=num_questions
    )
    
    return questions


@router.get("/skill-gap-roadmap")
def get_skill_gap_roadmap(
    user_id: int,
    job_id: str,
    db: Session = Depends(get_db)
):
    """Get skill gap analysis and learning roadmap."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Find job by ID
    import json
    with open(settings.jobs_data_path, 'r', encoding='utf-8') as f:
        jobs_data = json.load(f)
    
    target_job = None
    for job in jobs_data:
        if job.get('id') == job_id:
            target_job = job
            break
    
    if not target_job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    user_skills = user.skills or []
    target_skills = target_job.get('required_skills', [])
    
    roadmap = ml_service.generate_skill_gap_roadmap(user_skills, target_skills)
    
    return roadmap


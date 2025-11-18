"""Pydantic schemas for request/response validation."""

from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_years: Optional[int] = None
    education: Optional[List[dict]] = None


class UserResponse(UserBase):
    id: int
    phone: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    experience_years: int = 0
    education: List[dict] = []
    resume_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class JobRecommendation(BaseModel):
    job_id: str
    title: str
    company: str
    location: str
    salary_range: Optional[str] = None
    description: str
    required_skills: List[str]
    match_score: float


class ResumeAnalysis(BaseModel):
    extracted_text: str
    skills: List[str]
    experience: List[dict]
    education: List[dict]
    summary: str
    strengths: List[str]
    improvements: List[str]


class InterviewQuestion(BaseModel):
    question: str
    category: str  # technical, behavioral, situational
    difficulty: str  # easy, medium, hard
    sample_answer: Optional[str] = None


class SkillGapRoadmap(BaseModel):
    missing_skills: List[str]
    recommended_courses: List[dict]
    learning_path: List[dict]
    estimated_time: str


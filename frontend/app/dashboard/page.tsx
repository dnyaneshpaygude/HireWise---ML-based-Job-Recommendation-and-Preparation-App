'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export default function DashboardPage() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !token) {
      router.push('/login')
      return
    }

    // Fetch job recommendations
    axios
      .get(`${API_URL}/jobs/recommendations?user_id=${user.id}&top_k=5`)
      .then((response) => {
        setRecommendations(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching recommendations:', error)
        setLoading(false)
      })
  }, [user, token, router])

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Welcome, {user.full_name || user.email}!</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Your Skills</h3>
            <div className="flex flex-wrap gap-2">
              {user.skills && user.skills.length > 0 ? (
                user.skills.map((skill, idx) => (
                  <span key={idx} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-gray-500">No skills added yet</p>
              )}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Experience</h3>
            <p className="text-2xl font-bold text-blue-600">{user.experience_years} years</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Resume</h3>
            {user.resume_path ? (
              <p className="text-green-600">✓ Uploaded</p>
            ) : (
              <p className="text-gray-500">Not uploaded</p>
            )}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Top Job Recommendations</h2>
          {loading ? (
            <p>Loading recommendations...</p>
          ) : recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((job) => (
                <div key={job.job_id} className="bg-white p-6 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-semibold">{job.title}</h3>
                      <p className="text-gray-600">{job.company} • {job.location}</p>
                    </div>
                    <div className="text-right">
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {(job.match_score * 100).toFixed(1)}% match
                      </span>
                    </div>
                  </div>
                  {job.salary_range && (
                    <p className="text-gray-700 mb-2">{job.salary_range}</p>
                  )}
                  <p className="text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {job.required_skills.slice(0, 5).map((skill: string, idx: number) => (
                      <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <a
                    href={`/jobs/${job.job_id}`}
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    View Details →
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recommendations available. Complete your profile to get matches!</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <a
            href="/profile"
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <h3 className="text-xl font-semibold mb-2">Update Profile</h3>
            <p className="text-gray-600">Add skills, experience, and upload your resume</p>
          </a>
          <a
            href="/interview-prep"
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <h3 className="text-xl font-semibold mb-2">Interview Preparation</h3>
            <p className="text-gray-600">Practice with AI-generated interview questions</p>
          </a>
        </div>
      </div>
    </div>
  )
}


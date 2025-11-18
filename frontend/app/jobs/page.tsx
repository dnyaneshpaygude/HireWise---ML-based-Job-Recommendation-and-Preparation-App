'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import axios from 'axios'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export default function JobsPage() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [roadmap, setRoadmap] = useState<any>(null)
  const [loadingRoadmap, setLoadingRoadmap] = useState(false)

  useEffect(() => {
    if (!user || !token) {
      router.push('/login')
      return
    }

    axios
      .get(`${API_URL}/jobs/recommendations?user_id=${user.id}&top_k=15`)
      .then((response) => {
        setRecommendations(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching recommendations:', error)
        setLoading(false)
      })
  }, [user, token, router])

  const loadRoadmap = async (jobId: string) => {
    if (!user) return
    setLoadingRoadmap(true)
    try {
      const response = await axios.get(
        `${API_URL}/jobs/skill-gap-roadmap?user_id=${user.id}&job_id=${jobId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setRoadmap(response.data)
      setSelectedJob(jobId)
    } catch (error) {
      console.error('Error loading roadmap:', error)
    } finally {
      setLoadingRoadmap(false)
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Job Recommendations</h1>
        <p className="text-gray-600 mb-8">
          Personalized job recommendations based on your profile and skills
        </p>

        {loading ? (
          <p>Loading recommendations...</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-semibold mb-4">
                {recommendations.length} Jobs Found
              </h2>
              <div className="space-y-4">
                {recommendations.map((job) => (
                  <div
                    key={job.job_id}
                    className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer"
                    onClick={() => loadRoadmap(job.job_id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-semibold">{job.title}</h3>
                        <p className="text-gray-600">{job.company} • {job.location}</p>
                      </div>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {(job.match_score * 100).toFixed(1)}% match
                      </span>
                    </div>
                    {job.salary_range && (
                      <p className="text-gray-700 mb-2 font-semibold">{job.salary_range}</p>
                    )}
                    <p className="text-gray-600 mb-3 line-clamp-3">{job.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.required_skills.slice(0, 6).map((skill: string, idx: number) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
                          {skill}
                        </span>
                      ))}
                      {job.required_skills.length > 6 && (
                        <span className="text-gray-500 text-sm">
                          +{job.required_skills.length - 6} more
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => loadRoadmap(job.job_id)}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      View Skill Gap Roadmap →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold mb-4">Skill Gap Roadmap</h2>
              {loadingRoadmap ? (
                <p>Loading roadmap...</p>
              ) : roadmap ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Missing Skills:</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {roadmap.missing_skills.map((skill: string, idx: number) => (
                        <span key={idx} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {roadmap.recommended_courses.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Recommended Courses:</h3>
                      <ul className="space-y-2">
                        {roadmap.recommended_courses.map((course: any, idx: number) => (
                          <li key={idx} className="p-3 bg-gray-50 rounded">
                            <div className="font-semibold">{course.name}</div>
                            <div className="text-sm text-gray-600">
                              {course.platform} • {course.duration}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {roadmap.learning_path.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Learning Path:</h3>
                      <ol className="space-y-3">
                        {roadmap.learning_path.map((step: any, idx: number) => (
                          <li key={idx} className="flex gap-3">
                            <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                              {step.step}
                            </span>
                            <div>
                              <div className="font-semibold">{step.skill}</div>
                              <div className="text-sm text-gray-600">{step.resources}</div>
                              <div className="text-sm text-blue-600">
                                Estimated: {step.estimated_weeks} weeks
                              </div>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-4 p-4 bg-blue-50 rounded">
                    <p className="font-semibold">
                      Estimated Time to Close Gaps: {roadmap.estimated_time}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">
                  Click on a job to see the skill gap roadmap
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


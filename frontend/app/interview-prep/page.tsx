'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export default function InterviewPrepPage() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [jobTitle, setJobTitle] = useState('')
  const [requiredSkills, setRequiredSkills] = useState('')
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !token) {
      router.push('/login')
    }
  }, [user, token, router])

  const generateQuestions = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.get(`${API_URL}/jobs/interview-questions`, {
        params: {
          job_title: jobTitle,
          required_skills: requiredSkills,
          num_questions: 10,
        },
        headers: { Authorization: `Bearer ${token}` },
      })
      setQuestions(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate questions')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Interview Preparation</h1>
        <p className="text-gray-600 mb-8">
          Generate personalized interview questions based on your target role
        </p>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-semibold mb-4">Generate Interview Questions</h2>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}
            <form onSubmit={generateQuestions} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., Python, React, AWS, SQL"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? 'Generating Questions...' : 'Generate Questions'}
              </button>
            </form>
          </div>

          {questions.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">
                Generated Interview Questions ({questions.length})
              </h2>
              {questions.map((question, idx) => (
                <div key={idx} className="bg-white p-6 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex gap-2 mb-2">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            question.category === 'technical'
                              ? 'bg-blue-100 text-blue-800'
                              : question.category === 'behavioral'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {question.category}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            question.difficulty === 'easy'
                              ? 'bg-gray-100 text-gray-800'
                              : question.difficulty === 'medium'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {question.difficulty}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{question.question}</h3>
                    </div>
                  </div>
                  {question.sample_answer && (
                    <div className="mt-4 p-4 bg-gray-50 rounded">
                      <p className="text-sm font-semibold mb-1">Sample Answer:</p>
                      <p className="text-gray-700">{question.sample_answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {questions.length === 0 && !loading && (
          <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500">
              Enter a job title and skills above to generate personalized interview questions
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


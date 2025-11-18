import Link from 'next/link'
import Navbar from './components/Navbar'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            HireWise
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            ML-Driven Job Recommendation & Preparation Platform
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-12">
            Get personalized job recommendations powered by AI. Analyze your resume, 
            prepare for interviews, and build a skill-gap roadmap to advance your career.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="bg-white text-blue-600 border-2 border-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition"
            >
              Login
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">Smart Job Matching</h3>
            <p className="text-gray-600">
              Get personalized job recommendations using ML embeddings and cosine similarity 
              to find the perfect match for your skills and experience.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-xl font-semibold mb-2">Resume Analyzer</h3>
            <p className="text-gray-600">
              Upload your resume and get AI-powered insights on your strengths, 
              skills, and areas for improvement.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">💼</div>
            <h3 className="text-xl font-semibold mb-2">Interview Prep</h3>
            <p className="text-gray-600">
              Generate personalized interview questions and practice with 
              AI-generated questions based on your target role.
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-8">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl font-bold text-blue-600 mb-2">1</div>
              <h4 className="font-semibold mb-2">Create Profile</h4>
              <p className="text-sm text-gray-600">Sign up and build your professional profile</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl font-bold text-blue-600 mb-2">2</div>
              <h4 className="font-semibold mb-2">Upload Resume</h4>
              <p className="text-sm text-gray-600">Upload your resume for AI analysis</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl font-bold text-blue-600 mb-2">3</div>
              <h4 className="font-semibold mb-2">Get Matched</h4>
              <p className="text-sm text-gray-600">Receive personalized job recommendations</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl font-bold text-blue-600 mb-2">4</div>
              <h4 className="font-semibold mb-2">Prepare & Learn</h4>
              <p className="text-sm text-gray-600">Practice interviews and build skills</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}


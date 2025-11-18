'use client'

import Link from 'next/link'
import { useAuth } from '../context/AuthContext'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold">
            HireWise
          </Link>
          <div className="flex gap-6 items-center">
            {user ? (
              <>
                <Link href="/dashboard" className="hover:text-blue-200">
                  Dashboard
                </Link>
                <Link href="/profile" className="hover:text-blue-200">
                  Profile
                </Link>
                <Link href="/jobs" className="hover:text-blue-200">
                  Job Recommendations
                </Link>
                <Link href="/interview-prep" className="hover:text-blue-200">
                  Interview Prep
                </Link>
                <span className="text-blue-200">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="bg-blue-700 px-4 py-2 rounded hover:bg-blue-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-blue-200">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-700 px-4 py-2 rounded hover:bg-blue-800"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}


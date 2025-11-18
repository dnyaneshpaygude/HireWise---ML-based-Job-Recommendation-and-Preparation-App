'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

interface User {
  id: number
  email: string
  full_name: string | null
  phone: string | null
  location: string | null
  skills: string[]
  experience_years: number
  education: any[]
  resume_path: string | null
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName?: string) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      })
      const { access_token } = response.data
      setToken(access_token)
      localStorage.setItem('token', access_token)

      // Fetch user data
      const userResponse = await axios.get(`${API_URL}/auth/me`, {
        params: { email },
        headers: { Authorization: `Bearer ${access_token}` },
      })
      setUser(userResponse.data)
      localStorage.setItem('user', JSON.stringify(userResponse.data))
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Login failed')
    }
  }

  const register = async (email: string, password: string, fullName?: string) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        email,
        password,
        full_name: fullName,
      })
      const { access_token } = response.data
      setToken(access_token)
      localStorage.setItem('token', access_token)

      // Fetch user data
      const userResponse = await axios.get(`${API_URL}/auth/me`, {
        params: { email },
        headers: { Authorization: `Bearer ${access_token}` },
      })
      setUser(userResponse.data)
      localStorage.setItem('user', JSON.stringify(userResponse.data))
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Registration failed')
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const updateUser = async (userData: Partial<User>) => {
    if (!user) return
    try {
      const response = await axios.put(
        `${API_URL}/users/${user.id}`,
        userData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      setUser(response.data)
      localStorage.setItem('user', JSON.stringify(response.data))
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Update failed')
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}


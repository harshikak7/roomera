
import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './AuthContext'
import {
  getCurrentStudent,
  logoutStudent,
} from '../services/authService'

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshAuth = useCallback(async () => {
    setLoading(true)

    try {
      const currentStudent = await getCurrentStudent()
      setStudent(currentStudent)
      return currentStudent
    } catch {
      setStudent(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadStudent() {
      try {
        const currentStudent = await getCurrentStudent()
        if (active) setStudent(currentStudent)
      } catch {
        if (active) setStudent(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadStudent()

    return () => {
      active = false
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutStudent()
    } finally {
      setStudent(null)
    }
  }, [])

  const value = {
    student,
    loading,
    isAuthenticated: Boolean(student),
    refreshAuth,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

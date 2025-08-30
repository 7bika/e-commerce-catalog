'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authAPI } from '@/lib/api'

interface AuthState {
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    isAuthenticated: false,
    isLoading: true,
  })
  const router = useRouter()

  useEffect(() => {
    // check for  token
    if (typeof window !== 'undefined') {
      const savedToken = localStorage.getItem('auth_token')
      setAuthState({
        token: savedToken,
        isAuthenticated: !!savedToken,
        isLoading: false,
      })
    }
  }, [])

  // login
  const login = async (
    username: string,
    password: string,
  ): Promise<boolean> => {
    try {
      const response = await authAPI.login(username, password)
      const { access_token } = response.data

      localStorage.setItem('auth_token', access_token)
      setAuthState({
        token: access_token,
        isAuthenticated: true,
        isLoading: false,
      })
      return true
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  // logout
  const logout = () => {
    localStorage.removeItem('auth_token')
    setAuthState({
      token: null,
      isAuthenticated: false,
      isLoading: false,
    })
    router.push('/')
  }

  return {
    ...authState,
    login,
    logout,
  }
}

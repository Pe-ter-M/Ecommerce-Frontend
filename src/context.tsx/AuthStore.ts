// src/stores/authStore.ts
import { apiClient } from '#/libs/ApiClient'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Token {
  access_token: string
  refresh_token: string
}
export enum Role{
    ADMIN = 'admin',
    USER = 'user',
    DRIVER = 'driver',
    PICKUP_STATION = 'pickup_station',
    SHOP = 'shop'
}

interface User {
  id: string
  email: string
  role:Role 
  username?: string
  firstName?: string
}

interface AuthState {
  // State
  token: Token | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isInitialized: boolean
  
  // Actions
  setAuth: (token: Token, user: User) => void
  updateUser: (user: Partial<User>) => void
  logout: () => void
  setLoading: (loading: boolean) => void
  setInitialized: (initialized: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Initial state
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,

      // Actions
      setAuth: (token, user) => {
        // Set token in apiClient
        apiClient.setAuthToken(token.access_token)
        
        set({
          token,
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            ...(user.username && { username: user.username }),
            ...(user.firstName && { firstName: user.firstName }),
          },
          isAuthenticated: true,
        })
      },

      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }))
      },

      logout: () => {
        // Clear token from apiClient
        apiClient.clearAuthToken()
        
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        })
      },

      setLoading: (loading) => set({ isLoading: loading }),
      
      setInitialized: (initialized) => set({ isInitialized: initialized }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // After loading from localStorage, set token in apiClient
        if (state?.token?.access_token) {
          apiClient.setAuthToken(state.token.access_token)
        }
        state?.setInitialized(true)
        console.log('Auth store rehydrated:', state?.isAuthenticated ? 'User logged in' : 'No user')
      },
    }
  )
)
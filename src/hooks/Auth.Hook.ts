// src/hooks/Auth.Hook.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useNavigate } from '@tanstack/react-router'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '#/types/api'
import { apiClient } from '#/libs/ApiClient'
import { useAuthStore } from '#/context.tsx/AuthStore'

export function useLogin() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)
  
  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await apiClient.post<LoginResponse>('/auth/login', data)
      return response.data
    },
    onSuccess: (data) => {
      // Save to global auth store
      setAuth(
        {
          access_token: data.token.access_token, 
          refresh_token: data.token.refresh_token,
        },
        {
          id: data.id,
          email: data.email,
          role: data.role,
          ...(data.username && { username: data.username }),
          ...(data.firstName && { firstName: data.firstName }),
        }
      )
      
      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
      
      // Show success toast
      toast.success('Welcome back!', {
        description: `Successfully logged in as ${data.username || data.email}`,
        duration: 4000,
      })
      
      // Redirect to home page
      navigate({ to: '/' })
      
      console.log('Login successful:', data)
    },
    onError: (error: any) => {
      // Show error toast based on error type
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        toast.error('Authentication Failed', {
          description: 'Invalid email or password. Please try again.',
          duration: 5000,
        })
      } else if (error.message?.includes('Network Error')) {
        toast.error('Connection Error', {
          description: 'Unable to connect to the server. Please check your connection.',
          duration: 5000,
        })
      } else {
        toast.error('Login Failed', {
          description: error.message || 'An unexpected error occurred. Please try again.',
          duration: 5000,
        })
      }
      
      console.error('Login failed:', error.message)
    },
  })
}

// Register hook
export function useRegister() {
  const navigate = useNavigate()
  
  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await apiClient.post<RegisterResponse>('/auth/register', data)
      return response.data
    },
    onSuccess: (data) => {
      toast.success('Registration Successful!', {
        description: `Welcome ${data.firstName}! Please login to continue.`,
        duration: 4000,
      })
      
      // Redirect to login page after .5 seconds
      setTimeout(() => {
        navigate({ to: '/login' })
      }, 500)
      
      console.log('Registration successful:', data)
    },
    onError: (error: any) => {
      // Handle specific error messages from backend
      let errorMessage = 'Unable to create account. Please try again.'
      console.error('Full error object:', error)
      console.error('Error message:', error.message)
      
      if (error.message?.includes('Email already exits')) {
        errorMessage = 'This email is already registered. Please use a different email or login.'
      } else if (error.message?.includes('UserName already taken')) {
        errorMessage = 'This username is already taken. Please choose a different username.'
      }
      
      toast.error('Registration Failed', {
        description: errorMessage,
        duration: 5000,
      })
      
      console.error('Registration failed:', error.message)
    },
  })
}
export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { token, logout } = useAuthStore() // Get token and logout function from store
  
  return useMutation({
    mutationFn: async () => {
      // Get refresh token from auth store
      const refreshToken = token?.refresh_token;
      
      if (!refreshToken) {
        console.warn('No refresh token found');
        return;
      }
      
      // Call logout endpoint with refresh token in body
      // Access token will be sent automatically by apiClient interceptor
      await apiClient.post('/auth/logout', refreshToken, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
    },
    onSuccess: () => {
      // Clear auth state from store
      logout();
      
      // Clear all React Query cache
      queryClient.clear();
      
      // Show success toast
      toast.success('Logged out successfully', {
        description: 'See you next time!',
        duration: 3000,
      });
      
      // Redirect to login page
      navigate({ to: '/login' });
      
      console.log('Logout successful');
    },
    onError: (error: any) => {
      console.error('Logout failed:', error.message);
      
      // Even if API call fails, still clear local state
      logout();
      queryClient.clear();
      
      toast.warning('Logged out locally', {
        description: 'Your session has been cleared from this device.',
        duration: 4000,
      });
      
      navigate({ to: '/login' });
    },
  });
}

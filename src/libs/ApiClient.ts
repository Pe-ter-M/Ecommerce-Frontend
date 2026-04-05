// src/lib/api-client.ts
import { useAuthStore } from '#/context.tsx/AuthStore'
import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios'

// Base API response types
export interface ApiSuccessResponse<T = any> {
  data: T
  success: true
  message: string
  timestamp: string
}

export interface ApiErrorResponse {
  success: false
  message: string
  error: string
  timestamp: string
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse

// Custom error class for API errors
export class ApiError extends Error {
  public readonly errorCode: string
  public readonly timestamp: string
  public readonly statusCode?: number

  constructor(response: ApiErrorResponse, statusCode?: number) {
    super(response.message)
    this.name = 'ApiError'
    this.errorCode = response.error
    this.timestamp = response.timestamp
    this.statusCode = statusCode
  }
}

class ApiClient {
  private client: AxiosInstance
  private static instance: ApiClient
  private isRefreshing = false
  private failedQueue: Array<{
    resolve: (value?: unknown) => void
    reject: (reason?: unknown) => void
  }> = []

  private constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5079/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor - Get token from authStore
    this.client.interceptors.request.use(
      (config) => {
        // Get token from authStore instead of localStorage directly
        const token = useAuthStore.getState().token?.access_token
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor with token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiErrorResponse>) => {
        const originalRequest = error.config as any
        
        // Handle API errors
        if (error.response?.data) {
          const apiError = error.response.data
          
          // If unauthorized and not already retrying
          if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true
            
            // TODO: Implement token refresh logic here
            // This is where you'll handle refresh tokens later
            // For now, just logout
            useAuthStore.getState().logout()
            throw new ApiError(apiError, error.response.status)
          }
          
          throw new ApiError(apiError, error.response.status)
        }
        
        // Handle network errors
        throw new Error(error.message || 'Network error occurred')
      }
    )
  }

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient()
    }
    return ApiClient.instance
  }

  // Generic request method
  private async request<T = any>(
    config: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    const response = await this.client.request<ApiResponse<T>>(config)
    const data = response.data

    // Check if response indicates success
    if (!data.success) {
      throw new ApiError(data as ApiErrorResponse, response.status)
    }

    return data as ApiSuccessResponse<T>
  }

  // Public API methods
  async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    return this.request<T>({ ...config, method: 'GET', url })
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    return this.request<T>({ ...config, method: 'POST', url, data })
  }

  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    return this.request<T>({ ...config, method: 'PUT', url, data })
  }

  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    return this.request<T>({ ...config, method: 'PATCH', url, data })
  }

  async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiSuccessResponse<T>> {
    return this.request<T>({ ...config, method: 'DELETE', url })
  }

  // Set auth token - Now syncs with authStore
  setAuthToken(token: string | null) {
    if (token) {
      this.client.defaults.headers.common.Authorization = `Bearer ${token}`
    } else {
      delete this.client.defaults.headers.common.Authorization
    }
  }

  // Clear auth token
  clearAuthToken() {
    this.setAuthToken(null)
  }

  // TODO: Implement token refresh method
  // This will be implemented later when you add refresh token logic
  private async refreshToken(): Promise<string> {
    // Get refresh token from authStore
    const refreshToken = useAuthStore.getState().token?.refresh_token
    
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }
    
    // Call refresh endpoint
    const response = await this.client.post('/auth/refresh', {
      refresh_token: refreshToken,
    })
    
    // Return new access token
    return response.data.data.access_token
  }

  // Process queue while refreshing token
  private processQueue(error: Error | null, token: string | null = null) {
    this.failedQueue.forEach(promise => {
      if (error) {
        promise.reject(error)
      } else {
        promise.resolve(token)
      }
    })
    this.failedQueue = []
  }
}

export const apiClient = ApiClient.getInstance()
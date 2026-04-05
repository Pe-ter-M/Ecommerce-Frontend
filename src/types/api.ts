import type { Role } from "#/context.tsx/AuthStore"

// src/types/api.ts
export interface ApiSuccessResponse<T = any> {
  data: T
  success: boolean
  message: string
  timestamp: string
}

export interface ApiErrorResponse {
  success: false
  message: string
  error: string
  timestamp: string
}

// User related types
export interface User {
  id: string
  username: string
  email: string
  role: Role
  firstName: string
  lastName: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  id: string
  email:string
  firstName:string
  token:{
    access_token:string
    refresh_token:string
  }
  username?: string
  role: Role

}

export interface RegisterRequest {
  username: string
  email: string
  firstName: string
  lastName?: string
  password: string
}

export interface RegisterResponse {
  id: string
  username: string
  email: string
  firstName: string
  lastName?: string
}

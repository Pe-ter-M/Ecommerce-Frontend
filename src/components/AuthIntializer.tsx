// src/components/AuthInitializer.tsx
import { useAuthStore } from '#/context.tsx/AuthStore'
import { apiClient } from '#/libs/ApiClient'
import { useEffect } from 'react'

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { token, isInitialized, setLoading } = useAuthStore()

  useEffect(() => {
    // After store is initialized, set the token in api client if it exists
    if (isInitialized && token?.access_token) {
      apiClient.setAuthToken(token.access_token)
      console.log('Token restored from localStorage')
    }
    setLoading(false)
  }, [isInitialized, token])

  // Don't render children until store is initialized
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-text">Loading...</div>
      </div>
    )
  }

  return <>{children}</>
}
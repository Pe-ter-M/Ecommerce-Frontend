// src/routes/dashboard.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { Outlet } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { Sidebar } from '#/components/SideNav'
import { cn } from '#/libs/utils'

export const Route = createFileRoute('/dashboard')({
  component: RouteComponent,
})

function RouteComponent() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false)
      } else {
        setSidebarOpen(true)
      }
    }
    
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Debug log to check state
  console.log('Dashboard - sidebarOpen:', sidebarOpen)

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-color)' }}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => {
        console.log('Toggling sidebar to:', !sidebarOpen)
        setSidebarOpen(!sidebarOpen)
      }} />
      
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className={cn(
          "fixed top-4 left-4 z-50 p-2 rounded-lg shadow-lg md:hidden transition-all",
          sidebarOpen ? "opacity-0 invisible" : "opacity-100 visible"
        )}
        style={{ 
          backgroundColor: 'var(--surface-color)',
          color: 'var(--text-color)'
        }}
      >
        <Menu className="w-5 h-5" />
      </button>
      
      {/* Main content */}
      <main
        className={cn(
          "transition-all duration-300 min-h-screen",
          sidebarOpen ? "md:ml-20" : "md:ml-15"
        )}
      >
        <div className="container mx-auto px-4 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

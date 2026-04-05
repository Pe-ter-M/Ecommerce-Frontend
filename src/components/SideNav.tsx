// src/components/SideNav.tsx
import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, LogOut, Sun, Moon } from 'lucide-react'
import { bottomNavItems, navigationConfig, type NavItem } from '#/libs/route.config'
import { cn } from '#/libs/utils'
import { useAuthStore } from '#/context.tsx/AuthStore'
import { useTheme } from '#/context.tsx/ThemeContext'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const { user, logout } = useAuthStore()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth >= 768 && !isOpen) {
        onToggle()
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [isOpen, onToggle])

  const getFilteredNavItems = (items: NavItem[]) => {
    if (!user) return []
    return items.filter(item => item.roles.includes(user.role))
  }

  const filteredMainNav = getFilteredNavItems(navigationConfig)
  const filteredBottomNav = getFilteredNavItems(bottomNavItems)

  const isActiveRoute = (item: NavItem) => {
    if (item.matchExact) {
      return location.pathname === item.href
    }
    return location.pathname.startsWith(item.href)
  }

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          backgroundColor: 'var(--surface-color)',
          borderRightColor: theme === 'dark' ? '#1e293b' : '#e2e8f0'
        }}
        className={cn(
          "fixed top-0 left-0 z-50 h-full shadow-xl transition-all duration-300 flex flex-col border-r",
          isOpen ? "w-64" : "w-20",
          isMobile && !isOpen && "-translate-x-full"
        )}
      >
        {/* Logo and toggle button */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0' }}>
          {isOpen && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">D</span>
              </div>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>
                Dashboard
              </span>
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-1 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
            style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
          >
            {isOpen ? (
              <ChevronLeft className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="space-y-1 px-2">
            {filteredMainNav.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group relative",
                  isActiveRoute(item)
                    ? "bg-primary-500 text-white"
                    : "hover:bg-gray-400 dark:hover:bg-primary-800"
                )}
                style={!isActiveRoute(item) ? { color: 'var(--text-color)' } : {}}
                activeProps={{
                  className: "bg-primary-500 text-white"
                }}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && (
                  <span className="text-sm font-medium truncate">
                    {item.title}
                  </span>
                )}
                {!isOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {item.title}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </nav>

        {/* Bottom Navigation */}
        <div className="border-t py-4" style={{ borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0' }}>
          <div className="space-y-1 px-2">
            {filteredBottomNav.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group relative",
                  isActiveRoute(item)
                    ? "bg-primary-500 text-white"
                    : "hover:bg-gray-300 dark:hover:bg-primary-800"
                )}
                style={!isActiveRoute(item) ? { color: 'var(--text-color)' } : {}}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && (
                  <span className="text-sm font-medium truncate">
                    {item.title}
                  </span>
                )}
                {!isOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {item.title}
                  </div>
                )}
              </Link>
            ))}
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={cn(
                "w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group relative",
                "hover:bg-yellow-800"
              )}
              style={{ color: 'var(--text-color)' }}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 flex-shrink-0" />
              ) : (
                <Sun className="w-5 h-5 flex-shrink-0" />
              )}
              {isOpen && (
                <span className="text-sm font-medium">
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </span>
              )}
              {!isOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </div>
              )}
            </button>
            
            {/* Logout button */}
            <button
              onClick={handleLogout}
              className={cn(
                "w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group relative",
                "hover:bg-red-50 dark:hover:bg-red-900/20"
              )}
              style={{ color: '#dc2626' }}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {isOpen && (
                <span className="text-sm font-medium">Logout</span>
              )}
              {!isOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Logout
                </div>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

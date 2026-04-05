// src/components/Navbar.tsx
import { useTheme } from '#/context.tsx/ThemeContext'
import { Link, useRouter } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Moon, 
  Sun, 
  Menu, 
  X, 
  ShoppingBag, 
  User, 
  LogIn, 
  UserPlus,
  Home,
  Info,
  Package,
  LogOut,
  Sparkles,
  LayoutDashboard,
  Settings
} from 'lucide-react'
import { useAuthStore } from '#/context.tsx/AuthStore'
import { useLogout } from '#/hooks/Auth.Hook'

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/about', label: 'About', icon: Info },
  { path: '/products', label: 'Products', icon: Package },
]

// Items for authenticated users only
const authenticatedNavItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/settings', label: 'Settings', icon: Settings },
]

// Account items for non-logged in users
const accountItems = [
  { path: '/login', label: 'Login', icon: LogIn },
  { path: '/register', label: 'Register', icon: UserPlus },
]

// Account items for logged in users
const loggedInAccountItems = [
  { path: '/profile', label: 'My Account', icon: User },
  { path: '/orders', label: 'My Orders', icon: ShoppingBag },
]

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated, user, isInitialized } = useAuthStore()
  const logoutMutation = useLogout()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsAccountOpen(false)
  }, [router.state.location])

  // Handle logout
  const handleLogout = async () => {
    setIsAccountOpen(false)
    setIsMobileMenuOpen(false)
    await logoutMutation.mutateAsync()
  }

  // Don't render until auth is initialized to prevent flash of wrong state
  if (!isInitialized) {
    return null
  }

  // Animation variants
  const mobileMenuVariants = {
    hidden: { opacity: 0, height: 0, transition: { duration: 0.3 } },
    visible: { opacity: 1, height: 'auto', transition: { duration: 0.3 } },
    exit: { opacity: 0, height: 0, transition: { duration: 0.3 } }
  }

  const accountMenuVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -10, scale: 0.95 }
  }

  const navItemVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5 }
    })
  }

  // Get display name for user
  const getUserDisplayName = () => {
    if (user?.username) return user.username
    if (user?.firstName) return user.firstName
    if (user?.email) return user.email.split('@')[0]
    return 'User'
  }

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-surface/95 backdrop-blur-md shadow-lg' 
          : 'bg-surface shadow-sm'
      } border-b border-primary-200 dark:border-primary-800`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo with animation */}
          <motion.div 
            className="flex-shrink-0 flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/" className="flex items-center gap-2">
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 5
                }}
              >
                <Sparkles className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 dark:from-primary-400 dark:to-primary-300 bg-clip-text text-transparent">
                Phantom Market
              </span>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Regular nav items */}
            {navItems.map((item, i) => (
              <motion.div
                key={item.path}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={navItemVariants}
              >
                <Link
                  to={item.path}
                  className="flex items-center gap-2 text-text hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium group"
                  activeProps={{
                    className: 'text-primary-600 dark:text-primary-400 font-semibold',
                  }}
                  inactiveProps={{
                    className: 'text-text-muted',
                  }}
                >
                  <item.icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                  {item.label}
                </Link>
              </motion.div>
            ))}

            {/* Authenticated-only nav items */}
            {isAuthenticated && authenticatedNavItems.map((item, i) => (
              <motion.div
                key={item.path}
                custom={i + navItems.length}
                initial="hidden"
                animate="visible"
                variants={navItemVariants}
              >
                <Link
                  to={item.path}
                  className="flex items-center gap-2 text-text hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium group"
                  activeProps={{
                    className: 'text-primary-600 dark:text-primary-400 font-semibold',
                  }}
                  inactiveProps={{
                    className: 'text-text-muted',
                  }}
                >
                  <item.icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                  {item.label}
                </Link>
              </motion.div>
            ))}

            {/* Account Dropdown */}
            <div className="relative">
              <motion.button
                onClick={() => setIsAccountOpen(!isAccountOpen)}
                className="flex items-center gap-2 text-text hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <User className="w-4 h-4 transition-transform group-hover:scale-110" />
                {isAuthenticated ? getUserDisplayName() : 'Account'}
              </motion.button>

              <AnimatePresence>
                {isAccountOpen && (
                  <motion.div
                    variants={accountMenuVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-48 bg-surface rounded-lg shadow-lg border border-primary-200 dark:border-primary-800 overflow-hidden"
                  >
                    {isAuthenticated ? (
                      <>
                        {/* User info header */}
                        <div className="px-4 py-3 border-b border-primary-200 dark:border-primary-800">
                          <p className="text-sm font-medium text-text">{user?.username || user?.firstName}</p>
                          <p className="text-xs text-text-muted truncate">{user?.email}</p>
                        </div>
                        
                        {loggedInAccountItems.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-3 px-4 py-2 text-text hover:bg-primary-50 dark:hover:bg-primary-900/50 transition-colors"
                          >
                            <item.icon className="w-4 h-4" />
                            {item.label}
                          </Link>
                        ))}
                        <hr className="border-primary-200 dark:border-primary-800" />
                        <motion.button
                          onClick={handleLogout}
                          disabled={logoutMutation.isPending}
                          whileHover={{ x: 5 }}
                          className="flex items-center gap-3 w-full px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                        >
                          <LogOut className="w-4 h-4" />
                          {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                        </motion.button>
                      </>
                    ) : (
                      accountItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-text hover:bg-primary-50 dark:hover:bg-primary-900/50 transition-colors"
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </Link>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right side buttons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Theme Toggle with animation */}
            <motion.button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-background hover:bg-primary-100 dark:hover:bg-primary-900 transition-colors relative overflow-hidden"
              aria-label="Toggle theme"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              animate={{ rotate: theme === 'light' ? 0 : 180 }}
              transition={{ duration: 0.3 }}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </motion.button>

            {/* Mobile menu button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-background hover:bg-primary-100 dark:hover:bg-primary-900 transition-colors"
              aria-label="Open menu"
              whileTap={{ scale: 0.9 }}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation with Animation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 border-t border-primary-200 dark:border-primary-800 space-y-2">
                {/* Regular nav items */}
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-text hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/50 rounded-lg transition-colors"
                    activeProps={{
                      className: 'text-primary-600 dark:text-primary-400 font-semibold bg-primary-50 dark:bg-primary-900/50',
                    }}
                    inactiveProps={{
                      className: 'text-text-muted',
                    }}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                ))}

                {/* Authenticated-only nav items for mobile */}
                {isAuthenticated && authenticatedNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-text hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/50 rounded-lg transition-colors"
                    activeProps={{
                      className: 'text-primary-600 dark:text-primary-400 font-semibold bg-primary-50 dark:bg-primary-900/50',
                    }}
                    inactiveProps={{
                      className: 'text-text-muted',
                    }}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                ))}
                
                <hr className="border-primary-200 dark:border-primary-800 my-2" />
                
                {/* User info for mobile when logged in */}
                {isAuthenticated && (
                  <div className="px-4 py-2 mb-2">
                    <p className="text-sm font-medium text-text">{getUserDisplayName()}</p>
                    <p className="text-xs text-text-muted truncate">{user?.email}</p>
                  </div>
                )}
                
                {isAuthenticated ? (
                  <>
                    {loggedInAccountItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-text hover:bg-primary-50 dark:hover:bg-primary-900/50 rounded-lg transition-colors"
                      >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                      </Link>
                    ))}
                    <motion.button
                      onClick={() => {
                        handleLogout()
                        setIsMobileMenuOpen(false)
                      }}
                      disabled={logoutMutation.isPending}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <LogOut className="w-5 h-5" />
                      {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                    </motion.button>
                  </>
                ) : (
                  accountItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-text hover:bg-primary-50 dark:hover:bg-primary-900/50 rounded-lg transition-colors"
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

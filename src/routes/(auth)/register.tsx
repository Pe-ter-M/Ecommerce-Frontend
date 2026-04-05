// src/pages/Register.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { useRegister } from '#/hooks/Auth.Hook'
import { LoadingSpinner } from '#/components/LoadingSpinner'
import { toast } from 'sonner'
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  CheckCircle,
  UserPlus,
  Sparkles,
  User,
  Users
} from 'lucide-react'

export const Route = createFileRoute('/(auth)/register')({
  component: RouteComponent,
})

interface RegisterFormData {
  username: string
  email: string
  firstName: string
  lastName: string
  password: string
}

interface ValidationErrors {
  username?: string
  email?: string
  firstName?: string
  lastName?: string
  password?: string
  general?: string
}

export function RouteComponent() {
  const registerMutation = useRegister()
const [formData, setFormData] = useState<RegisterFormData>({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<{
    username: boolean
    email: boolean
    firstName: boolean
    lastName: boolean
    password: boolean
  }>({
    username: false,
    email: false,
    firstName: false,
    lastName: false,
    password: false
  })

  // Validation functions
  const validateUsername = (username: string): string | undefined => {
    if (!username) return 'Username is required'
    if (username.length < 3) return 'Username must be at least 3 characters'
    if (username.length > 50) return 'Username must be less than 50 characters'
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return 'Username can only contain letters, numbers, and underscores'
    }
    return undefined
  }

  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email is required'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) return 'Please enter a valid email address'
    return undefined
  }

  const validateFirstName = (firstName: string): string | undefined => {
    if (!firstName) return 'First name is required'
    if (firstName.length < 2) return 'First name must be at least 2 characters'
    if (firstName.length > 50) return 'First name must be less than 50 characters'
    if (!/^[a-zA-Z\s-]+$/.test(firstName)) {
      return 'First name can only contain letters, spaces, and hyphens'
    }
    return undefined
  }

  const validateLastName = (lastName: string): string | undefined => {
    if (!lastName || lastName.length === 0) {
      return undefined
    }
    if (lastName.length < 2) {
      return 'Last name must be at least 2 characters'
    }
    if (lastName.length > 50) {
      return 'Last name must be less than 50 characters'
    }
    if (!/^[a-zA-Z\s-]+$/.test(lastName)) {
      return 'Last name can only contain letters, spaces, and hyphens'
    }
    return undefined
  }

  const validatePassword = (password: string): string | undefined => {
    if (!password) return 'Password is required'
    if (password.length < 6) return 'Password must be at least 6 characters'
    
    const hasUpperCase = /[A-Z]/.test(password)
    const hasLowerCase = /[a-z]/.test(password)
    const hasNumber = /[0-9]/.test(password)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    
    if (!hasUpperCase) return 'Password must contain at least one uppercase letter'
    if (!hasLowerCase) return 'Password must contain at least one lowercase letter'
    if (!hasNumber) return 'Password must contain at least one number'
    if (!hasSpecialChar) return 'Password must contain at least one special character'
    
    return undefined
  }

  const validateField = (name: string, value: string) => {
    switch (name) {
      case 'username':
        return validateUsername(value)
      case 'email':
        return validateEmail(value)
      case 'firstName':
        return validateFirstName(value)
      case 'lastName':
        return validateLastName(value)
      case 'password':
        return validatePassword(value)
      default:
        return undefined
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (touched[name as keyof typeof touched]) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error }))
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    // Validate all fields
    const usernameError = validateUsername(formData.username)
    const emailError = validateEmail(formData.email)
    const firstNameError = validateFirstName(formData.firstName)
    const lastNameError = validateLastName(formData.lastName)
    const passwordError = validatePassword(formData.password)
    
    const newErrors = {
      username: usernameError,
      email: emailError,
      firstName: firstNameError,
      lastName: lastNameError,
      password: passwordError
    }
    
    setErrors(newErrors)
    setTouched({
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      password: true
    })
    
    // Check frontend validation
    if (usernameError || emailError || firstNameError || passwordError) {
      toast.error('Validation Error', {
        description: 'Please check the form fields for errors.',
      })
      return
    }
    console.log(formData)
    // Submit to API
    try {
      await registerMutation.mutateAsync({
        username: formData.username,
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password
      })
      
      // Success toast is handled in the hook
      // Redirect happens after 1 seconds via the hook
    } catch (error: any) {
      // Error is already handled by the mutation's onError
      // But we can set a general error if needed
      if (error.message?.includes('Email already exits')) {
        setErrors(prev => ({ ...prev, email: 'Email already exists' }))
      } else if (error.message?.includes('UserName already taken')) {
        setErrors(prev => ({ ...prev, username: 'Username already taken' }))
      }
    }
  }

  const isFormValid = () => {
    const isLastNameValid = !formData.lastName || (formData.lastName && !validateLastName(formData.lastName))
    return (
      formData.username.length >= 3 &&
      formData.email.length > 0 &&
      formData.firstName.length >= 2 &&
      formData.password.length >= 6 &&
      !validateUsername(formData.username) &&
      !validateEmail(formData.email) &&
      !validateFirstName(formData.firstName) &&
      isLastNameValid &&
      !validatePassword(formData.password)
    )
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  }

  const errorVariants = {
    hidden: { opacity: 0, height: 0, y: -10 },
    visible: { opacity: 1, height: 'auto', y: 0 },
    exit: { opacity: 0, height: 0, y: -10 }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-md w-full space-y-8"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center">
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
            className="flex justify-center mb-4"
          >
            <Sparkles className="h-12 w-12 text-primary-600 dark:text-primary-400" />
          </motion.div>
          <h2 className="text-3xl font-extrabold text-text">
            Create Account
          </h2>
          <p className="mt-2 text-text-muted">
            Join Phantom Market today
          </p>
        </motion.div>

        {/* Register Form */}
        <motion.div 
          variants={itemVariants}
          className="bg-surface border border-primary-200 dark:border-primary-800 py-8 px-6 shadow-2xl rounded-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-text mb-2">
                Username *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={formData.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-lg bg-background text-text placeholder-text-muted focus:outline-none focus:ring-2 transition-all duration-200 ${
                    errors.username && touched.username
                      ? 'border-red-500 focus:ring-red-500'
                      : touched.username && !errors.username && formData.username
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-primary-300 dark:border-primary-700 focus:ring-primary-500'
                  }`}
                  placeholder="johndoe123"
                />
                {touched.username && !errors.username && formData.username && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
              </div>
              <AnimatePresence mode="wait">
                {errors.username && touched.username && (
                  <motion.p
                    key="username-error"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {errors.username}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text mb-2">
                Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-lg bg-background text-text placeholder-text-muted focus:outline-none focus:ring-2 transition-all duration-200 ${
                    errors.email && touched.email
                      ? 'border-red-500 focus:ring-red-500'
                      : touched.email && !errors.email && formData.email
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-primary-300 dark:border-primary-700 focus:ring-primary-500'
                  }`}
                  placeholder="you@example.com"
                />
                {touched.email && !errors.email && formData.email && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
              </div>
              <AnimatePresence mode="wait">
                {errors.email && touched.email && (
                  <motion.p
                    key="email-error"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* First Name Field */}
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-text mb-2">
                First Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={formData.firstName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-lg bg-background text-text placeholder-text-muted focus:outline-none focus:ring-2 transition-all duration-200 ${
                    errors.firstName && touched.firstName
                      ? 'border-red-500 focus:ring-red-500'
                      : touched.firstName && !errors.firstName && formData.firstName
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-primary-300 dark:border-primary-700 focus:ring-primary-500'
                  }`}
                  placeholder="John"
                />
                {touched.firstName && !errors.firstName && formData.firstName && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
              </div>
              <AnimatePresence mode="wait">
                {errors.firstName && touched.firstName && (
                  <motion.p
                    key="firstName-error"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {errors.firstName}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Last Name Field */}
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-text mb-2">
                Last Name <span className="text-text-muted text-xs font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={formData.lastName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-lg bg-background text-text placeholder-text-muted focus:outline-none focus:ring-2 transition-all duration-200 ${
                    errors.lastName && touched.lastName && formData.lastName
                      ? 'border-red-500 focus:ring-red-500'
                      : touched.lastName && !errors.lastName && formData.lastName
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-primary-300 dark:border-primary-700 focus:ring-primary-500'
                  }`}
                  placeholder="Doe (Optional)"
                />
                {touched.lastName && !errors.lastName && formData.lastName && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
              </div>
              <AnimatePresence mode="wait">
                {errors.lastName && touched.lastName && formData.lastName && (
                  <motion.p
                    key="lastName-error"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {errors.lastName}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text mb-2">
                Password *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-10 pr-12 py-2 border rounded-lg bg-background text-text placeholder-text-muted focus:outline-none focus:ring-2 transition-all duration-200 ${
                    errors.password && touched.password
                      ? 'border-red-500 focus:ring-red-500'
                      : touched.password && !errors.password && formData.password
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-primary-300 dark:border-primary-700 focus:ring-primary-500'
                  }`}
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-text-muted hover:text-text transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-text-muted hover:text-text transition-colors" />
                  )}
                </button>
              </div>
              <AnimatePresence mode="wait">
                {errors.password && touched.password && (
                  <motion.p
                    key="password-error"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {errors.password}
                  </motion.p>
                )}
              </AnimatePresence>
              
              {/* Password requirements hint */}
              {!touched.password && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2 text-xs text-text-muted space-y-1"
                >
                  <p>Password must contain:</p>
                  <ul className="list-disc list-inside ml-2 space-y-0.5">
                    <li className={formData.password.length >= 6 ? 'text-green-600 dark:text-green-400 transition-colors' : 'transition-colors'}>
                      At least 6 characters
                    </li>
                    <li className={/[A-Z]/.test(formData.password) ? 'text-green-600 dark:text-green-400 transition-colors' : 'transition-colors'}>
                      One uppercase letter
                    </li>
                    <li className={/[a-z]/.test(formData.password) ? 'text-green-600 dark:text-green-400 transition-colors' : 'transition-colors'}>
                      One lowercase letter
                    </li>
                    <li className={/[0-9]/.test(formData.password) ? 'text-green-600 dark:text-green-400 transition-colors' : 'transition-colors'}>
                      One number
                    </li>
                    <li className={/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? 'text-green-600 dark:text-green-400 transition-colors' : 'transition-colors'}>
                      One special character
                    </li>
                  </ul>
                </motion.div>
              )}
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={!isFormValid() || registerMutation.isPending}
              whileHover={isFormValid() && !registerMutation.isPending ? { scale: 1.02 } : {}}
              whileTap={isFormValid() && !registerMutation.isPending ? { scale: 0.98 } : {}}
              className={`w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-lg text-sm font-medium text-white transition-all duration-200 ${
                isFormValid() && !registerMutation.isPending
                  ? 'bg-primary-600 hover:bg-primary-700 cursor-pointer shadow-lg hover:shadow-xl'
                  : 'bg-primary-400 dark:bg-primary-600 cursor-not-allowed opacity-50'
              }`}
            >
              {registerMutation.isPending ? (
                <>
                  <LoadingSpinner/>
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  Create Account
                </>
              )}
            </motion.button>

            {/* Form Footer Note */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800"
            >
              <p className="text-xs text-text-muted text-center">
                All fields marked with * are required<br />
                Password must be strong and secure<br />
                Last name is optional
              </p>
            </motion.div>
          </form>
        </motion.div>

        {/* Sign In Link */}
        <motion.div variants={itemVariants} className="text-center">
          <p className="text-sm text-text-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
            >
              Sign in here
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}
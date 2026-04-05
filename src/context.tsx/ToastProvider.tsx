// src/providers/ToastProvider.tsx
import { Toaster } from 'sonner'

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      duration={4000}
      toastOptions={{
        className: 'shadow-lg',
        classNames: {
          toast: 'bg-surface text-text border',
          success: 'dark:!bg-green-950/90 dark:!text-green-200',
          error: 'dark:!bg-red-950/90 dark:!text-red-200',
          info: 'dark:!bg-blue-950/90 dark:!text-blue-200',
          warning: 'dark:!bg-yellow-950/90 dark:!text-yellow-200',
          loading: 'dark:!bg-gray-950/90 dark:!text-gray-200',
        },
      }}
    />
  )
}
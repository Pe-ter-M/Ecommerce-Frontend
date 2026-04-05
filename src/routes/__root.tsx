// src/routes/__root.tsx
import { Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query' 
import '../styles.css'
import { ThemeProvider } from '#/context.tsx/ThemeContext'
import { Navbar } from '#/components/NavBar'
import { ToastProvider } from '#/context.tsx/ToastProvider'
import { AuthInitializer } from '#/components/AuthIntializer'

const queryClient = new QueryClient()

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}> 
      <AuthInitializer>

      <ThemeProvider>
        <div className="min-h-screen bg-background text-text">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Outlet />
          </main>
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
            />
        </div>
        <ToastProvider/>
      </ThemeProvider>
      </AuthInitializer>
    </QueryClientProvider>
  )
}
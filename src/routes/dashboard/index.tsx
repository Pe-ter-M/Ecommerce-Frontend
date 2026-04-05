// src/routes/dashboard/index.tsx
import { useAuthStore } from '#/context.tsx/AuthStore'
import { createFileRoute } from '@tanstack/react-router'
import { LayoutDashboard, Users, Truck, MapPin, ShoppingBag, Store } from 'lucide-react'

export const Route = createFileRoute('/dashboard/')({
  component: DashboardHome,
})

function DashboardHome() {
  const { user } = useAuthStore()

  const stats = {
    admin: [
      { title: 'Total Users', value: '1,234', icon: Users, change: '+12%' },
      { title: 'Active Drivers', value: '56', icon: Truck, change: '+5%' },
      { title: 'Pickup Stations', value: '23', icon: MapPin, change: '+2%' },
      { title: 'Shops', value: '89', icon: Store, change: '+8%' },
    ],
    user: [
      { title: 'Active Orders', value: '3', icon: ShoppingBag, change: '+1' },
      { title: 'Completed', value: '24', icon: LayoutDashboard, change: '+4' },
    ],
    driver: [
      { title: 'Active Deliveries', value: '5', icon: Truck, change: '+2' },
      { title: 'Completed Today', value: '8', icon: LayoutDashboard, change: '+3' },
    ],
    pickup_station: [
      { title: 'Pending Pickups', value: '12', icon: MapPin, change: '+3' },
      { title: 'Completed', value: '45', icon: LayoutDashboard, change: '+10' },
    ],
    shop: [
      { title: 'Total Orders', value: '156', icon: ShoppingBag, change: '+15%' },
      { title: 'Revenue', value: '$12,345', icon: Store, change: '+23%' },
    ],
  }

  const currentStats = stats[user?.role as keyof typeof stats] || stats.admin

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-light dark:text-text-dark">
          Welcome back, {user?.firstName || user?.username || user?.email}!
        </h1>
        <p className="text-text-muted-light dark:text-text-muted-dark mt-2">
          Here's what's happening with your {user?.role} dashboard today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentStats.map((stat, index) => (
          <div
            key={index}
            className="bg-surface-light dark:bg-surface-dark rounded-lg shadow-sm p-6 transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-text-light dark:text-text-dark mt-1">
                  {stat.value}
                </p>
              </div>
              <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-full">
                <stat.icon className="w-6 h-6 text-primary-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600 dark:text-green-400">
                {stat.change}
              </span>
              <span className="text-sm text-text-muted-light dark:text-text-muted-dark ml-2">
                from last month
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-4">
          Recent Activity
        </h2>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700 last:border-0"
            >
              <div>
                <p className="text-text-light dark:text-text-dark font-medium">
                  Activity {item}
                </p>
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
                  Description of activity {item}
                </p>
              </div>
              <span className="text-sm text-text-muted-light dark:text-text-muted-dark">
                2 hours ago
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
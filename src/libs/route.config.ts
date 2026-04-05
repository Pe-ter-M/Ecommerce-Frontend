import { Role } from '#/context.tsx/AuthStore'
import { 
  LayoutDashboard, 
  Users, 
  Truck, 
  MapPin, 
  ShoppingBag,
  Settings,
  LogOut,
  UserCircle,
  Store
} from 'lucide-react'

export interface NavItem {
  title: string
  href: string
  icon: any
  roles: Role[]
  matchExact?: boolean
}

export const navigationConfig: NavItem[] = [
  // Admin routes
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: [Role.ADMIN, Role.USER, Role.DRIVER, Role.PICKUP_STATION, Role.SHOP],
    matchExact: true
  },
  {
    title: 'Users Management',
    href: '/dashboard/users',
    icon: Users,
    roles: [Role.ADMIN],
  },
  {
    title: 'Drivers',
    href: '/dashboard/drivers',
    icon: Truck,
    roles: [Role.ADMIN],
  },
  {
    title: 'Pickup Stations',
    href: '/dashboard/pickup-stations',
    icon: MapPin,
    roles: [Role.ADMIN],
  },
  {
    title: 'Shops',
    href: '/dashboard/shops',
    icon: Store,
    roles: [Role.ADMIN],
  },
  
  // User routes
  {
    title: 'My Orders',
    href: '/dashboard/orders',
    icon: ShoppingBag,
    roles: [Role.USER],
  },
  
  // Driver routes
  {
    title: 'Deliveries',
    href: '/dashboard/deliveries',
    icon: Truck,
    roles: [Role.DRIVER],
  },
  
  // Pickup Station routes
  {
    title: 'Pickups',
    href: '/dashboard/pickups',
    icon: MapPin,
    roles: [Role.PICKUP_STATION],
  },
  
  // Shop routes
  {
    title: 'Inventory',
    href: '/dashboard/inventory',
    icon: ShoppingBag,
    roles: [Role.SHOP],
  },
  {
    title: 'Products',
    href: '/dashboard/products',
    icon: Store,
    roles: [Role.SHOP],
  },
]

// Bottom navigation items (shown for all authenticated users)
export const bottomNavItems: NavItem[] = [
  {
    title: 'Profile',
    href: '/dashboard/profile',
    icon: UserCircle,
    roles: [Role.ADMIN, Role.USER, Role.DRIVER, Role.PICKUP_STATION, Role.SHOP],
  },
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
    roles: [Role.ADMIN, Role.USER, Role.DRIVER, Role.PICKUP_STATION, Role.SHOP],
  },
]
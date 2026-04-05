// src/components/UsersTable.tsx
import { UserCog } from 'lucide-react';
import type { User } from '#/types/users.api';
import { useEffect } from 'react';

interface UsersTableProps {
  users: User[];
  onUpgradeClick: (user: User) => void;
  sortField: keyof User;
  sortDirection: 'asc' | 'desc';
  onSort: (field: keyof User) => void;
}

export function UsersTable({ users, onUpgradeClick, sortField, sortDirection, onSort }: UsersTableProps) {
    // Add this to your main App component or Users page
useEffect(() => {
  const observer = new MutationObserver(() => {
    const hasDark = document.documentElement.classList.contains('light');
    console.log('HTML classes:', document.documentElement.classList);
    console.log('Dark mode active:', hasDark);
  });
  
  observer.observe(document.documentElement, { attributes: true });
  return () => observer.disconnect();
}, []);
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };


  return (
    <tbody className="bg-background divide-y divide-gray-200 dark:divide-gray-700">
      {users.map((user) => (
        <tr key={user.id} className="hover:bg-gray-300 dark:hover:bg-gray-800 transition-colors">
          <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
            {user.username}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
            {user.email}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
            {user.firstName || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
            {user.lastName || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`px-2 py-1 text-xs font-medium rounded-full capitalize
              ${user.userRole === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                user.userRole === 'driver' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                user.userRole === 'user' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
              {user.userRole}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
            {formatDate(user.createdAt)}
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
              ${user.isOtpCodeSet ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                                     'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
              {user.isOtpCodeSet ? '✓ Enabled' : '✗ Disabled'}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
              ${user.isTotpCodeSet ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
              {user.isTotpCodeSet ? '✓ Enabled' : '✗ Disabled'}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm">
            <button
              onClick={() => onUpgradeClick(user)}
              className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium 
                       text-primary-600 hover:text-primary-700 dark:text-primary-400 
                       dark:hover:text-primary-300 transition-colors"
            >
              <UserCog className="w-4 h-4" />
              Upgrade
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  );
}
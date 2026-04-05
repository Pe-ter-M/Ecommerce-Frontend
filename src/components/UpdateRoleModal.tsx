// src/components/UpgradeRoleModal.tsx
import { useState } from 'react';
import { X } from 'lucide-react';
import type { User } from '#/types/users.api';

interface UpgradeRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpgrade: (userId: string, role: string) => void;
  isUpgrading: boolean;
}

const AVAILABLE_ROLES = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
  { value: 'moderator', label: 'Moderator' },
  { value: 'support', label: 'Support' },
];

export function UpgradeRoleModal({ 
  isOpen, 
  onClose, 
  user, 
  onUpgrade, 
  isUpgrading 
}: UpgradeRoleModalProps) {
  const [selectedRole, setSelectedRole] = useState('');

  if (!isOpen || !user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole) {
      onUpgrade(user.id, selectedRole);
      onClose();
      setSelectedRole('');
    }
  };

  const handleClose = () => {
    setSelectedRole('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative bg-surface rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-text">
            Upgrade User Role
          </h3>
          <button
            onClick={handleClose}
            className="text-text-muted hover:text-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-text-muted">
                User: <span className="font-medium text-text">{user.username}</span>
              </p>
              <p className="text-sm text-text-muted">
                Current Role: <span className="font-medium text-text capitalize">{user.userRole}</span>
              </p>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text">
                New Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                         bg-background text-text focus:outline-none focus:ring-2 
                         focus:ring-primary-500 focus:border-transparent transition-colors"
                required
              >
                <option value="">Select a role</option>
                {AVAILABLE_ROLES.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Footer */}
          <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-text-muted hover:text-text 
                       transition-colors rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpgrading || !selectedRole}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 
                       hover:bg-primary-700 rounded-md transition-colors disabled:opacity-50 
                       disabled:cursor-not-allowed focus:outline-none focus:ring-2 
                       focus:ring-primary-500 focus:ring-offset-2"
            >
              {isUpgrading ? 'Upgrading...' : 'Upgrade Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
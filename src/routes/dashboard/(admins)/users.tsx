import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react';
import { UsersTable } from '#/components/UsersTable';
import { useGetUsers, useUpgradeUser } from '#/hooks/Users.Hook';
import { ChevronLeft, ChevronRight, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import type { User } from '#/types/users.api';
import { UpgradeRoleModal } from '#/components/UpdateRoleModal';

export const Route = createFileRoute('/dashboard/(admins)/users')({
  component: RouteComponent,
})

function RouteComponent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortField, setSortField] = useState<keyof User>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const offset = (currentPage - 1) * itemsPerPage;
  const { data, error, isFetching } = useGetUsers(offset, itemsPerPage);
  const upgradeUserMutation = useUpgradeUser();

  // Available limit options
  const limitOptions = [2, 5, 10, 20, 30, 40, 50, 80, 100];

  // Sort users
  const sortedUsers = useMemo(() => {
    if (!data?.users) return [];
    
    return [...data.users].sort((a, b) => {
      let aValue: string | number | boolean = a[sortField] as string | number | boolean;
      let bValue: string | number | boolean = b[sortField] as string | number | boolean;
      
      // Handle date sorting
      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        aValue = new Date(aValue as string).getTime();
        bValue = new Date(bValue as string).getTime();
      }
      
      // Handle boolean sorting
      if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
        return sortDirection === 'asc' 
          ? (aValue === bValue ? 0 : aValue ? 1 : -1)
          : (aValue === bValue ? 0 : aValue ? -1 : 1);
      }
      
      // Handle string sorting
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      // Handle number sorting
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });
  }, [data?.users, sortField, sortDirection]);

  const handleSort = (field: keyof User) => {
    if (field === sortField) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleUpgradeClick = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleUpgrade = (userId: string, role: string) => {
    upgradeUserMutation.mutate({ userId, role });
  };

  const handleLimitChange = (newLimit: number) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil((data?.totalCount || 0) / itemsPerPage);

  // Helper function to get sort icon
  const getSortIcon = (field: keyof User) => {
    if (field !== sortField) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  // Table columns definition
  const columns: { field: keyof User; label: string; sortable: boolean }[] = [
    { field: 'username', label: 'Username', sortable: true },
    { field: 'email', label: 'Email', sortable: true },
    { field: 'firstName', label: 'First Name', sortable: true },
    { field: 'lastName', label: 'Last Name', sortable: true },
    { field: 'userRole', label: 'Role', sortable: true },
    { field: 'createdAt', label: 'Created At', sortable: true },
    { field: 'isOtpCodeSet', label: 'OTP Enabled', sortable: false },
    { field: 'isTotpCodeSet', label: '2FA Enabled', sortable: false },
  ];

  // Loading skeleton component
  const TableSkeleton = () => (
    <tbody className="bg-background divide-y divide-gray-200 dark:divide-gray-700">
      {[...Array(itemsPerPage)].map((_, index) => (
        <tr key={index} className="animate-pulse">
          {columns.map((_, colIndex) => (
            <td key={colIndex} className="px-6 py-4 whitespace-nowrap">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
            </td>
          ))}
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </td>
        </tr>
      ))}
    </tbody>
  );

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-2">Error loading users</p>
          <p className="text-text-muted text-sm">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text mb-2">User Management</h1>
        <p className="text-text-muted">
          Total Users: {data?.totalCount || 0}
        </p>
      </div>

      {/* Table */}
      <div className="bg-surface rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-surface">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.field}
                    onClick={() => column.sortable && handleSort(column.field)}
                    className={`px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider
                      ${column.sortable ? 'cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-900 transition-colors' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {column.sortable && getSortIcon(column.field)}
                    </div>
                  </th>
                ))}
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            
            {/* Show skeleton while fetching, show data when available */}
            {isFetching ? (
              <TableSkeleton />
            ) : (
              <UsersTable
                users={sortedUsers}
                onUpgradeClick={handleUpgradeClick}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={handleSort}
              />
            )}
          </table>
        </div>
      </div>

      {/* Pagination Section */}
      {data && data.totalCount > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="flex items-center gap-3">
            <div className="text-sm text-text-muted">
              Showing {offset + 1} to {Math.min(offset + itemsPerPage, data.totalCount)} of {data.totalCount} users
            </div>
            
            {/* Limit Selector */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-text-muted">Show:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => handleLimitChange(Number(e.target.value))}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-md 
                         bg-background text-text text-sm focus:outline-none focus:ring-2 
                         focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                {limitOptions.map(limit => (
                  <option key={limit} value={limit}>
                    {limit}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Pagination Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1 || isFetching}
              className="p-2 rounded-md border border-gray-300 dark:border-gray-600 
                       text-text-muted hover:text-text hover:bg-gray-50 dark:hover:bg-gray-800
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {(() => {
                const pageNumbers = [];
                const maxVisible = 5;
                let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                
                if (endPage - startPage + 1 < maxVisible) {
                  startPage = Math.max(1, endPage - maxVisible + 1);
                }
                
                for (let i = startPage; i <= endPage; i++) {
                  pageNumbers.push(i);
                }
                
                return (
                  <>
                    {startPage > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentPage(1)}
                          disabled={isFetching}
                          className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 
                                   text-text-muted hover:text-text hover:bg-gray-50 dark:hover:bg-gray-800
                                   transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          1
                        </button>
                        {startPage > 2 && <span className="text-text-muted">...</span>}
                      </>
                    )}
                    
                    {pageNumbers.map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        disabled={isFetching}
                        className={`px-3 py-1 rounded-md border transition-colors text-sm
                          ${currentPage === page 
                            ? 'bg-primary-600 text-white border-primary-600 hover:bg-primary-700' 
                            : 'border-gray-300 dark:border-gray-600 text-text-muted hover:text-text hover:bg-gray-50 dark:hover:bg-gray-800'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {page}
                      </button>
                    ))}
                    
                    {endPage < totalPages && (
                      <>
                        {endPage < totalPages - 1 && <span className="text-text-muted">...</span>}
                        <button
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={isFetching}
                          className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 
                                   text-text-muted hover:text-text hover:bg-gray-50 dark:hover:bg-gray-800
                                   transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || !data.hasMore || isFetching}
              className="p-2 rounded-md border border-gray-300 dark:border-gray-600 
                       text-text-muted hover:text-text hover:bg-gray-50 dark:hover:bg-gray-800
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* No results */}
      {!isFetching && data && data.users.length === 0 && (
        <div className="text-center py-12">
          <p className="text-text-muted">No users found</p>
        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeRoleModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onUpgrade={handleUpgrade}
        isUpgrading={upgradeUserMutation.isPending}
      />
    </div>
  );
}
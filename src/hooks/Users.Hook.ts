import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '#/libs/ApiClient';
import type { UpgradeUserRequest, UsersListResponse } from '#/types/users.api';

export function useGetUsers(offset: number = 0, limit: number = 10) {
  return useQuery({
    queryKey: ['users', offset, limit],
    queryFn: async () => {
      const response = await apiClient.get<UsersListResponse>(
        `users?offset=${offset}&limit=${limit}`
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mock mutation for upgrading user role (no actual API call)
export function useUpgradeUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: UpgradeUserRequest) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Just return success without actual API call
      return {
        success: true,
        message: `User role would be upgraded to ${data.role}`,
        data: { userId: data.userId, newRole: data.role }
      };
    },
    onSuccess: (data, variables) => {
      toast.success('Role Upgrade', {
        description: `User would be upgraded to ${variables.role} (Demo mode)`,
        duration: 4000,
      });
      
      console.log('User upgrade (demo):', {
        userId: variables.userId,
        newRole: variables.role
      });
      
      // Invalidate users query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      toast.error('Upgrade Failed', {
        description: error.message || 'An unexpected error occurred.',
        duration: 5000,
      });
      console.error('Upgrade failed:', error);
    },
  });
}
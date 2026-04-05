import type { Role } from "#/context.tsx/AuthStore";

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  userRole: Role;
  createdAt: string;
  updatedAt: string;
  isOtpCodeSet: boolean;
  isTotpCodeSet: boolean;
}

export interface UsersListResponse {
  users: User[];
  totalCount: number;
  offset: number;
  limit: number;
  hasMore: boolean;
  usersFound: boolean;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  timestamp: string;
}

export interface UpgradeUserRequest {
  userId: string;
  role: string;
}
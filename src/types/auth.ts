export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  county: string;
  role: UserRole;
  createdAt: string;
  isVerified: boolean;
  lastLogin?: string;
  profileImage?: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  county: string;
  role: UserRole;
  password: string;
  confirmPassword: string;
}

export type UserRole = 'farmer' | 'researcher' | 'expert' | 'government' | 'other';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}


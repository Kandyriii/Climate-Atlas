import { User, RegisterData } from '../types/auth';
import databaseService, { DatabaseUser, UserRegistration, UserLogin } from './databaseService';

// In a real application, this would be your backend API endpoints
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export const authService = {
  // User login
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Use database service for authentication
      const result = await databaseService.loginUser({
        email: credentials.email,
        password: credentials.password
      });

      if (result.success && result.user && result.token) {
        // Store token and user in localStorage
        localStorage.setItem('authToken', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        
        return {
          success: true,
          message: result.message,
          user: result.user,
          token: result.token
        };
      } else {
        return {
          success: false,
          message: result.message || 'Login failed'
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed. Please try again.',
      };
    }
  },

  // User registration
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      // Use database service for registration
      const result = await databaseService.registerUser({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        county: userData.county,
        role: userData.role,
        password: userData.password
      });

      if (result.success) {
        return {
          success: true,
          message: result.message || 'Registration successful! Please login.',
          user: result.user
        };
      } else {
        return {
          success: false,
          message: result.message || 'Registration failed'
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Registration failed. Please try again.',
      };
    }
  },

  // User logout
  async logout(): Promise<void> {
    try {
      // Call logout endpoint to invalidate token on server
      const token = localStorage.getItem('authToken');
      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    return !!token;
  },

  // Get current user
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
      }
    }
    return null;
  },

  // Get auth token
  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  },

  // Refresh token
  async refreshToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return false;

      // Use database service to verify token
      const isValid = await databaseService.verifyToken(token);
      if (isValid) {
        return true;
      }
      
      // Token invalid, clear it
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  },

  // Verify token validity
  async verifyToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return false;

      // Use database service to verify token
      return await databaseService.verifyToken(token);
    } catch (error) {
      console.error('Token verification error:', error);
      return false;
    }
  },
};

// Mock authentication for development (remove in production)
export const mockAuthService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock validation
    if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
      const mockUser: User = {
        id: '1',
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@example.com',
        phone: '+254700000000',
        county: 'Nairobi',
        role: 'researcher',
        createdAt: new Date().toISOString(),
        isVerified: true,
      };

      const mockToken = 'mock-jwt-token-' + Date.now();

      return {
        success: true,
        message: 'Login successful',
        user: mockUser,
        token: mockToken,
      };
    }

    return {
      success: false,
      message: 'Invalid email or password',
    };
  },

  async register(userData: RegisterData): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock registration success
    const mockUser: User = {
      id: Date.now().toString(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      county: userData.county,
      role: userData.role,
      createdAt: new Date().toISOString(),
      isVerified: false,
    };

    return {
      success: true,
      message: 'Registration successful! Please check your email for verification.',
      user: mockUser,
    };
  },

  async logout(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        return null;
      }
    }
    return null;
  },

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  },

  async refreshToken(): Promise<boolean> {
    return true;
  },

  async verifyToken(): Promise<boolean> {
    return !!localStorage.getItem('authToken');
  },
};

// Export the appropriate service based on environment
export default import.meta.env.PROD ? authService : mockAuthService;

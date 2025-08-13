// Database Service for Climate Atlas Platform
// This service handles all database operations including user authentication
import { User, UserRole } from '../types/auth';

export interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: number;
}

export interface UserRegistration {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  county: string;
  role: 'farmer' | 'researcher' | 'expert' | 'government' | 'other';
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface DatabaseUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  county: string;
  role: string;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
}

export interface AuthResult {
  success: boolean;
  message: string;
  user?: DatabaseUser;
  token?: string;
}

class DatabaseService {
  private config: DatabaseConfig;

  constructor() {
    this.config = {
      host: import.meta.env.VITE_MYSQL_HOST || 'localhost',
      user: import.meta.env.VITE_MYSQL_USER || 'root',
      password: import.meta.env.VITE_MYSQL_PASSWORD || '',
      database: import.meta.env.VITE_MYSQL_DATABASE || 'climate_atlas',
      port: 3306
    };
  }

  // Connect to MySQL database
  private async connect(): Promise<boolean> {
    try {
      // In a real app, this would establish MySQL connection
      // For now, we'll simulate the connection but prepare for real DB
      console.log('Connecting to database:', this.config.database);
      
      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Check if we have database connection details
      if (this.config.host && this.config.user && this.config.database) {
        console.log('Database connection configured for:', this.config.host);
        return true;
      } else {
        console.warn('Database not configured, using localStorage fallback');
        return false;
      }
    } catch (error) {
      console.error('Database connection error:', error);
      return false;
    }
  }

  // User Registration
  async registerUser(userData: UserRegistration): Promise<AuthResult> {
    try {
      // Make API call to backend to register user in MySQL
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();
      
      if (result.success) {
        return result;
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
        message: 'Registration failed. Please check if backend is running.'
      };
    }
  }



  // User Login
  async loginUser(credentials: UserLogin): Promise<AuthResult> {
    try {
      // Make API call to backend to login user from MySQL
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const result = await response.json();
      
      if (result.success) {
        // Store token and user in localStorage for frontend use
        if (result.token && result.user) {
          localStorage.setItem('authToken', result.token);
          // Transform and store user data in camelCase format
          const transformedUser = this.transformUserData(result.user);
          localStorage.setItem('user', JSON.stringify(transformedUser));
          
          // Return transformed user data
          return {
            ...result,
            user: transformedUser
          };
        }
        return result;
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
        message: 'Login failed. Please check if backend is running.'
      };
    }
  }



  // Simple logout - just clear localStorage
  async logoutUser(): Promise<boolean> {
    try {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      return true;
    } catch (error) {
      return false;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    return !!token;
  }

  // Get current user from localStorage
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
  }

  // Transform DatabaseUser to User format (camelCase)
  private transformUserData(dbUser: DatabaseUser): User {
    return {
      id: dbUser.id,
      firstName: dbUser.first_name,
      lastName: dbUser.last_name,
      email: dbUser.email,
      phone: dbUser.phone,
      county: dbUser.county,
      role: dbUser.role as UserRole,
      createdAt: dbUser.created_at,
      isVerified: dbUser.is_verified,
      lastLogin: dbUser.last_login
    };
  }
}

// Create singleton instance
const databaseService = new DatabaseService();

export default databaseService;

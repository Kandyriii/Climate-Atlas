// Backend API Example for Climate Atlas Platform
// This shows how to implement real MySQL database connection
// Run this with: node backend_api_example.js

const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database configuration
const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'climate_atlas',
  port: process.env.MYSQL_PORT || 3306
};

// Create database connection pool
let dbPool;

async function initializeDatabase() {
  try {
    dbPool = mysql.createPool(dbConfig);
    
    // Test connection
    const connection = await dbPool.getConnection();
    console.log('✅ Database connected successfully!');
    connection.release();
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// Routes

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, county, role, password } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !county || !role || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Check if user already exists
    const [existingUsers] = await dbPool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Insert new user
    const [result] = await dbPool.execute(
      `INSERT INTO users (first_name, last_name, email, phone, county, role, password_hash, is_verified, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, FALSE, NOW())`,
      [firstName, lastName, email, phone, county, role, passwordHash]
    );
    
    // Get the created user
    const [newUser] = await dbPool.execute(
      'SELECT id, first_name, last_name, email, phone, county, role, is_verified, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    
    console.log('✅ User registered:', newUser[0].email);
    
    res.json({
      success: true,
      message: 'User registered successfully! Please login.',
      user: newUser[0]
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    // Find user by email
    const [users] = await dbPool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User not found. Please register first.'
      });
    }
    
    const user = users[0];
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    // Update last login
    await dbPool.execute(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Store session in database
    await dbPool.execute(
      'INSERT INTO user_sessions (user_id, token_hash, expires_at, is_active) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR), TRUE)',
      [user.id, token]
    );
    
    console.log('✅ User logged in:', user.email);
    
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
        county: user.county,
        role: user.role,
        is_verified: user.is_verified,
        created_at: user.created_at
      },
      token
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
});

// Verify JWT Token
app.get('/api/auth/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if session is still active
    const [sessions] = await dbPool.execute(
      'SELECT * FROM user_sessions WHERE user_id = ? AND token_hash = ? AND is_active = TRUE AND expires_at > NOW()',
      [decoded.userId, token]
    );
    
    if (sessions.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Token expired or invalid'
      });
    }
    
    res.json({
      success: true,
      message: 'Token valid',
      user: decoded
    });
    
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
});

// User Logout
app.post('/api/auth/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      // Invalidate session
      await dbPool.execute(
        'UPDATE user_sessions SET is_active = FALSE WHERE token_hash = ?',
        [token]
      );
    }
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Get User Profile
app.get('/api/users/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user profile
    const [users] = await dbPool.execute(
      'SELECT id, first_name, last_name, email, phone, county, role, is_verified, created_at, last_login FROM users WHERE id = ?',
      [decoded.userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: users[0]
    });
    
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
});

// Submit Climate Observation
app.post('/api/observations', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    const { observation_type, county, description, severity_level, confidence_level, evidence_type } = req.body;
    
    // Validate required fields
    if (!observation_type || !county || !description || !severity_level || !confidence_level || !evidence_type) {
      return res.status(400).json({
        success: false,
        message: 'All observation fields are required'
      });
    }
    
    // Insert observation
    const [result] = await dbPool.execute(
      `INSERT INTO climate_observations (user_id, observation_type, county, observation_date, description, severity_level, confidence_level, evidence_type, created_at) 
       VALUES (?, ?, ?, CURDATE(), ?, ?, ?, ?, NOW())`,
      [decoded.userId, observation_type, county, description, severity_level, confidence_level, evidence_type]
    );
    
    console.log('✅ Observation submitted by:', decoded.email);
    
    res.json({
      success: true,
      message: 'Observation submitted successfully',
      observation_id: result.insertId
    });
    
  } catch (error) {
    console.error('Observation submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit observation'
    });
  }
});

// Get Observations by County
app.get('/api/observations/county/:county', async (req, res) => {
  try {
    const { county } = req.params;
    
    const [observations] = await dbPool.execute(
      `SELECT co.*, u.first_name, u.last_name, u.role as user_role 
       FROM climate_observations co 
       JOIN users u ON co.user_id = u.id 
       WHERE co.county = ? 
       ORDER BY co.created_at DESC`,
      [county]
    );
    
    res.json({
      success: true,
      observations
    });
    
  } catch (error) {
    console.error('Get observations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get observations'
    });
  }
});

// Start server
async function startServer() {
  const dbConnected = await initializeDatabase();
  
  if (dbConnected) {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Database: ${dbConfig.database} on ${dbConfig.host}:${dbConfig.port}`);
      console.log(`🔐 JWT Secret: ${JWT_SECRET ? 'Configured' : 'Using default'}`);
    });
  } else {
    console.error('❌ Cannot start server without database connection');
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  if (dbPool) {
    await dbPool.end();
    console.log('✅ Database connections closed');
  }
  process.exit(0);
});

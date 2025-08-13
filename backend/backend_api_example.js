// Backend API for Climate Atlas Platform
// This handles user registration and authentication with MySQL

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3001;

// Database configuration
const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'climate_atlas',
  port: process.env.MYSQL_PORT || 3306
};

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// Create database connection pool
let dbPool;

// Initialize database connection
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

// Middleware
app.use(cors());
app.use(express.json());

// Health check route for testing
app.get('/api/health', (req, res) => {
  res.json({ status: "Backend is running" });
});

// User Registration route
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, county, role, password } = req.body;
    
    // Log the registration data to console
    console.log('📝 New user registration:');
    console.log('  First Name:', firstName);
    console.log('  Last Name:', lastName);
    console.log('  Email:', email);
    console.log('  Phone:', phone);
    console.log('  County:', county);
    console.log('  Role:', role);
    console.log('  Password:', password ? '[HIDDEN]' : 'undefined');
    
    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !county || !role || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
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
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Insert new user into MySQL database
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
    
    console.log('✅ User registered successfully in MySQL database:', email);
    
    res.json({
      success: true,
      message: 'User registered successfully! Please login.',
      user: newUser[0]
    });
    
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
 });

// User Login route
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Login attempt for:', email);
    
    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    // Find user by email in MySQL database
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
    
    console.log('✅ User logged in successfully:', email);
    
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
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
});



// Start server
async function startServer() {
  const dbConnected = await initializeDatabase();
  
  if (dbConnected) {
    app.listen(PORT, () => {
      console.log(`🚀 Backend server running on http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🔐 Registration: http://localhost:${PORT}/api/auth/register`);
      console.log(`🔑 Login: http://localhost:${PORT}/api/auth/login`);
      console.log(`✨ Ready to accept requests!`);
    });
  } else {
    console.error('❌ Cannot start server without database connection');
    process.exit(1);
  }
}

startServer();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down backend server...');
  if (dbPool) {
    await dbPool.end();
    console.log('✅ Database connections closed');
  }
  process.exit(0);
});

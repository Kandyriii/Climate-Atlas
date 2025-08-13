# Database Setup Guide for Climate Atlas Platform

## Prerequisites
- MySQL 8.0+ installed and running
- Node.js and npm installed

## Database Setup

### 1. Create Database
```sql
-- Run the database_schema.sql file in MySQL
mysql -u root -p < database_schema.sql
```

### 2. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
VITE_MYSQL_HOST=localhost
VITE_MYSQL_USER=root
VITE_MYSQL_PASSWORD=your_password_here
VITE_MYSQL_DATABASE=climate_atlas
VITE_MYSQL_PORT=3306

# API Configuration (for future backend integration)
VITE_API_URL=http://localhost:3001/api

# JWT Secret (for production)
VITE_JWT_SECRET=your_jwt_secret_here
```

### 3. Database Schema Features

The database includes:

#### Users Table
- Complete user management with password hashing
- Role-based access control (farmer, researcher, expert, government, other)
- County-based user organization
- Email verification system

#### Climate Observations
- User-submitted climate change observations
- Verification workflow system
- Evidence tracking and categorization

#### Observation Verifications
- Multi-user verification system
- Audit trail for all verification actions
- Competitive ranking system

#### User Sessions
- JWT token management
- Secure session handling
- Token expiration and refresh

#### Audit Log
- Complete system activity tracking
- User action history
- Security monitoring

### 4. Current Implementation

The system currently uses:
- **Local Storage Simulation**: For demo purposes, user data is stored in browser localStorage
- **Database Service**: Ready for MySQL integration
- **JWT Authentication**: Token-based security system
- **Form Validation**: Complete registration and login forms

### 5. Production Deployment

To deploy with real MySQL database:

1. **Update Database Service**: Replace localStorage operations with MySQL queries
2. **Add Password Hashing**: Use bcrypt for secure password storage
3. **Implement JWT Signing**: Use proper secret keys for token generation
4. **Add Connection Pooling**: For better database performance
5. **Security Headers**: Implement proper CORS and security measures

### 6. Demo Users

For testing, the system includes:
- **Demo User**: `demo@example.com` / `password`
- **Sample Data**: Pre-populated observations and verifications

### 7. API Endpoints (Future)

When backend is implemented, these endpoints will be available:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Token verification
- `GET /api/users/profile` - User profile
- `POST /api/observations` - Submit observations
- `POST /api/observations/:id/verify` - Verify observations

## Security Features

- Password hashing (bcrypt)
- JWT token authentication
- Role-based access control
- Audit logging
- Session management
- Input validation and sanitization

## Performance Optimizations

- Database indexing on frequently queried fields
- Connection pooling
- Query optimization
- Caching strategies

## Monitoring and Maintenance

- Regular database backups
- Performance monitoring
- Security audits
- User activity tracking


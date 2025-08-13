# Climate Atlas Authentication & Observations System

## Overview
The Climate Atlas platform now includes a comprehensive user authentication system and climate observations management with MySQL database integration. This system allows users to register, login, submit climate observations, and verify observations based on their role.

## Features

### 🔐 **Authentication System**
- **User Registration**: Complete registration form with role-based access
- **User Login**: Secure login with JWT token management
- **Role-Based Access**: Different user roles (Farmer, Researcher, Expert, Government, Other)
- **Password Security**: Secure password hashing and validation
- **Session Management**: JWT token-based authentication with refresh capabilities

### 📝 **Climate Observations**
- **Observation Submission**: Comprehensive form for climate data input
- **Multiple Categories**: Temperature, precipitation, vegetation, wildlife, water, soil
- **Evidence Support**: Visual, measurement, photograph, document evidence types
- **Severity & Confidence**: Multi-level classification system
- **County-Specific**: Location-based observation tracking

### ✅ **Verification System**
- **Expert Verification**: Climate experts can verify observations
- **Status Tracking**: Pending, verified, rejected, needs more info
- **Verification History**: Complete audit trail of verification actions
- **Role-Based Permissions**: Different verification capabilities per user role

## User Roles & Permissions

### 👨‍🌾 **Farmer**
- Submit climate observations
- View verified observations
- Access crop recommendations
- Basic platform features

### 🔬 **Researcher**
- All farmer permissions
- Submit detailed observations
- Access research data
- View verification status

### 🎯 **Climate Expert**
- All researcher permissions
- Verify observations
- Provide expert insights
- Access advanced analytics

### 🏛️ **Government Official**
- All expert permissions
- Access government-specific data
- Policy recommendations
- Administrative functions

### 🔧 **Other**
- Basic observation submission
- Limited platform access
- Custom role configuration

## Database Schema

### **Core Tables**
- `users` - User authentication and profile data
- `climate_observations` - Climate observation submissions
- `observation_verifications` - Verification history and actions
- `crop_insights` - Agricultural recommendations
- `weather_cache` - Weather data storage
- `user_sessions` - JWT token management
- `audit_log` - System activity tracking

### **Key Features**
- **UUID Primary Keys**: Secure, unique identifiers
- **Foreign Key Relationships**: Data integrity and referential integrity
- **JSON Data Storage**: Flexible evidence and metadata storage
- **Audit Trail**: Complete change tracking and logging
- **Performance Indexes**: Optimized query performance

## Installation & Setup

> **Important**: This project uses Vite, which requires environment variables to be prefixed with `VITE_` to be accessible in the browser.

### **Prerequisites**
- MySQL 8.0+
- Node.js 16+
- npm or yarn

### **Database Setup**
1. **Create Database**:
   ```sql
   CREATE DATABASE climate_atlas;
   USE climate_atlas;
   ```

2. **Run Schema**:
   ```bash
   mysql -u your_user -p climate_atlas < database_schema.sql
   ```

3. **Configure Connection**:
   Update environment variables with your MySQL credentials

### **Frontend Setup**
1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_MYSQL_HOST=localhost
   VITE_MYSQL_USER=your_user
   VITE_MYSQL_PASSWORD=your_password
   VITE_MYSQL_DATABASE=climate_atlas
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory with:
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_MYSQL_HOST=localhost
   VITE_MYSQL_USER=your_user
   VITE_MYSQL_PASSWORD=your_password
   VITE_MYSQL_DATABASE=climate_atlas
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

## API Endpoints

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh
- `GET /api/auth/verify` - Token verification

### **Observations**
- `GET /api/observations` - List observations
- `POST /api/observations` - Submit observation
- `GET /api/observations/:id` - Get observation details
- `PUT /api/observations/:id/verify` - Verify observation
- `GET /api/observations/county/:county` - County-specific observations

### **Users**
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/observations` - User's observations
- `GET /api/users/verifications` - User's verification history

## Security Features

### **Password Security**
- **bcrypt Hashing**: Industry-standard password hashing
- **Salt Generation**: Unique salt per password
- **Strength Validation**: Password complexity requirements

### **JWT Security**
- **Secure Tokens**: Signed JWT tokens with expiration
- **Refresh Tokens**: Automatic token renewal
- **Token Invalidation**: Secure logout and session management

### **Data Protection**
- **Input Validation**: Comprehensive form validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content sanitization
- **CSRF Protection**: Cross-site request forgery prevention

## Usage Examples

### **User Registration**
```typescript
const userData = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '+254700000000',
  county: 'Nairobi',
  role: 'farmer',
  password: 'securePassword123',
  confirmPassword: 'securePassword123'
};

const response = await authService.register(userData);
```

### **User Login**
```typescript
const credentials = {
  email: 'john@example.com',
  password: 'securePassword123'
};

const response = await authService.login(credentials);
```

### **Submit Observation**
```typescript
const observation = {
  observationType: 'temperature',
  county: 'Nairobi',
  observationDate: '2024-01-15',
  description: 'Significant temperature increase observed',
  severityLevel: 'medium',
  confidenceLevel: 'high',
  evidenceType: 'measurement'
};

const response = await observationService.submit(observation);
```

### **Verify Observation**
```typescript
const verification = {
  observationId: 'uuid-here',
  action: 'verify',
  notes: 'Data verified by climate expert'
};

const response = await verificationService.verify(verification);
```

## Development Features

### **Mock Authentication**
- **Development Mode**: Uses mock service for testing
- **Demo Account**: `demo@example.com` / `password`
- **Local Storage**: Simulates real authentication flow

### **Error Handling**
- **Comprehensive Error Messages**: User-friendly error display
- **Validation Feedback**: Real-time form validation
- **Network Error Handling**: Graceful fallback for API failures

### **State Management**
- **React Context**: Centralized authentication state
- **Redux-like Pattern**: Predictable state updates
- **Persistent Storage**: Local storage for user sessions

## Testing

### **Unit Tests**
```bash
npm run test
```

### **Integration Tests**
```bash
npm run test:integration
```

### **E2E Tests**
```bash
npm run test:e2e
```

## Deployment

### **Production Build**
```bash
npm run build
```

### **Environment Configuration**
- Set `NODE_ENV=production`
- Configure production database credentials
- Set up SSL certificates
- Configure reverse proxy (nginx/Apache)

### **Database Migration**
- Backup existing data
- Run schema updates
- Verify data integrity
- Monitor performance

## Monitoring & Maintenance

### **Database Performance**
- **Query Optimization**: Regular query analysis
- **Index Maintenance**: Monitor and update indexes
- **Connection Pooling**: Optimize database connections

### **Security Monitoring**
- **Access Logs**: Monitor authentication attempts
- **Audit Trail**: Track system changes
- **Security Updates**: Regular dependency updates

### **Backup & Recovery**
- **Automated Backups**: Daily database backups
- **Point-in-Time Recovery**: Transaction log backups
- **Disaster Recovery**: Multi-region backup strategy

## Troubleshooting

### **Common Issues**
1. **Environment Variables**: Ensure `.env` file exists and uses `VITE_` prefix
2. **Database Connection**: Check MySQL service and credentials
3. **Authentication Errors**: Verify JWT secret and expiration
4. **Form Validation**: Check required fields and data types
5. **Permission Errors**: Verify user role and access rights

### **Debug Mode**
```bash
DEBUG=* npm run dev
```

### **Log Analysis**
- Check browser console for frontend errors
- Review server logs for backend issues
- Monitor database slow query log

## Contributing

### **Code Standards**
- **TypeScript**: Strict type checking
- **ESLint**: Code quality enforcement
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks

### **Testing Requirements**
- **Coverage**: Minimum 80% test coverage
- **Integration Tests**: API endpoint testing
- **E2E Tests**: User workflow testing

## License
This project is licensed under the MIT License - see the LICENSE file for details.

## Support
For technical support or feature requests, please contact the development team or create an issue in the project repository.

---

**Note**: This authentication system is designed for production use with proper security measures. Always follow security best practices and regularly update dependencies for security patches.

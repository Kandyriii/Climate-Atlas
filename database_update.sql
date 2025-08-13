-- Database Update Script for Climate Atlas Platform
-- Run this script to update existing database structure
-- Make sure to backup your database before running this script

USE climate_atlas;

-- 1. Update users table structure
-- Add missing columns if they don't exist

-- Add phone column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'phone') = 0,
    'ALTER TABLE users ADD COLUMN phone VARCHAR(20) NOT NULL DEFAULT "+254000000000" AFTER email;',
    'SELECT "Phone column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add county column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'county') = 0,
    'ALTER TABLE users ADD COLUMN county VARCHAR(100) NOT NULL DEFAULT "Nairobi" AFTER phone;',
    'SELECT "County column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add role column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'role') = 0,
    'ALTER TABLE users ADD COLUMN role ENUM("farmer", "researcher", "expert", "government", "other") NOT NULL DEFAULT "farmer" AFTER county;',
    'SELECT "Role column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add is_verified column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'is_verified') = 0,
    'ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE AFTER role;',
    'SELECT "is_verified column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add verification_token column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'verification_token') = 0,
    'ALTER TABLE users ADD COLUMN verification_token VARCHAR(255) AFTER is_verified;',
    'SELECT "verification_token column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add reset_password_token column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'reset_password_token') = 0,
    'ALTER TABLE users ADD COLUMN reset_password_token VARCHAR(255) AFTER verification_token;',
    'SELECT "reset_password_token column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add reset_password_expires column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'reset_password_expires') = 0,
    'ALTER TABLE users ADD COLUMN reset_password_expires DATETIME AFTER reset_password_token;',
    'SELECT "reset_password_expires column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add profile_image_url column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'profile_image_url') = 0,
    'ALTER TABLE users ADD COLUMN profile_image_url VARCHAR(500) AFTER reset_password_expires;',
    'SELECT "profile_image_url column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add last_login column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'last_login') = 0,
    'ALTER TABLE users ADD COLUMN last_login DATETIME AFTER profile_image_url;',
    'SELECT "last_login column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add updated_at column if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND COLUMN_NAME = 'updated_at') = 0,
    'ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;',
    'SELECT "updated_at column already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Update column types and constraints if needed

-- Update phone column to ensure it's NOT NULL
ALTER TABLE users MODIFY COLUMN phone VARCHAR(20) NOT NULL;

-- Update county column to ensure it's NOT NULL
ALTER TABLE users MODIFY COLUMN county VARCHAR(100) NOT NULL;

-- Update role column to ensure it has the correct ENUM values
ALTER TABLE users MODIFY COLUMN role ENUM('farmer', 'researcher', 'expert', 'government', 'other') NOT NULL DEFAULT 'farmer';

-- 3. Add indexes if they don't exist

-- Add email index if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND INDEX_NAME = 'idx_email') = 0,
    'CREATE INDEX idx_email ON users(email);',
    'SELECT "Email index already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add county index if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND INDEX_NAME = 'idx_county') = 0,
    'CREATE INDEX idx_county ON users(county);',
    'SELECT "County index already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add role index if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND INDEX_NAME = 'idx_role') = 0,
    'CREATE INDEX idx_role ON users(role);',
    'SELECT "Role index already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add created_at index if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_SCHEMA = 'climate_atlas' 
     AND TABLE_NAME = 'users' 
     AND INDEX_NAME = 'idx_created_at') = 0,
    'CREATE INDEX idx_created_at ON users(created_at);',
    'SELECT "Created_at index already exists" AS message;'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 4. Update existing data if needed

-- Set default values for existing records
UPDATE users SET phone = '+254000000000' WHERE phone IS NULL OR phone = '';
UPDATE users SET county = 'Nairobi' WHERE county IS NULL OR county = '';
UPDATE users SET role = 'farmer' WHERE role IS NULL OR role = '';
UPDATE users SET is_verified = FALSE WHERE is_verified IS NULL;

-- 5. Verify the table structure

-- Show the final table structure
DESCRIBE users;

-- Show all indexes
SHOW INDEX FROM users;

-- Count total users
SELECT COUNT(*) AS total_users FROM users;

-- Show sample user data
SELECT id, first_name, last_name, email, phone, county, role, is_verified, created_at 
FROM users 
LIMIT 5;

-- 6. Create additional tables if they don't exist

-- Create climate_observations table if it doesn't exist
CREATE TABLE IF NOT EXISTS climate_observations (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    observation_type ENUM('temperature', 'precipitation', 'vegetation', 'wildlife', 'water', 'soil', 'other') NOT NULL,
    county VARCHAR(100) NOT NULL,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    observation_date DATE NOT NULL,
    description TEXT NOT NULL,
    severity_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    confidence_level ENUM('low', 'medium', 'high', 'very-high') NOT NULL,
    evidence_type ENUM('visual', 'measurement', 'photograph', 'document', 'other') NOT NULL,
    evidence_urls JSON,
    status ENUM('pending', 'verified', 'rejected', 'needs_info') DEFAULT 'pending',
    verified_by VARCHAR(36),
    verified_at DATETIME,
    verification_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_observation_type (observation_type),
    INDEX idx_county (county),
    INDEX idx_observation_date (observation_date),
    INDEX idx_status (status),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);

-- Create observation_verifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS observation_verifications (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    observation_id VARCHAR(36) NOT NULL,
    verifier_id VARCHAR(36) NOT NULL,
    action ENUM('verify', 'reject', 'request_info') NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_observation_id (observation_id),
    INDEX idx_verifier_id (verifier_id),
    INDEX idx_created_at (created_at)
);

-- Create user_sessions table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_token_hash (token_hash),
    INDEX idx_expires_at (expires_at),
    INDEX idx_is_active (is_active)
);

-- Create audit_log table if it doesn't exist
CREATE TABLE IF NOT EXISTS audit_log (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id VARCHAR(36),
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at)
);

-- 7. Final verification

-- Show all tables
SHOW TABLES;

-- Show table counts
SELECT 
    'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 
    'climate_observations' AS table_name, COUNT(*) AS record_count FROM climate_observations
UNION ALL
SELECT 
    'observation_verifications' AS table_name, COUNT(*) AS record_count FROM observation_verifications
UNION ALL
SELECT 
    'user_sessions' AS table_name, COUNT(*) AS record_count FROM user_sessions
UNION ALL
SELECT 
    'audit_log' AS table_name, COUNT(*) AS record_count FROM audit_log;

-- Success message
SELECT 'Database update completed successfully!' AS status;


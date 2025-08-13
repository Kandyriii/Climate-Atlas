-- Climate Atlas Platform Database Schema
-- MySQL 8.0+ compatible

-- Create database
CREATE DATABASE IF NOT EXISTS climate_atlas;
USE climate_atlas;

-- Users table for authentication
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    county VARCHAR(100) NOT NULL,
    role ENUM('farmer', 'researcher', 'expert', 'government', 'other') NOT NULL DEFAULT 'farmer',
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_password_token VARCHAR(255),
    reset_password_expires DATETIME,
    profile_image_url VARCHAR(500),
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_county (county),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
);

-- Climate observations table
CREATE TABLE climate_observations (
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
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_observation_type (observation_type),
    INDEX idx_county (county),
    INDEX idx_observation_date (observation_date),
    INDEX idx_status (status),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);

-- Observation verification history
CREATE TABLE observation_verifications (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    observation_id VARCHAR(36) NOT NULL,
    verifier_id VARCHAR(36) NOT NULL,
    action ENUM('verify', 'reject', 'request_info') NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (observation_id) REFERENCES climate_observations(id) ON DELETE CASCADE,
    FOREIGN KEY (verifier_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_observation_id (observation_id),
    INDEX idx_verifier_id (verifier_id),
    INDEX idx_created_at (created_at)
);

-- Weather data cache
CREATE TABLE weather_cache (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    county VARCHAR(100) NOT NULL,
    weather_data JSON NOT NULL,
    forecast_data JSON,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_county (county),
    INDEX idx_last_updated (last_updated)
);

-- Crop insights and recommendations
CREATE TABLE crop_insights (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    crop_name VARCHAR(100) NOT NULL,
    insight_text TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    relevance TEXT,
    county_specific BOOLEAN DEFAULT FALSE,
    applicable_counties JSON,
    created_by VARCHAR(36),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_crop_name (crop_name),
    INDEX idx_category (category),
    INDEX idx_county_specific (county_specific),
    INDEX idx_is_active (is_active)
);

-- User sessions for JWT token management
CREATE TABLE user_sessions (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_user_id (user_id),
    INDEX idx_token_hash (token_hash),
    INDEX idx_expires_at (expires_at),
    INDEX idx_is_active (is_active)
);

-- Audit log for system activities
CREATE TABLE audit_log (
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
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at)
);

-- Insert sample data for testing

-- Sample users
INSERT INTO users (id, first_name, last_name, email, phone, county, role, password_hash, is_verified) VALUES
('1', 'Demo', 'User', 'demo@example.com', '+254700000000', 'Nairobi', 'researcher', '$2b$10$hashedpassword', TRUE),
('2', 'John', 'Farmer', 'john@example.com', '+254711111111', 'Kisumu', 'farmer', '$2b$10$hashedpassword', TRUE),
('3', 'Dr. Sarah', 'Expert', 'sarah@example.com', '+254722222222', 'Nakuru', 'expert', '$2b$10$hashedpassword', TRUE);

-- Sample crop insights
INSERT INTO crop_insights (crop_name, insight_text, category, relevance, county_specific, applicable_counties) VALUES
('Maize', 'Plant maize when soil temperature reaches 10°C. Early planting (March-April) reduces risk of drought stress.', 'planting', 'High rainfall areas (1000-1500mm annually)', FALSE, NULL),
('Coffee', 'Coffee requires 1500-2000mm annual rainfall. Prune annually for better yield and disease control.', 'planting', 'High altitude areas (1400-2000m)', FALSE, NULL),
('Tomatoes', 'Use drip irrigation to prevent fungal diseases. Stake plants for better air circulation.', 'irrigation', 'Medium altitude areas (1000-1800m)', FALSE, NULL);

-- Sample climate observations
INSERT INTO climate_observations (id, user_id, observation_type, county, observation_date, description, severity_level, confidence_level, evidence_type) VALUES
('1', '2', 'temperature', 'Kisumu', '2024-01-15', 'Observed significant increase in average daily temperatures over the past month. Local farmers report earlier flowering of crops, suggesting climate change impact.', 'medium', 'high', 'visual'),
('2', '1', 'precipitation', 'Nairobi', '2024-01-14', 'Unusual rainfall pattern observed - heavy downpours followed by extended dry periods. This pattern is affecting crop growth cycles and soil moisture retention.', 'high', 'very-high', 'measurement');

-- Create views for common queries

-- View for verified observations
CREATE VIEW verified_observations AS
SELECT 
    co.*,
    u.first_name,
    u.last_name,
    u.role as user_role,
    uv.first_name as verifier_first_name,
    uv.last_name as verifier_last_name
FROM climate_observations co
JOIN users u ON co.user_id = u.id
LEFT JOIN users uv ON co.verified_by = uv.id
WHERE co.status = 'verified';

-- View for pending verifications
CREATE VIEW pending_verifications AS
SELECT 
    co.*,
    u.first_name,
    u.last_name,
    u.role as user_role,
    u.county as user_county
FROM climate_observations co
JOIN users u ON co.user_id = u.id
WHERE co.status = 'pending';

-- Stored procedures

-- Procedure to get observations by county
DELIMITER //
CREATE PROCEDURE GetObservationsByCounty(IN county_name VARCHAR(100))
BEGIN
    SELECT 
        co.*,
        u.first_name,
        u.last_name,
        u.role as user_role
    FROM climate_observations co
    JOIN users u ON co.user_id = u.id
    WHERE co.county = county_name
    ORDER BY co.created_at DESC;
END //
DELIMITER ;

-- Procedure to verify observation
DELIMITER //
CREATE PROCEDURE VerifyObservation(
    IN observation_id VARCHAR(36),
    IN verifier_id VARCHAR(36),
    IN action_type ENUM('verify', 'reject', 'request_info'),
    IN notes TEXT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Update observation status
    UPDATE climate_observations 
    SET 
        status = CASE 
            WHEN action_type = 'verify' THEN 'verified'
            WHEN action_type = 'reject' THEN 'rejected'
            WHEN action_type = 'request_info' THEN 'needs_info'
        END,
        verified_by = CASE 
            WHEN action_type = 'verify' THEN verifier_id
            ELSE verified_by
        END,
        verified_at = CASE 
            WHEN action_type = 'verify' THEN NOW()
            ELSE verified_at
        END,
        verification_notes = notes
    WHERE id = observation_id;
    
    -- Insert verification record
    INSERT INTO observation_verifications (observation_id, verifier_id, action, notes)
    VALUES (observation_id, verifier_id, action_type, notes);
    
    COMMIT;
END //
DELIMITER ;

-- Triggers

-- Trigger to update observation updated_at
DELIMITER //
CREATE TRIGGER update_observation_timestamp
BEFORE UPDATE ON climate_observations
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;

-- Trigger to log user changes
DELIMITER //
CREATE TRIGGER log_user_changes
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        NEW.id,
        'UPDATE',
        'users',
        NEW.id,
        JSON_OBJECT(
            'first_name', OLD.first_name,
            'last_name', OLD.last_name,
            'email', OLD.email,
            'role', OLD.role
        ),
        JSON_OBJECT(
            'first_name', NEW.first_name,
            'last_name', NEW.last_name,
            'email', NEW.email,
            'role', NEW.role
        )
    );
END //
DELIMITER ;

-- Create indexes for better performance
CREATE INDEX idx_observations_composite ON climate_observations(county, observation_type, status);
CREATE INDEX idx_users_composite ON users(email, role, county);
CREATE INDEX idx_verifications_composite ON observation_verifications(observation_id, verifier_id, action);

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON climate_atlas.* TO 'your_app_user'@'localhost';
-- FLUSH PRIVILEGES;


-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 12, 2025 at 08:24 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `climate_atlas`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `GetObservationsByCounty` (IN `county_name` VARCHAR(100))   BEGIN
    SELECT 
        co.*,
        u.first_name,
        u.last_name,
        u.role as user_role
    FROM climate_observations co
    JOIN users u ON co.user_id = u.id
    WHERE co.county = county_name
    ORDER BY co.created_at DESC;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `VerifyObservation` (IN `observation_id` VARCHAR(36), IN `verifier_id` VARCHAR(36), IN `action_type` ENUM('verify','reject','request_info'), IN `notes` TEXT)   BEGIN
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
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `audit_log`
--

CREATE TABLE `audit_log` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `user_id` varchar(36) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `table_name` varchar(100) DEFAULT NULL,
  `record_id` varchar(36) DEFAULT NULL,
  `old_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`old_values`)),
  `new_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`new_values`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `audit_log`
--

INSERT INTO `audit_log` (`id`, `user_id`, `action`, `table_name`, `record_id`, `old_values`, `new_values`, `ip_address`, `user_agent`, `created_at`) VALUES
('89f504da-776a-11f0-aa22-00ff0aa401cd', '780858e2-776a-11f0-aa22-00ff0aa401cd', 'UPDATE', 'users', '780858e2-776a-11f0-aa22-00ff0aa401cd', '{\"first_name\": \"Alex\", \"last_name\": \"Njoroge\", \"email\": \"njorogealex49@gmail.com\", \"role\": \"farmer\"}', '{\"first_name\": \"Alex\", \"last_name\": \"Njoroge\", \"email\": \"njorogealex49@gmail.com\", \"role\": \"farmer\"}', NULL, NULL, '2025-08-12 10:53:11'),
('8ef905c8-7770-11f0-aa22-00ff0aa401cd', '6c688934-7770-11f0-aa22-00ff0aa401cd', 'UPDATE', 'users', '6c688934-7770-11f0-aa22-00ff0aa401cd', '{\"first_name\": \"paul\", \"last_name\": \"omodni\", \"email\": \"paul@gmail.com\", \"role\": \"researcher\"}', '{\"first_name\": \"paul\", \"last_name\": \"omodni\", \"email\": \"paul@gmail.com\", \"role\": \"researcher\"}', NULL, NULL, '2025-08-12 11:36:16'),
('fe0d019c-776a-11f0-aa22-00ff0aa401cd', '780858e2-776a-11f0-aa22-00ff0aa401cd', 'UPDATE', 'users', '780858e2-776a-11f0-aa22-00ff0aa401cd', '{\"first_name\": \"Alex\", \"last_name\": \"Njoroge\", \"email\": \"njorogealex49@gmail.com\", \"role\": \"farmer\"}', '{\"first_name\": \"Alex\", \"last_name\": \"Njoroge\", \"email\": \"njorogealex49@gmail.com\", \"role\": \"farmer\"}', NULL, NULL, '2025-08-12 10:56:26');

-- --------------------------------------------------------

--
-- Table structure for table `climate_observations`
--

CREATE TABLE `climate_observations` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `user_id` varchar(36) NOT NULL,
  `observation_type` enum('temperature','precipitation','vegetation','wildlife','water','soil','other') NOT NULL,
  `county` varchar(100) NOT NULL,
  `location_lat` decimal(10,8) DEFAULT NULL,
  `location_lng` decimal(11,8) DEFAULT NULL,
  `observation_date` date NOT NULL,
  `description` text NOT NULL,
  `severity_level` enum('low','medium','high','critical') NOT NULL,
  `confidence_level` enum('low','medium','high','very-high') NOT NULL,
  `evidence_type` enum('visual','measurement','photograph','document','other') NOT NULL,
  `evidence_urls` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`evidence_urls`)),
  `status` enum('pending','verified','rejected','needs_info') DEFAULT 'pending',
  `verified_by` varchar(36) DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `verification_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `climate_observations`
--

INSERT INTO `climate_observations` (`id`, `user_id`, `observation_type`, `county`, `location_lat`, `location_lng`, `observation_date`, `description`, `severity_level`, `confidence_level`, `evidence_type`, `evidence_urls`, `status`, `verified_by`, `verified_at`, `verification_notes`, `created_at`, `updated_at`) VALUES
('1', '2', 'temperature', 'Kisumu', NULL, NULL, '2024-01-15', 'Observed significant increase in average daily temperatures over the past month. Local farmers report earlier flowering of crops, suggesting climate change impact.', 'medium', 'high', 'visual', NULL, 'pending', NULL, NULL, NULL, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('2', '1', 'precipitation', 'Nairobi', NULL, NULL, '2024-01-14', 'Unusual rainfall pattern observed - heavy downpours followed by extended dry periods. This pattern is affecting crop growth cycles and soil moisture retention.', 'high', 'very-high', 'measurement', NULL, 'pending', NULL, NULL, NULL, '2025-08-12 09:31:50', '2025-08-12 09:31:50');

--
-- Triggers `climate_observations`
--
DELIMITER $$
CREATE TRIGGER `update_observation_timestamp` BEFORE UPDATE ON `climate_observations` FOR EACH ROW BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `crop_insights`
--

CREATE TABLE `crop_insights` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `crop_name` varchar(100) NOT NULL,
  `insight_text` text NOT NULL,
  `category` varchar(100) NOT NULL,
  `relevance` text DEFAULT NULL,
  `county_specific` tinyint(1) DEFAULT 0,
  `applicable_counties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`applicable_counties`)),
  `created_by` varchar(36) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `crop_insights`
--

INSERT INTO `crop_insights` (`id`, `crop_name`, `insight_text`, `category`, `relevance`, `county_specific`, `applicable_counties`, `created_by`, `is_active`, `created_at`, `updated_at`) VALUES
('2cb97044-775f-11f0-aa22-00ff0aa401cd', 'Maize', 'Plant maize when soil temperature reaches 10°C. Early planting (March-April) reduces risk of drought stress.', 'planting', 'High rainfall areas (1000-1500mm annually)', 0, NULL, NULL, 1, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('2cb986c1-775f-11f0-aa22-00ff0aa401cd', 'Coffee', 'Coffee requires 1500-2000mm annual rainfall. Prune annually for better yield and disease control.', 'planting', 'High altitude areas (1400-2000m)', 0, NULL, NULL, 1, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('2cb98940-775f-11f0-aa22-00ff0aa401cd', 'Tomatoes', 'Use drip irrigation to prevent fungal diseases. Stake plants for better air circulation.', 'irrigation', 'Medium altitude areas (1000-1800m)', 0, NULL, NULL, 1, '2025-08-12 09:31:50', '2025-08-12 09:31:50');

-- --------------------------------------------------------

--
-- Table structure for table `observation_verifications`
--

CREATE TABLE `observation_verifications` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `observation_id` varchar(36) NOT NULL,
  `verifier_id` varchar(36) NOT NULL,
  `action` enum('verify','reject','request_info') NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `pending_verifications`
-- (See below for the actual view)
--
CREATE TABLE `pending_verifications` (
`id` varchar(36)
,`user_id` varchar(36)
,`observation_type` enum('temperature','precipitation','vegetation','wildlife','water','soil','other')
,`county` varchar(100)
,`location_lat` decimal(10,8)
,`location_lng` decimal(11,8)
,`observation_date` date
,`description` text
,`severity_level` enum('low','medium','high','critical')
,`confidence_level` enum('low','medium','high','very-high')
,`evidence_type` enum('visual','measurement','photograph','document','other')
,`evidence_urls` longtext
,`status` enum('pending','verified','rejected','needs_info')
,`verified_by` varchar(36)
,`verified_at` datetime
,`verification_notes` text
,`created_at` timestamp
,`updated_at` timestamp
,`first_name` varchar(100)
,`last_name` varchar(100)
,`user_role` enum('farmer','researcher','expert','government','other')
,`user_county` varchar(100)
);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `county` varchar(100) NOT NULL,
  `role` enum('farmer','researcher','expert','government','other') NOT NULL DEFAULT 'farmer',
  `password_hash` varchar(255) NOT NULL,
  `is_verified` tinyint(1) DEFAULT 0,
  `verification_token` varchar(255) DEFAULT NULL,
  `reset_password_token` varchar(255) DEFAULT NULL,
  `reset_password_expires` datetime DEFAULT NULL,
  `profile_image_url` varchar(500) DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `first_name`, `last_name`, `email`, `phone`, `county`, `role`, `password_hash`, `is_verified`, `verification_token`, `reset_password_token`, `reset_password_expires`, `profile_image_url`, `last_login`, `created_at`, `updated_at`) VALUES
('1', 'Demo', 'User', 'demo@example.com', '+254700000000', 'Nairobi', 'researcher', '$2b$10$hashedpassword', 1, NULL, NULL, NULL, NULL, NULL, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('2', 'John', 'Farmer', 'john@example.com', '+254711111111', 'Kisumu', 'farmer', '$2b$10$hashedpassword', 1, NULL, NULL, NULL, NULL, NULL, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('3', 'Dr. Sarah', 'Expert', 'sarah@example.com', '+254722222222', 'Nakuru', 'expert', '$2b$10$hashedpassword', 1, NULL, NULL, NULL, NULL, NULL, '2025-08-12 09:31:50', '2025-08-12 09:31:50'),
('6c688934-7770-11f0-aa22-00ff0aa401cd', 'paul', 'omodni', 'paul@gmail.com', '0712345678', 'Machakos', 'researcher', '$2b$10$rY9X68cmLkelLVsusRU/RehZEDHXbCihhAg2FKw5.4V9x628Ix2SO', 0, NULL, NULL, NULL, NULL, '2025-08-12 14:36:16', '2025-08-12 11:35:18', '2025-08-12 11:36:16'),
('776d2078-77a9-11f0-b289-00ff0aa401cd', 'Regiser', 'los', 'lost@gmail.com', '0712456789', 'Machakos', 'researcher', '$2b$10$fZkXnaI2u.523i7Ol7OrAOWapdgoREHy4TosE6xYM4QrKBX8Sja2G', 0, NULL, NULL, NULL, NULL, NULL, '2025-08-12 18:23:38', '2025-08-12 18:23:38'),
('780858e2-776a-11f0-aa22-00ff0aa401cd', 'Alex', 'Njoroge', 'njorogealex49@gmail.com', '+254714950434', 'Nairobi', 'farmer', '$2b$10$elZIhAgXKwFh1I4AUQfe/OOrC5wdE4ElBYWlmRNGB6MoBQRTVGGhm', 0, NULL, NULL, NULL, NULL, '2025-08-12 13:56:26', '2025-08-12 10:52:41', '2025-08-12 10:56:26');

--
-- Triggers `users`
--
DELIMITER $$
CREATE TRIGGER `log_user_changes` AFTER UPDATE ON `users` FOR EACH ROW BEGIN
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
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `user_sessions`
--

CREATE TABLE `user_sessions` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `user_id` varchar(36) NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `verified_observations`
-- (See below for the actual view)
--
CREATE TABLE `verified_observations` (
`id` varchar(36)
,`user_id` varchar(36)
,`observation_type` enum('temperature','precipitation','vegetation','wildlife','water','soil','other')
,`county` varchar(100)
,`location_lat` decimal(10,8)
,`location_lng` decimal(11,8)
,`observation_date` date
,`description` text
,`severity_level` enum('low','medium','high','critical')
,`confidence_level` enum('low','medium','high','very-high')
,`evidence_type` enum('visual','measurement','photograph','document','other')
,`evidence_urls` longtext
,`status` enum('pending','verified','rejected','needs_info')
,`verified_by` varchar(36)
,`verified_at` datetime
,`verification_notes` text
,`created_at` timestamp
,`updated_at` timestamp
,`first_name` varchar(100)
,`last_name` varchar(100)
,`user_role` enum('farmer','researcher','expert','government','other')
,`verifier_first_name` varchar(100)
,`verifier_last_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Table structure for table `weather_cache`
--

CREATE TABLE `weather_cache` (
  `id` varchar(36) NOT NULL DEFAULT uuid(),
  `county` varchar(100) NOT NULL,
  `weather_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`weather_data`)),
  `forecast_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`forecast_data`)),
  `last_updated` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure for view `pending_verifications`
--
DROP TABLE IF EXISTS `pending_verifications`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `pending_verifications`  AS SELECT `co`.`id` AS `id`, `co`.`user_id` AS `user_id`, `co`.`observation_type` AS `observation_type`, `co`.`county` AS `county`, `co`.`location_lat` AS `location_lat`, `co`.`location_lng` AS `location_lng`, `co`.`observation_date` AS `observation_date`, `co`.`description` AS `description`, `co`.`severity_level` AS `severity_level`, `co`.`confidence_level` AS `confidence_level`, `co`.`evidence_type` AS `evidence_type`, `co`.`evidence_urls` AS `evidence_urls`, `co`.`status` AS `status`, `co`.`verified_by` AS `verified_by`, `co`.`verified_at` AS `verified_at`, `co`.`verification_notes` AS `verification_notes`, `co`.`created_at` AS `created_at`, `co`.`updated_at` AS `updated_at`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`role` AS `user_role`, `u`.`county` AS `user_county` FROM (`climate_observations` `co` join `users` `u` on(`co`.`user_id` = `u`.`id`)) WHERE `co`.`status` = 'pending' ;

-- --------------------------------------------------------

--
-- Structure for view `verified_observations`
--
DROP TABLE IF EXISTS `verified_observations`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `verified_observations`  AS SELECT `co`.`id` AS `id`, `co`.`user_id` AS `user_id`, `co`.`observation_type` AS `observation_type`, `co`.`county` AS `county`, `co`.`location_lat` AS `location_lat`, `co`.`location_lng` AS `location_lng`, `co`.`observation_date` AS `observation_date`, `co`.`description` AS `description`, `co`.`severity_level` AS `severity_level`, `co`.`confidence_level` AS `confidence_level`, `co`.`evidence_type` AS `evidence_type`, `co`.`evidence_urls` AS `evidence_urls`, `co`.`status` AS `status`, `co`.`verified_by` AS `verified_by`, `co`.`verified_at` AS `verified_at`, `co`.`verification_notes` AS `verification_notes`, `co`.`created_at` AS `created_at`, `co`.`updated_at` AS `updated_at`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`role` AS `user_role`, `uv`.`first_name` AS `verifier_first_name`, `uv`.`last_name` AS `verifier_last_name` FROM ((`climate_observations` `co` join `users` `u` on(`co`.`user_id` = `u`.`id`)) left join `users` `uv` on(`co`.`verified_by` = `uv`.`id`)) WHERE `co`.`status` = 'verified' ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_table_name` (`table_name`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `climate_observations`
--
ALTER TABLE `climate_observations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `verified_by` (`verified_by`),
  ADD KEY `idx_observation_type` (`observation_type`),
  ADD KEY `idx_county` (`county`),
  ADD KEY `idx_observation_date` (`observation_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_observations_composite` (`county`,`observation_type`,`status`);

--
-- Indexes for table `crop_insights`
--
ALTER TABLE `crop_insights`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_crop_name` (`crop_name`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_county_specific` (`county_specific`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `observation_verifications`
--
ALTER TABLE `observation_verifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_observation_id` (`observation_id`),
  ADD KEY `idx_verifier_id` (`verifier_id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_verifications_composite` (`observation_id`,`verifier_id`,`action`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_county` (`county`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_users_composite` (`email`,`role`,`county`);

--
-- Indexes for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_token_hash` (`token_hash`),
  ADD KEY `idx_expires_at` (`expires_at`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `weather_cache`
--
ALTER TABLE `weather_cache`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_county` (`county`),
  ADD KEY `idx_last_updated` (`last_updated`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD CONSTRAINT `audit_log_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `climate_observations`
--
ALTER TABLE `climate_observations`
  ADD CONSTRAINT `climate_observations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `climate_observations_ibfk_2` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `crop_insights`
--
ALTER TABLE `crop_insights`
  ADD CONSTRAINT `crop_insights_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `observation_verifications`
--
ALTER TABLE `observation_verifications`
  ADD CONSTRAINT `observation_verifications_ibfk_1` FOREIGN KEY (`observation_id`) REFERENCES `climate_observations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `observation_verifications_ibfk_2` FOREIGN KEY (`verifier_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

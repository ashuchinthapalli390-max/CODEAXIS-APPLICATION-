-- ==========================================
-- CODEXA / CODEAXIS APPLICATION PORTAL SCHEMA
-- Target Database: MySQL v5.7 / v8.0+
-- Description: Core schema describing candidate screening telemetry, multi-part scoring, 
--              demographic directories, administrative status hooks, and full audit logs.
-- ==========================================

CREATE DATABASE IF NOT EXISTS codeaxis_ledger DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci;
USE codeaxis_ledger;

-- -------------------------------------------------------------
-- Table Structure: applications
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `applications` (
  `id` VARCHAR(100) NOT NULL,
  `reference_id` VARCHAR(100) NOT NULL UNIQUE,
  `full_name` VARCHAR(255) NOT NULL,
  `date_of_birth` VARCHAR(50) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(100) NOT NULL,
  `whatsapp_number` VARCHAR(100) NULL,
  `discord_username` VARCHAR(100) NULL,
  `city_state` VARCHAR(255) NOT NULL,
  
  -- Academic Credentials
  `college_name` VARCHAR(255) NOT NULL,
  `course` VARCHAR(255) NOT NULL,
  `branch` VARCHAR(255) NOT NULL,
  `academic_year` VARCHAR(100) NOT NULL,
  `semester` VARCHAR(100) NOT NULL,
  `roll_number` VARCHAR(100) NOT NULL,
  
  -- Online Presence Links (Optional/Nullable)
  `github_link` VARCHAR(500) NULL,
  `portfolio_link` VARCHAR(500) NULL,
  `linkedin_link` VARCHAR(500) NULL,
  
  -- Telemetry and Logistics Diagnostic Matrix
  `coding_level` VARCHAR(100) NOT NULL,
  `device_status` VARCHAR(100) NOT NULL,
  `daily_availability` VARCHAR(100) NOT NULL,
  `module_readiness` VARCHAR(100) NOT NULL,
  `project_experience` VARCHAR(100) NOT NULL,
  
  -- Text Responses (Long Form Essays)
  `future_build_goal` TEXT NOT NULL,
  `join_reason` TEXT NOT NULL,
  `selection_reason` TEXT NOT NULL,
  
  -- Structured Response Objects (Parsed/serialized as JSON strings)
  `mindset_answers` TEXT NOT NULL,
  `coding_awareness_answers` TEXT NOT NULL,
  `written_answers` TEXT NOT NULL,
  `agreements` TEXT NOT NULL,
  
  -- Computational Metrics and Analytics Scoring Profile
  `total_score` INT NOT NULL DEFAULT 0,
  `mindset_score` INT NOT NULL DEFAULT 0,
  `coding_awareness_score` INT NOT NULL DEFAULT 0,
  `profile_completion_score` INT NOT NULL DEFAULT 0,
  `written_quality_score` INT NOT NULL DEFAULT 0,
  
  -- Human & Automatic Disposition Hook
  `auto_status` VARCHAR(50) NOT NULL,
  `manual_status` VARCHAR(50) NULL,
  `admin_notes` TEXT NULL,
  
  -- Security checks (Spam & Duplicate Screening Metrics)
  `duplicate_warning` TINYINT(1) NOT NULL DEFAULT 0,
  `duplicate_reason` VARCHAR(255) NULL,
  
  -- Audit Timestamps
  `created_at` VARCHAR(100) NOT NULL,
  `updated_at` VARCHAR(100) NOT NULL,
  
  PRIMARY KEY (`id`),
  -- Speed optimization indexes on critical search and filter nodes
  INDEX `idx_applications_email` (`email`),
  INDEX `idx_applications_phone` (`phone_number`),
  INDEX `idx_applications_roll` (`roll_number`),
  INDEX `idx_applications_auto_status` (`auto_status`),
  INDEX `idx_applications_manual_status` (`manual_status`),
  INDEX `idx_applications_total_score` (`total_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 DEFAULT COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- Table Structure: audit_logs
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` VARCHAR(100) NOT NULL,
  `application_id` VARCHAR(100) NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `old_value` TEXT NULL,
  `new_value` TEXT NULL,
  `created_at` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_audit_logs_app_id` (`application_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 DEFAULT COLLATE=utf8mb4_unicode_ci;

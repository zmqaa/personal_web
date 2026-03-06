-- 1. Create Database if missing
CREATE DATABASE IF NOT EXISTS personal_web;
USE personal_web;

-- 2. Drop all tables to reset
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS activity;
DROP TABLE IF EXISTS watch_history;
DROP TABLE IF EXISTS recommendations_cache;
DROP TABLE IF EXISTS shopping;
DROP TABLE IF EXISTS memberships;
DROP TABLE IF EXISTS anime;
SET FOREIGN_KEY_CHECKS = 1;

-- 3. Create Tables

-- Anime Table
CREATE TABLE IF NOT EXISTS anime (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    coverUrl VARCHAR(512),
    status VARCHAR(50) NOT NULL, -- watching, completed, dropped, plan_to_watch
    score DECIMAL(3, 1), -- 0-10
    progress INT DEFAULT 0,
    totalEpisodes INT,
    durationMinutes INT,
    notes TEXT,
    tags JSON, -- Stores tags as a JSON array ["tag1", "tag2"]
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Memberships Table
CREATE TABLE IF NOT EXISTS memberships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'CNY',
    startDate DATE NOT NULL,
    durationMonths INT NOT NULL, 
    endDate DATE,
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Shopping List Table
CREATE TABLE IF NOT EXISTS shopping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0,
    currency VARCHAR(10) DEFAULT 'CNY',
    plannedDate DATE,
    status VARCHAR(20) DEFAULT 'pending', -- pending, purchased
    purchasedAt TIMESTAMP NULL,
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Activity Log
CREATE TABLE IF NOT EXISTS activity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(50) NOT NULL, -- create, update, delete, etc.
    entity VARCHAR(50) NOT NULL, -- anime, shopping, etc.
    label VARCHAR(255) NOT NULL, -- "Added new anime: Attack on Titan"
    entityId INT, -- Optional ID of the related entity
    metadata JSON, -- Optional extra data
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Watch History
CREATE TABLE IF NOT EXISTS watch_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    animeId INT NOT NULL,
    animeTitle VARCHAR(255) NOT NULL,
    episode INT NOT NULL,
    watchedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI Recommendations Cache
CREATE TABLE IF NOT EXISTS recommendations_cache (
    id INT PRIMARY KEY DEFAULT 1, -- Single row
    data JSON,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. (Optional) Insert some dummy data to verify
-- INSERT INTO anime (title, status, progress, score, tags) VALUES ('Frieren: Beyond Journey\'s End', 'watching', 10, 9.5, '["Fantasy", "Adventure"]');

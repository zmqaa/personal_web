-- Anime Table
CREATE TABLE IF NOT EXISTS anime (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    original_title VARCHAR(255),
    coverUrl VARCHAR(512),
    status VARCHAR(50) NOT NULL, -- watching, completed, dropped, plan_to_watch
    score DECIMAL(3, 1), -- 0-10
    progress INT DEFAULT 0,
    totalEpisodes INT,
    durationMinutes INT,
    notes TEXT,
    tags JSON, -- Stores tags as a JSON array ["tag1", "tag2"]
    summary TEXT,
    briefing TEXT,
    start_date DATE,
    end_date DATE,
    premiere_date DATE,
    studio VARCHAR(255),
    director VARCHAR(255),
    original_work VARCHAR(255),
    cast JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Manga Table
CREATE TABLE IF NOT EXISTS manga (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    original_title VARCHAR(255),
    coverUrl VARCHAR(512),
    status VARCHAR(50) NOT NULL, -- reading, completed, dropped, plan_to_read
    score DECIMAL(3, 1), -- 0-10
    progress INT DEFAULT 0, -- Current chapter
    totalChapters INT,
    notes TEXT,
    tags JSON, -- Stores tags as a JSON array ["tag1", "tag2"]
    summary TEXT,
    author VARCHAR(255),
    artist VARCHAR(255),
    start_date DATE,
    end_date DATE,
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
    durationMonths INT NOT NULL, -- Added this to match TS types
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
-- Storing the whole result as one JSON blob is easiest for cache behavior
CREATE TABLE IF NOT EXISTS recommendations_cache (
    id INT PRIMARY KEY DEFAULT 1, -- Single row
    data JSON,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Inventory Table (Possessions Tracker)
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- Computer, Phone, Shoes, etc.
    purchaseDate DATE NOT NULL,
    purchasePrice DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'CNY',
    status VARCHAR(50) DEFAULT 'in_use', -- in_use, retired, lost, sold
    retiredDate DATE,
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- AI Recommendations (Row-based storage)
CREATE TABLE IF NOT EXISTS recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    tags JSON,
    imageUrl VARCHAR(512),
    score DECIMAL(3, 1),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Chat Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role ENUM('user', 'assistant', 'system') NOT NULL,
    content TEXT NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Migration 006: Financial OS Tables
CREATE TABLE IF NOT EXISTS salary_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    month VARCHAR(7) NOT NULL, -- YYYY-MM
    receivedAt DATE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fixed_expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    dayOfMonth INT DEFAULT 28,
    type VARCHAR(50) DEFAULT 'monthly', -- monthly, yearly, etc.
    active BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expense_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50), -- water, electricity, others
    date DATE NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS financial_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    settingKey VARCHAR(50) UNIQUE NOT NULL,
    settingValue VARCHAR(255) NOT NULL,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert some default fixed expenses if not exists
INSERT INTO fixed_expenses (name, amount, dayOfMonth) VALUES ('房租', 1200.00, 28);
INSERT INTO fixed_expenses (name, amount, dayOfMonth) VALUES ('管理费', 50.00, 28);

-- Insert some default settings
INSERT INTO financial_settings (settingKey, settingValue) VALUES ('hourly_wage', '50'); -- Default 50/hr
INSERT INTO financial_settings (settingKey, settingValue) VALUES ('monthly_savings_goal', '2000');
INSERT INTO financial_settings (settingKey, settingValue) VALUES ('prepaid_internet_total', '1000');
INSERT INTO financial_settings (settingKey, settingValue) VALUES ('prepaid_internet_months', '12');
INSERT INTO financial_settings (settingKey, settingValue) VALUES ('prepaid_internet_start_date', '2026-01-01');

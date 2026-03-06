-- Migration 009: Update Salary Logs and Work Settings
ALTER TABLE salary_logs ADD COLUMN leave_hours DECIMAL(10, 2) DEFAULT 0;

-- Ensure work_settings table exists (in case it was missing from migrations)
CREATE TABLE IF NOT EXISTS work_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    settingKey VARCHAR(50) UNIQUE NOT NULL,
    settingValue VARCHAR(255) NOT NULL,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add default for hours_per_day if not exists
INSERT IGNORE INTO work_settings (settingKey, settingValue) VALUES ('hours_per_day', '8');
INSERT IGNORE INTO work_settings (settingKey, settingValue) VALUES ('work_days_per_week', '5');
INSERT IGNORE INTO work_settings (settingKey, settingValue) VALUES ('overtime_pay_multiplier', '1.5');

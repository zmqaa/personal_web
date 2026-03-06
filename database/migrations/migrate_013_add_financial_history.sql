-- Migration 013: Add Financial Snapshots
CREATE TABLE IF NOT EXISTS financial_snapshots (
    month VARCHAR(7) PRIMARY KEY, -- YYYY-MM
    income DECIMAL(10, 2) NOT NULL,
    fixed_expenses DECIMAL(10, 2) NOT NULL,
    variable_expenses DECIMAL(10, 2) NOT NULL,
    savings_goal DECIMAL(10, 2) NOT NULL,
    buffer_spent DECIMAL(10, 2) NOT NULL,
    surplus DECIMAL(10, 2) NOT NULL, -- actual_surplus from our calculation
    hp_percentage DECIMAL(5, 2) NOT NULL,
    details JSON, -- Full FinancialSummary object
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

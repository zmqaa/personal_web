-- Migration 014: Add Chat Sessions
CREATE TABLE IF NOT EXISTS chat_sessions (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) DEFAULT '新对话',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add sessionId to chat_messages
ALTER TABLE chat_messages ADD COLUMN sessionId VARCHAR(36);

-- Create a default session for existing messages
SET @default_id = 'default-session';
INSERT IGNORE INTO chat_sessions (id, title) VALUES (@default_id, '历史对话');
UPDATE chat_messages SET sessionId = @default_id WHERE sessionId IS NULL;

-- Add index for performance
CREATE INDEX idx_chat_messages_session ON chat_messages(sessionId);

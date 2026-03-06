
-- Performance optimization: Adding indexes to frequently queried columns

-- Anime table
ALTER TABLE anime ADD INDEX idx_anime_status (status);
ALTER TABLE anime ADD INDEX idx_anime_updatedAt (updatedAt);

-- Shopping table
ALTER TABLE shopping ADD INDEX idx_shopping_status (status);
ALTER TABLE shopping ADD INDEX idx_shopping_purchasedAt (purchasedAt);

-- Activity table
ALTER TABLE activity ADD INDEX idx_activity_createdAt (createdAt);
ALTER TABLE activity ADD INDEX idx_activity_entity (entity);

-- Watch History table
ALTER TABLE watch_history ADD INDEX idx_watch_history_animeId (animeId);
ALTER TABLE watch_history ADD INDEX idx_watch_history_watchedAt (watchedAt);

-- Chat messages
ALTER TABLE chat_messages ADD INDEX idx_chat_messages_createdAt (createdAt);

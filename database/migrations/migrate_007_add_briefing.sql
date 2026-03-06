-- Migration 007: Add Briefing to Anime
ALTER TABLE anime ADD COLUMN briefing TEXT AFTER summary;

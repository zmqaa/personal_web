const { query } = require('../../lib/db');

async function migrate() {
  console.log('Starting migration: 005_add_roadmap');
  
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS roadmap_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'todo', -- todo, in_progress, done
        priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Migration 005 completed successfully');
  } catch (error) {
    console.error('Migration 005 failed:', error);
    process.exit(1);
  }
}

migrate();

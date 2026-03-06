const mysql = require('mysql2/promise');
require('dotenv').config();

// 获取环境变量
const config = {
  host: process.env.MYSQL_HOST,
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
};

async function init() {
  let connection;
  try {
    console.log('Connecting to database:', config.database);
    connection = await mysql.createConnection(config);
    
    console.log('Creating chat_messages table...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role ENUM('user', 'assistant', 'system') NOT NULL,
        content TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('Successfully created chat_messages table!');
    process.exit(0);
  } catch (e) {
    console.error('Failed to initialize database:', e.message);
    if (e.message.includes('Unknown database')) {
        console.log('Hint: Check if MYSQL_DATABASE in your .env is correct.');
    }
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

init();

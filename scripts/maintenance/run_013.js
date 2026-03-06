const fs = require('fs');
const mysql = require('mysql2/promise');
const path = require('path');

const envPath = path.join(__dirname, '../../.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim().replace(/^"(.*)"$/, '$1');
    }
  });
}

(async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.MYSQL_HOST,
            port: process.env.MYSQL_PORT,
            user: process.env.MYSQL_USER,
            password: process.env.MYSQL_PASSWORD,
            database: process.env.MYSQL_DATABASE
        });
        const sql = fs.readFileSync(path.join(__dirname, '../../database/migrations/migrate_013_add_financial_history.sql'), 'utf8');
        await connection.query(sql);
        console.log('Migration 013 successful');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
})();

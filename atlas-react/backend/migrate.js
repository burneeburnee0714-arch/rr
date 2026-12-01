const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  const db = process.env.DB_NAME || 'atlas';
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4`);
  await conn.query(`USE \`${db}\``);
  const sql = fs.readFileSync(path.join(__dirname, 'migrations', 'init.sql'), 'utf8');
  await conn.query(sql);
  console.log('Migration амжилттай дууслаа.');
  await conn.end();
})().catch((e) => {
  console.error('Migration алдаа:', e.message);
  process.exit(1);
});

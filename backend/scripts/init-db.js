const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function initDB() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'password',
    });

    try {
        console.log('Connected to MySQL server.');

        await connection.query('CREATE DATABASE IF NOT EXISTS placement_tracker');
        console.log('Database placement_tracker checked/created.');

        await connection.query('USE placement_tracker');

        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL,
        package VARCHAR(255),
        status ENUM('Applied', 'OA Received', 'Interview Scheduled', 'Offer', 'Rejected') DEFAULT 'Applied',
        applied_date DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
        await connection.query(createTableQuery);
        console.log('Table "applications" checked/created.');

    } catch (err) {
        console.error('Error initializing database:', err);
    } finally {
        await connection.end();
    }
}

initDB();

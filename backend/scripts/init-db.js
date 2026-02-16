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


        // Create Users Table
        const createUsersTableQuery = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            resume_url VARCHAR(255),
            theme_preference ENUM('light', 'dark') DEFAULT 'light',
            college VARCHAR(255),
            degree VARCHAR(255),
            cgpa DECIMAL(4, 2),
            arrears_history INT DEFAULT 0,
            standing_arrears INT DEFAULT 0,
            last_password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`;
        await connection.query(createUsersTableQuery);
        console.log('Table "users" checked/created.');

        // Migration: Check and add new columns if they don't exist
        const userColumns = ['college', 'degree', 'cgpa', 'arrears_history', 'standing_arrears'];
        for (const col of userColumns) {
            try {
                await connection.query(`SELECT ${col} FROM users LIMIT 1`);
            } catch (error) {
                if (error.code === 'ER_BAD_FIELD_ERROR') {
                    console.log(`Adding ${col} column to users table...`);
                    let type = 'VARCHAR(255)';
                    if (col === 'cgpa') type = 'DECIMAL(4, 2)';
                    if (col.includes('arrears')) type = 'INT DEFAULT 0';
                    await connection.query(`ALTER TABLE users ADD COLUMN ${col} ${type}`);
                    console.log(`Column "${col}" added to users table.`);
                }
            }
        }

        // Create Activity Logs Table
        const createLogsTableQuery = `
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            action VARCHAR(255) NOT NULL,
            details TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`;
        await connection.query(createLogsTableQuery);
        console.log('Table "activity_logs" checked/created.');


        // Create Applications Table
        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        company_name VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL,
        package VARCHAR(255),
        status ENUM('Applied', 'OA Received', 'Interview Scheduled', 'Offer', 'Rejected') DEFAULT 'Applied',
        applied_date DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
        await connection.query(createTableQuery);
        console.log('Table "applications" checked/created.');

        // Check and Add user_id column if it doesn't exist (Migration)
        try {
            await connection.query('SELECT user_id FROM applications LIMIT 1');
        } catch (error) {
            if (error.code === 'ER_BAD_FIELD_ERROR') {
                console.log('Adding user_id column to applications table...');
                await connection.query('ALTER TABLE applications ADD COLUMN user_id INT');
                await connection.query('ALTER TABLE applications ADD CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE');
                console.log('Column "user_id" added to applications table.');
            } else {
                console.error('Error checking for user_id column:', error);
            }
        }

    } catch (err) {
        console.error('Error initializing database:', err);
    } finally {
        await connection.end();
    }
}

initDB();

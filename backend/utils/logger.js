const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'placement_tracker'
};

const pool = mysql.createPool(dbConfig);

const logActivity = async (userId, action, details) => {
    try {
        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
            [userId, action, details || '']
        );
    } catch (error) {
        console.error("Logging Error:", error);
        // Don't throw, logging failure shouldn't crash the main action
    }
};

module.exports = { logActivity, pool };

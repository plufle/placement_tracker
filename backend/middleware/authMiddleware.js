const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'placement_tracker'
};

const pool = mysql.createPool(dbConfig); // Use pool for middleware

const authMiddleware = async (req, res, next) => {
    // 1. Check for token in cookies
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');

        // 3. Zero Trust Checks
        // Check if user exists and if password has been changed since token issue
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.userId]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = rows[0];

        // Check password changed time
        if (user.last_password_changed_at) {
            const lastChanged = new Date(user.last_password_changed_at).getTime() / 1000;
            const tokenIssued = decoded.iat;

            // Allow a small grace period or strictly check
            if (lastChanged > tokenIssued) {
                return res.status(401).json({ message: 'Password changed recently. Please login again.' });
            }
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

module.exports = authMiddleware;

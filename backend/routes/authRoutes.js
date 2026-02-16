const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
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

const pool = mysql.createPool(dbConfig);

const { logActivity } = require('../utils/logger');

// Register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if user exists
        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        await logActivity(result.insertId, 'Registration', `User registered with email: ${email}`);

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });

    } catch (error) {
        console.error("Register Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = rows[0];

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            await logActivity(user.id, 'Login Failed', `Failed login attempt for email: ${email}`);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Create token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '1h' }
        );

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 3600000, // 1 hour
            sameSite: 'strict'
        });

        await logActivity(user.id, 'Login', 'User logged in successfully');

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                theme_preference: user.theme_preference,
                college: user.college,
                degree: user.degree,
                cgpa: user.cgpa,
                arrears_history: user.arrears_history,
                standing_arrears: user.standing_arrears,
                resume_url: user.resume_url
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Logout
router.post('/logout', (req, res) => {
    // Note: We can't easily log logout here without decoding token first if we wanted to be strict,
    // but since it's just clearing cookie, we might skip or use middleware if needed.
    // However, the cookie is cleared.
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// Check Auth Status (for frontend init)
const authMiddleware = require('../middleware/authMiddleware');
router.get('/check', authMiddleware, (req, res) => {
    // req.user already contains full user details from middleware (excluding password)
    // ensuring we pass everything needed for frontend state
    const { password, ...userWithoutPassword } = req.user;
    res.json({ isAuthenticated: true, user: userWithoutPassword });
});

module.exports = router;

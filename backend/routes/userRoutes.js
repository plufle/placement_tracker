const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/authMiddleware');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { logActivity } = require('../utils/logger'); // Import logger

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'placement_tracker'
};

const pool = mysql.createPool(dbConfig);

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

// Get Profile
router.get('/profile', authMiddleware, (req, res) => {
    // req.user is set by middleware
    const { password, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
});

// Update Profile
router.put('/profile', authMiddleware, async (req, res) => {
    const { name, email, college, degree, cgpa, arrears_history, standing_arrears } = req.body;
    const userId = req.user.id;

    try {
        // Fetch fresh user data to ensure validation against current state
        const [currentUserRows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (currentUserRows.length === 0) return res.status(404).json({ message: 'User not found' });
        const currentUser = currentUserRows[0];

        // 1. Name Validation
        if (name !== undefined && name.trim() === '') {
            return res.status(400).json({ message: 'Name cannot be empty' });
        }

        // 2. Prepare values (Handle undefined vs empty string)
        // If field is undefined, keep current. If provided (even empty), use it.
        const newName = name !== undefined ? name : currentUser.name;
        // Email is usually restricted or validated separately, but here we treat it similar
        const newEmail = email !== undefined ? email : currentUser.email;
        const newCollege = college !== undefined ? college : currentUser.college;
        const newDegree = degree !== undefined ? degree : currentUser.degree;

        // 3. Number Parsing and Validation
        const parseNum = (val) => {
            if (val === '' || val === null) return null; // Treat empty input as NULL (or 0 if preferred, user said "empty value")
            // Actually user said "not allowed negative".
            // If they clear the input, should it be null or 0?
            // "when set to empty is not saving the empty value".
            // For numbers, usually 0 or null. Let's assume null for optional stats, or 0.
            // Previous code used 0 for arrears.
            if (val === undefined) return undefined;
            const parsed = parseFloat(val);
            return isNaN(parsed) ? null : parsed;
        };

        let newCgpa = parseNum(cgpa);
        let newHistory = parseNum(arrears_history);
        let newStanding = parseNum(standing_arrears);

        // Fallback to current if undefined (meaning not part of the update request)
        if (newCgpa === undefined) newCgpa = currentUser.cgpa;
        if (newHistory === undefined) newHistory = currentUser.arrears_history; // Default to 0 in DB usually
        if (newStanding === undefined) newStanding = currentUser.standing_arrears;

        // Negative Checks
        if (newCgpa !== null && newCgpa < 0) return res.status(400).json({ message: 'CGPA cannot be negative' });
        if (newHistory !== null && newHistory < 0) return res.status(400).json({ message: 'History of Arrears cannot be negative' });
        if (newStanding !== null && newStanding < 0) return res.status(400).json({ message: 'Standing Arrears cannot be negative' });

        // Logic Check: Standing <= History
        // Treat null as 0 for comparison
        const h = newHistory || 0;
        const s = newStanding || 0;
        if (s > h) {
            return res.status(400).json({
                message: `Standing Arrears (${s}) cannot be greater than History of Arrears (${h})`
            });
        }

        // ... existing validation ...

        // 4. Password Update Logic
        const { currentPassword, newPassword } = req.body;
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ message: 'Current password is required to set a new password' });
            }

            // Verify current password
            const isMatch = await bcrypt.compare(currentPassword, currentUser.password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Incorrect current password' });
            }

            // Hash new password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            // Update password in DB
            await pool.query('UPDATE users SET password = ?, last_password_changed_at = NOW() WHERE id = ?', [hashedPassword, userId]);

            await logActivity(req.user.id, 'Password Change', 'Changed account password');

            // Invalidate session
            res.clearCookie('token');
            return res.json({ message: 'Password updated successfully. Please login again.', requireLogin: true });
        }

        await pool.query(
            'UPDATE users SET name = ?, email = ?, college = ?, degree = ?, cgpa = ?, arrears_history = ?, standing_arrears = ? WHERE id = ?',
            [newName, newEmail, newCollege, newDegree, newCgpa, newHistory, newStanding, userId]
        );

        await logActivity(req.user.id, 'Profile Update', 'Updated profile details');

        // Fetch updated user to return
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        const updatedUser = rows[0];
        const { password, ...userWithoutPassword } = updatedUser;

        res.json({ message: 'Profile updated successfully', user: userWithoutPassword });

    } catch (error) {
        console.error("Profile Update Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Upload Resume
router.post('/resume', authMiddleware, upload.single('resume'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.id;
    const resumeUrl = `/uploads/${req.file.filename}`;

    try {
        await pool.query('UPDATE users SET resume_url = ? WHERE id = ?', [resumeUrl, userId]);

        await logActivity(req.user.id, 'Resume Update', `Uploaded new resume: ${req.file.originalname}`);

        res.json({ message: 'Resume uploaded successfully', resumeUrl });
    } catch (error) {
        console.error("Resume Upload Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Toggle Dark Mode
router.put('/theme', authMiddleware, async (req, res) => {
    const { theme } = req.body; // 'light' or 'dark'
    try {
        await pool.query('UPDATE users SET theme_preference = ? WHERE id = ?', [theme, req.user.id]);
        await logActivity(req.user.id, 'Theme Change', `Changed theme to ${theme}`);
        res.json({ message: 'Theme updated' });
    } catch (error) {
        console.error("Theme Update Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/logs - Fetch Activity Logs
router.get('/logs', authMiddleware, async (req, res) => {
    const { page = 1, limit = 10, search = '', filter = '' } = req.query;
    const offset = (page - 1) * limit;

    try {
        let query = 'SELECT * FROM activity_logs WHERE user_id = ?';
        let queryParams = [req.user.id];

        if (search) {
            query += ' AND (action LIKE ? OR details LIKE ?)';
            queryParams.push(`%${search}%`, `%${search}%`);
        }

        if (filter && filter !== 'all') {
            query += ' AND action = ?';
            queryParams.push(filter);
        }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        queryParams.push(parseInt(limit), parseInt(offset));

        const [logs] = await pool.query(query, queryParams);

        // Get total count for pagination
        let countQuery = 'SELECT COUNT(*) as total FROM activity_logs WHERE user_id = ?';
        let countParams = [req.user.id];

        if (search) {
            countQuery += ' AND (action LIKE ? OR details LIKE ?)';
            countParams.push(`%${search}%`, `%${search}%`);
        }
        if (filter && filter !== 'all') {
            countQuery += ' AND action = ?';
            countParams.push(filter);
        }

        const [countResult] = await pool.query(countQuery, countParams);

        res.json({
            logs,
            totalPages: Math.ceil(countResult[0].total / limit),
            currentPage: parseInt(page),
            totalLogs: countResult[0].total
        });

    } catch (error) {
        console.error("Fetch Logs Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

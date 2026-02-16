const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mysql = require('mysql2/promise');
const path = require('path');
const authMiddleware = require('./middleware/authMiddleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'], // Allow both Vite ports
    credentials: true // Allow cookies
}));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'placement_tracker'
};
const pool = mysql.createPool(dbConfig);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/user', require('./routes/userRoutes'));

// Protected Application Routes
// GET /api/applications - Fetch all applications for the user
app.get('/api/applications', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

const { logActivity } = require('./utils/logger'); // Import logger

// ... (previous imports and middleware)

// POST /api/applications - Add a new application
app.post('/api/applications', authMiddleware, async (req, res) => {
    const { company_name, role, package, status, applied_date, notes } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO applications (user_id, company_name, role, package, status, applied_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, company_name, role, package, status || 'Applied', applied_date, notes]
        );

        await logActivity(req.user.id, 'Application Created', `Applied to ${company_name} for ${role}`);

        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/applications/:id - Update status or details
app.put('/api/applications/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    const { company_name, role, package, status, applied_date, notes } = req.body;
    try {
        // Check ownership
        const [check] = await pool.query('SELECT user_id FROM applications WHERE id = ?', [id]);
        if (check.length === 0) return res.status(404).json({ message: 'Application not found' });
        if (check[0].user_id !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

        await pool.query(
            'UPDATE applications SET company_name = ?, role = ?, package = ?, status = ?, applied_date = ?, notes = ? WHERE id = ?',
            [company_name, role, package, status, applied_date, notes, id]
        );

        await logActivity(req.user.id, 'Application Updated', `Updated application for ${company_name} (${status})`);

        res.json({ message: 'Application updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/applications/:id - Remove an application
app.delete('/api/applications/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    try {
        // Check ownership
        const [check] = await pool.query('SELECT user_id, company_name FROM applications WHERE id = ?', [id]);
        if (check.length === 0) return res.status(404).json({ message: 'Application not found' });
        if (check[0].user_id !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

        await pool.query('DELETE FROM applications WHERE id = ?', [id]);

        await logActivity(req.user.id, 'Application Deleted', `Deleted application for ${check[0].company_name}`);

        res.json({ message: 'Application deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/stats - Return counts
app.get('/api/stats', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT status, COUNT(*) as count FROM applications WHERE user_id = ? GROUP BY status',
            [req.user.id]
        );

        // Initialize stats with 0
        const stats = {
            total: 0,
            applied: 0,
            oa_received: 0,
            interview_scheduled: 0,
            offer: 0,
            rejected: 0
        };

        rows.forEach(row => {
            stats.total += row.count;
            const key = row.status.toLowerCase().replace(' ', '_');
            if (stats.hasOwnProperty(key)) {
                stats[key] = row.count;
            }
        });

        res.json(stats);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

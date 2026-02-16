const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes

// GET /api/applications - Fetch all applications
app.get('/api/applications', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM applications ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/applications - Add a new application
app.post('/api/applications', async (req, res) => {
    const { company_name, role, package, status, applied_date, notes } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO applications (company_name, role, package, status, applied_date, notes) VALUES (?, ?, ?, ?, ?, ?)',
            [company_name, role, package, status || 'Applied', applied_date, notes]
        );
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/applications/:id - Update status or details
app.put('/api/applications/:id', async (req, res) => {
    const { id } = req.params;
    const { company_name, role, package, status, applied_date, notes } = req.body;
    try {
        await pool.query(
            'UPDATE applications SET company_name = ?, role = ?, package = ?, status = ?, applied_date = ?, notes = ? WHERE id = ?',
            [company_name, role, package, status, applied_date, notes, id]
        );
        res.json({ message: 'Application updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/applications/:id - Remove an application
app.delete('/api/applications/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM applications WHERE id = ?', [id]);
        res.json({ message: 'Application deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/stats - Return counts
app.get('/api/stats', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT status, COUNT(*) as count FROM applications GROUP BY status');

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

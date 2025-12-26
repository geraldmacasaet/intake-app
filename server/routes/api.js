import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';
import { classifyIntake } from '../utils/classifier.js';
import { z } from 'zod';

const router = express.Router();

// Validation Schemas
const createIntakeSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    description: z.string().min(1),
    urgency: z.number().int().min(1).max(5),
});

const updateIntakeSchema = z.object({
    status: z.enum(['new', 'in_review', 'resolved']).optional(),
    internal_notes: z.string().optional(),
});

// Middleware for minimal auth
const adminAuth = (req, res, next) => {
    const token = req.headers['x-admin-token'];
    if (token !== process.env.ADMIN_TOKEN) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

// POST /api/intakes - Public
router.post('/intakes', async (req, res) => {
    try {
        const data = createIntakeSchema.parse(req.body);
        const category = classifyIntake(data.description);
        const id = uuidv4();

        const stmt = db.prepare(`
      INSERT INTO intakes (id, name, email, description, urgency, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        stmt.run(id, data.name, data.email, data.description, data.urgency, category);

        const intake = db.prepare('SELECT * FROM intakes WHERE id = ?').get(id);
        res.status(201).json(intake);
    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ error: 'Validation failed', details: error.errors });
        }
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /api/intakes - Protected
router.get('/intakes', adminAuth, (req, res) => {
    const { status, category } = req.query;

    let query = 'SELECT * FROM intakes';
    const params = [];
    const whereClauses = [];

    if (status) {
        whereClauses.push('status = ?');
        params.push(status);
    }
    if (category) {
        whereClauses.push('category = ?');
        params.push(category);
    }

    if (whereClauses.length > 0) {
        query += ' WHERE ' + whereClauses.join(' AND ');
    }
    query += ' ORDER BY createdAt DESC';

    try {
        const intakes = db.prepare(query).all(...params);
        res.json(intakes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /api/intakes/:id - Protected
router.get('/intakes/:id', adminAuth, (req, res) => {
    try {
        const intake = db.prepare('SELECT * FROM intakes WHERE id = ?').get(req.params.id);
        if (!intake) return res.status(404).json({ error: 'Not Found' });
        res.json(intake);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// PATCH /api/intakes/:id - Protected
router.patch('/intakes/:id', adminAuth, (req, res) => {
    try {
        const data = updateIntakeSchema.parse(req.body);

        const updates = [];
        const params = [];
        if (data.status) {
            updates.push('status = ?');
            params.push(data.status);
        }
        if (data.internal_notes !== undefined) {
            updates.push('internal_notes = ?');
            params.push(data.internal_notes);
        }
        updates.push('updatedAt = CURRENT_TIMESTAMP');

        if (updates.length > 0) {
            const stmt = db.prepare(`UPDATE intakes SET ${updates.join(', ')} WHERE id = ?`);
            const info = stmt.run(...params, req.params.id);
            if (info.changes === 0) return res.status(404).json({ error: 'Not Found' });
        }

        const intake = db.prepare('SELECT * FROM intakes WHERE id = ?').get(req.params.id);
        res.json(intake);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;

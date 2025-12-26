import 'dotenv/config';
import request from 'supertest';
import express from 'express';
import apiRoutes from '../routes/api.js';
import db from '../db.js';

const app = express();
app.use(express.json());
app.use('/api', apiRoutes);

describe('API Tests', () => {
    const testToken = 'test-token';

    beforeAll(() => {
        process.env.ADMIN_TOKEN = testToken;
        // Clear test data
        db.prepare('DELETE FROM intakes').run();
    });

    afterAll(() => {
        db.close();
    });

    it('1) should create an intake and classify it correctly', async () => {
        const res = await request(app)
            .post('/api/intakes')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                description: 'I have a problem with my invoice payment',
                urgency: 4
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.category).toBe('billing');
        expect(res.body.name).toBe('Test User');
    });

    it('2) should fail to create an intake with missing fields', async () => {
        const res = await request(app)
            .post('/api/intakes')
            .send({
                name: 'Test User'
            });

        console.log('Test 2 status code:', res.statusCode, res.body);
        expect(res.statusCode).toEqual(400);
        expect(res.body.error).toBeDefined();
    });

    it('3) should reject access to admin routes without valid token', async () => {
        const res = await request(app)
            .get('/api/intakes');

        expect(res.statusCode).toEqual(401);
    });

    it('4) should allow access to admin routes with valid token', async () => {
        const res = await request(app)
            .get('/api/intakes')
            .set('x-admin-token', testToken);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});

import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bodyParser from 'body-parser';

const app = express();
app.use(bodyParser.json());
app.use('/api/auth', authRoutes);

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Auth Routes', () => {
    it('should register a new user', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('token');
    });

    it('should login a user', async () => {
        // First register
        await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Login User',
                email: 'login@example.com',
                password: 'password123',
            });

        // Then login
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'login@example.com',
                password: 'password123',
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });
});

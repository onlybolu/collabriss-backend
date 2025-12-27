import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './lib/dbconnect.js';
import cookieParser from 'cookie-parser';
import usersAuthRoutes from './routes/users/auth.routes.js';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
app.use(express.json());
app.use(cookieParser());

// Cors Configuration
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:8000',
    'http://localhost:5173',
    'https://collabriss.vercel.app'
];

app.use(cors({
   origin: allowedOrigins,
   credentials: true
}))

// Rate Limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes'
});

app.use(limiter);

// Routes
app.use('/api/v1/user', usersAuthRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json({
        success: false,
        message
    });
});

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Collabriss server is up and running and ready to accept requests on port http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to connect to the database", error);
        process.exit(1);
    }
};

startServer();
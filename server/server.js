import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import requestLogger from './middleware/requestLogger.js';
import logger from './utils/logger.js';

dotenv.config();

connectDB();

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || `${process.env.APP_URL || 'http://localhost:5173'},http://localhost:5173,http://127.0.0.1:5173`)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/uploads', express.static('uploads'));
app.use('/api', requestLogger);

app.use('/api', authRoutes);
app.use('/api/books', bookRoutes);

app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, message: 'New OmniRead API is online.' });
});

app.use((err, req, res, next) => {
    logger.error('global server error', { path: req.originalUrl, error: err });
    res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    logger.info('backend api online', { url: `http://localhost:${PORT}` });
    logger.info('frontend app expected', { url: 'http://localhost:5173/login' });
});

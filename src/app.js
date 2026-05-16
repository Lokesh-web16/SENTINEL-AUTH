const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

/* ---------- Security & parsing middleware ---------- */
app.use(
  helmet({
    contentSecurityPolicy: false, // disabled so the bundled frontend can load freely
    crossOriginEmbedderPolicy: false,
  })
);

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(
  cors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

/* ---------- Rate limiting on auth endpoints ---------- */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

/* ---------- Static frontend (views) ---------- */
app.use(express.static(path.join(__dirname, '..', 'public')));

/* ---------- Health check ---------- */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

/* ---------- API routes ---------- */
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);

/* ---------- Frontend fallback ---------- */
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

/* ---------- 404 for unknown API routes ---------- */
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route ${req.originalUrl} not found`,
  });
});

/* ---------- Centralized error handler ---------- */
app.use(errorHandler);

module.exports = app;

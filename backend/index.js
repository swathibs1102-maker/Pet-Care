import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, getStorageMode } from './config/db.js';
import { ensureSeeded } from './data/repository.js';
import apiRoutes from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load server/.env first if present, then fall back to root .env for local monorepo dev
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PORT = process.env.PORT || 5000;

function buildCorsOptions() {
  const rawOrigins = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  // Allow any origin when CORS_ORIGIN is unset or '*' so fresh Vercel/Render deploys connect cleanly
  if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
    return {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    };
  }

  // Always keep local Vite dev origins allowed alongside configured production origins
  const localOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  const allowSet = new Set([...allowedOrigins, ...localOrigins]);

  return {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowSet.has(cleanOrigin)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

const corsOptions = buildCorsOptions();
const app = express();

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '15mb' }));

// Root backend status endpoint (prevents 404 when visiting Render base URL)
app.get('/', (req, res) => {
  res.json({
    service: 'Sanchu PetCare API',
    status: 'ok',
    storageMode: getStorageMode(),
    health: '/api/health',
    bootstrap: '/api/bootstrap',
  });
});

app.use('/api', apiRoutes);

// JSON 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central JSON error handler (friendly Mongoose / validation / CORS errors)
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      error: `Duplicate value for ${field}. Please enter a unique ${field}.`,
    });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ error: messages.join(' ') || err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ID format for ${err.path || 'record'}.` });
  }
  if (err.message?.startsWith('CORS blocked')) {
    return res.status(403).json({ error: err.message });
  }
  return res.status(err.statusCode || 400).json({ error: err.message || 'Server error' });
});

async function start() {
  await connectDatabase();
  await ensureSeeded();
  const server = app.listen(PORT, () => {
    console.log(`[API] Sanchu PetCare Express server running on port ${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[API] Port ${PORT} is already in use. Stop the other process or set PORT to a free port.`
      );
    } else {
      console.error('[API] Failed to start server:', err.message);
    }
    process.exitCode = 1;
  });
}

start();

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './config/db.js';
import { ensureSeeded } from './data/repository.js';
import apiRoutes from './routes/api.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api', apiRoutes);

// Serve built React frontend in production when dist/ exists
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Central JSON error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  res.status(400).json({ error: err.message || 'Server error' });
});

async function start() {
  await connectDatabase();
  await ensureSeeded();
  const server = app.listen(PORT, () => {
    console.log(`[API] PawHaven Express server running on http://localhost:${PORT}`);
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

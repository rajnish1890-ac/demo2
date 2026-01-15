const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const syncDatabase = require('./db/sync');

const rawOrigins = process.env.FRONTEND_ORIGINS || 'http://localhost:4200';
const path = require('node:path');

const app = express();


// CORS setup for cookie-based auth with Angular frontend
// Configure CORS origins from env var FRONTEND_ORIGINS (comma-separated)
// const rawOrigins = process.env.FRONTEND_ORIGINS || 'http://localhost:4200';
// const FRONTEND_ORIGINS = rawOrigins.split(',').map((s) => s.trim());
// app.use(
//   cors({
//     origin: FRONTEND_ORIGINS,
//     credentials: true,
//   })
// );

const FRONTEND_ORIGINS = new Set(rawOrigins
  .split(',')
  .map(o => o.trim()));

app.use(
  cors({
    origin: function (origin, callback) {
      // allow REST tools & server-side calls
      if (!origin) return callback(null, true);

      if (FRONTEND_ORIGINS.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
);


app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Sync database on startup
syncDatabase();

// Serve frontend in production (or when dist exists)
const distPath = path.join(__dirname, '..', 'frontend', 'dist', 'frontend');
if (process.env.SERVE_FRONTEND === 'true' || require('node:fs').existsSync(distPath)) {
  app.use(express.static(distPath));

  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0',() => console.log(`Server running on port ${PORT}`));

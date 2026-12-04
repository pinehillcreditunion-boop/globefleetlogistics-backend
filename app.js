require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const clientRoutes = require('./routes/client');

const app = express();
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(cors({
  origin(origin, callback) {
    // Permit server-to-server/health requests with no Origin header.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by the API CORS policy.'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'globefleet-shipment-api' });
});
app.use('/api', clientRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

app.use((error, req, res, _next) => {
  console.error('API request failed:', {
    method: req.method,
    path: req.path,
    name: error && error.name,
    message: error && error.message,
    code: error && (error.code || error.codeName),
  });
  if (res.headersSent) return;
  const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  return res.status(status).json({
    message: status >= 500
      ? 'The tracking service is temporarily unavailable. Please try again shortly.'
      : error.message,
  });
});

const port = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(port, () => console.log(`GlobeFleet API listening on port ${port}`));
}

module.exports = app;

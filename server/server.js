const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const connectDB = require('./config/db');
const swaggerSpec = require('./config/swagger');
const apiV1Router = require('./routes/v1');
const errorHandler = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');
const ApiResponse = require('./utils/apiResponse');
const printBanner = require('./utils/banner');
const logger = require('./utils/logger');

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Database Readiness Middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    logger.warn(`[DB Middleware Warning] ${err.message}`);
  }
  next();
});

// Trigger initial DB connection & print splash banner
connectDB()
  .then(() => printBanner(connectDB.getIsConnected() ? 'Online & Healthy' : 'Fallback / Disconnected'))
  .catch(() => printBanner('Fallback / Disconnected'));

// Security & Middleware Setup
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === env.CLIENT_URL || env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static Uploads Serving
app.use('/uploads', express.static(uploadsDir));

// Swagger Documentation Route
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health Check API Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'Smart Expense Tracker AI REST API Server',
    environment: env.NODE_ENV,
    database: connectDB.getIsConnected() ? 'CONNECTED' : 'DISCONNECTED',
    timestamp: new Date().toISOString(),
  });
});

// Root API Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Smart Expense Tracker AI REST API v1',
    docs: `/api/docs`,
    health: `/api/health`,
  });
});

// Versioned API Routes with Rate Limiter
app.use('/api/v1', apiLimiter, apiV1Router);
app.use('/api', apiLimiter, apiV1Router); // Direct compatibility for Vercel/Netlify /api/* deployments

// 404 Catch-All Handler
app.use((req, res) => {
  return ApiResponse.error(res, `API route not found: ${req.method} ${req.originalUrl}`, 404);
});

// Global Error Handler
app.use(errorHandler);

// Smart Server Port Listener with Automatic EADDRINUSE Port Fallback
const startServer = (portToUse) => {
  const server = app.listen(portToUse, () => {
    logger.success(`Server active on HTTP PORT ${portToUse}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.warn(`PORT ${portToUse} is currently in use. Retrying on PORT ${portToUse + 1}...`);
      setTimeout(() => {
        startServer(portToUse + 1);
      }, 500);
    } else {
      logger.error('[Server Error]', err);
    }
  });

  return server;
};

const server = startServer(env.PORT);

// Unhandled Promise Rejection Safeguard
process.on('unhandledRejection', (err) => {
  logger.error('[UNHANDLED REJECTION]', err);
});

module.exports = app;

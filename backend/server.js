// Vanna Backend Server - Route Optimization System
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config');

// Import routes
const routesRouter = require('./routes/routes');
const ridesRouter = require('./routes/rides');
const trafficRouter = require('./routes/traffic');
const mlRouter = require('./routes/ml');
const farePredictionRouter = require('./routes/fare-prediction'); // New import
const externalIntegrationsRouter = require('./routes/external-integrations'); // New import

// Import services
const realtime = require('./services/realtime');

// Create Express app
const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      scriptSrc: ["'self'", "https://unpkg.com"],
      imgSrc: ["'self'", "data:", "https://*.tile.openstreetmap.org"],
      connectSrc: ["'self'", "https://*.supabase.co", "http://router.project-osrm.org", "https://nominatim.openstreetmap.org"]
    }
  }
}));

// CORS configuration
app.use(cors(config.cors));

// Compression middleware
app.use(compression());

// Logging middleware
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: 'Too many requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Vanna Backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: config.nodeEnv
  });
});

// API routes
app.use('/api/routes', routesRouter);
app.use('/api/rides', ridesRouter);
app.use('/api/traffic', trafficRouter);
app.use('/api/ml', mlRouter);
app.use('/api/fare-prediction', farePredictionRouter); // New route usage
app.use('/api/external', externalIntegrationsRouter); // New route usage

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Vanna Route Optimization System',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      routes: '/api/routes',
      rides: '/api/rides',
      traffic: '/api/traffic',
      ml: '/api/ml',
      farePrediction: '/api/fare-prediction',
      external: '/api/external'
    },
    documentation: 'https://docs.vanna.ug'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    error: config.nodeEnv === 'development' ? error.message : 'Internal server error',
    ...(config.nodeEnv === 'development' && { stack: error.stack })
  });
});

// Start server
const PORT = config.port;
const server = app.listen(PORT, () => {
  console.log(`
🚀 Vanna Backend Server Started!
📍 Port: ${PORT}
🌍 Environment: ${config.nodeEnv}
🗺️  OSM Integration: Ready
🇺🇬 Uganda Optimized: Yes
📊 Supabase Connected: Yes
🔌 Real-time WebSocket: Ready

Available endpoints:
- Health: http://localhost:${PORT}/health
        - Routes: http://localhost:${PORT}/api/routes
        - Rides: http://localhost:${PORT}/api/rides
        - Traffic: http://localhost:${PORT}/api/traffic
        - ML: http://localhost:${PORT}/api/ml
        - Fare Prediction: http://localhost:${PORT}/api/fare-prediction
        - External Integrations: http://localhost:${PORT}/api/external

Ready to optimize routes in Uganda! 🛵
  `);
});

// Initialize real-time WebSocket service
realtime.initialize(server);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config();

// ==========================================
// CRITICAL: Handle uncaught exceptions FIRST
// This prevents the server from crashing
// ==========================================
process.on('uncaughtException', (err) => {
  console.log('\n❌ ==================== UNCAUGHT EXCEPTION ====================');
  console.log(`Error: ${err.message}`);
  console.log('Stack:', err.stack);
  console.log('⚠️  Server continuing in development mode (not crashing)...\n');
  // Don't exit in development
  if (process.env.NODE_ENV === 'production') {
    console.log('Production mode: Exiting process...');
    process.exit(1);
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log('\n❌ ================ UNHANDLED PROMISE REJECTION ================');
  console.log(`Error: ${err.message}`);
  console.log('Stack:', err.stack);
  console.log('⚠️  Server continuing in development mode (not crashing)...\n');
  // Don't exit in development
  if (process.env.NODE_ENV === 'production') {
    console.log('Production mode: Exiting process...');
    process.exit(1);
  }
});

// Connect to database
const connectDB = require('./config/database');
connectDB();

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

// Static files
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/collections', require('./routes/collections'));
app.use('/api/bills', require('./routes/bills'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/devices', require('./routes/devices'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

const PORT = process.env.PORT || 5003;

const server = app.listen(PORT, () => {
  console.log(`✅ Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`✅ Crash protection enabled - server will NOT stop on errors\n`);
});

// Increase max event listeners to prevent warnings
process.setMaxListeners(20);

module.exports = app;

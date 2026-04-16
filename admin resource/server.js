const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');
const compression = require('compression');

// Load environment variables
dotenv.config();

// Import security middleware
const securityConfig = require('./config/security');
const {
  apiLimiter,
  authLimiter,
  uploadLimiter,
  passwordResetLimiter,
  sanitizeInput,
  validateRequest,
  securityHeaders,
  ipFilter,
  requestSizeLimiter
} = require('./middleware/securityMiddleware');

const {
  checkSQLInjection,
  checkXSS,
  checkNoSQLInjection,
  validateFileUpload
} = require('./middleware/inputValidation');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// SECURITY MIDDLEWARE - ORDER MATTERS!
// ============================================

// 1. Compression (for performance)
app.use(compression());

// 2. Trust proxy (if behind reverse proxy)
app.set('trust proxy', 1);

// 3. Security Headers
app.use(securityHeaders);

// 4. Helmet - Set security HTTP headers
app.use(helmet({
  contentSecurityPolicy: securityConfig.csp,
  hsts: securityConfig.securityHeaders.hsts,
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// 5. CORS - Restrict cross-origin requests
app.use(cors(securityConfig.corsConfig));

// 6. Cookie Parser
app.use(cookieParser());

// 7. CSRF Protection (for forms)
const csrfProtection = csrf({ 
  cookie: securityConfig.csrf.cookie 
});

// 8. Body Parser with size limits
app.use(express.json({ 
  limit: securityConfig.apiSecurity.maxRequestBody 
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: securityConfig.apiSecurity.maxRequestBody 
}));

// 9. Request Size Limiter
app.use(requestSizeLimiter);

// 10. IP Filtering
app.use(ipFilter);

// 11. Rate Limiting
app.use('/api/auth', authLimiter);
app.use('/api/upload', uploadLimiter);
app.use('/api/password-reset', passwordResetLimiter);
app.use('/api', apiLimiter);

// 12. Input Validation Middleware
app.use(validateRequest);
app.use(checkSQLInjection);
app.use(checkXSS);
app.use(checkNoSQLInjection);

// 13. Data Sanitization
app.use(sanitizeInput());

// 14. File Upload Validation
app.use('/api/upload', validateFileUpload);

// Serve static files from uploads directory with security headers
app.use('/uploads', (req, res, next) => {
  // Prevent directory traversal
  if (req.path.includes('..')) {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
}, express.static(path.join(__dirname, 'uploads'), {
  maxAge: '1d',
  etag: false
}));

// Database connection with better error handling
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity-platform', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  console.log('📝 Server is running in demo mode');
  console.log('💡 To use full features:');
  console.log('   1. Start MongoDB: net start MongoDB (Windows Admin)');
  console.log('   2. Or use MongoDB Atlas (cloud)');
  console.log('   3. Or continue with demo mode');
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Cybersecurity Resource Platform API',
    version: '1.0.0',
    status: 'healthy',
    endpoints: {
      resources: '/api/resources',
      categories: '/api/categories',
      users: '/api/users'
    }
  });
});

// API Routes with auth limiter
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/users', (req, res, next) => {
  // Apply auth limiter to login and register endpoints
  if (req.path === '/login' || req.path === '/register') {
    return authLimiter(req, res, () => {
      require('./routes/userRoutes')(req, res, next);
    });
  }
  require('./routes/userRoutes')(req, res, next);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Endpoint not found' 
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Don't expose internal error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({
    success: false,
    error: isDevelopment ? err.message : 'An error occurred. Please try again later.',
    ...(isDevelopment && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
});
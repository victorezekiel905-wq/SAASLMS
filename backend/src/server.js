const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');

// Import ALL routes
const authRoutes = require('./modules/auth/auth.routes');
const tenantRoutes = require('./modules/tenant/tenant.routes');
const studentRoutes = require('./modules/student/student.routes');
const teacherRoutes = require('./modules/teacher/teacher.routes');
const academicRoutes = require('./modules/academic/academic.routes');
const lmsRoutes = require('./modules/lms/lms.routes');
const financeRoutes = require('./modules/finance/finance.routes');
const communicationRoutes = require('./modules/communication/communication.routes');
const examRoutes = require('./modules/exam/exam.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration - Allow all origins
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Handle preflight requests
app.options('*', cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW * 60 * 1000,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Logging
if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
  });
});

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to School SaaS Multi-Tenant API',
    version: '1.0.0',
    status: 'online',
    features: [
      'Multi-Tenant Architecture',
      'Authentication & Authorization (RBAC)',
      'Student Management',
      'Teacher Management',
      'Academic Management (Classes, Subjects, Terms, Timetable)',
      'Attendance Tracking',
      'Examination & Grading System',
      'LMS (Courses, Lessons, Assignments)',
      'Fee & Finance Management',
      'Communication (Announcements)',
      'Analytics & Reports',
    ],
    endpoints: {
      health: '/health',
      auth: '/api/v1/auth',
      tenants: '/api/v1/tenants',
      students: '/api/v1/students',
      teachers: '/api/v1/teachers',
      academic: '/api/v1/academic',
      lms: '/api/v1/lms',
      finance: '/api/v1/finance',
      communication: '/api/v1/communication',
      exam: '/api/v1/exam',
      analytics: '/api/v1/analytics',
    },
  });
});

// API routes v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tenants', tenantRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/academic', academicRoutes);
app.use('/api/v1/lms', lmsRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/communication', communicationRoutes);
app.use('/api/v1/exam', examRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// 404 handler - MUST be after all other routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    availableEndpoints: {
      health: '/health',
      root: '/',
      api: '/api/v1/*'
    }
  });
});

// Global error handler
app.use(errorHandler);

// Start server
const PORT = config.PORT;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🎓  SCHOOL SAAS MULTI-TENANT SYSTEM                          ║
║   🚀  Server Status: RUNNING                                   ║
║   🌐  Port: ${PORT}                                               ║
║   🔧  Environment: ${config.NODE_ENV.toUpperCase().padEnd(14)}                          ║
║                                                                ║
║   📡  Endpoints:                                               ║
║   ├─ Health Check: /health                                     ║
║   ├─ API Root:     /                                           ║
║   ├─ Auth:         /api/v1/auth                                ║
║   ├─ Tenants:      /api/v1/tenants                             ║
║   ├─ Students:     /api/v1/students                            ║
║   ├─ Teachers:     /api/v1/teachers                            ║
║   ├─ Academic:     /api/v1/academic                            ║
║   ├─ LMS:          /api/v1/lms                                 ║
║   ├─ Finance:      /api/v1/finance                             ║
║   ├─ Communication:/api/v1/communication                       ║
║   ├─ Exam:         /api/v1/exam                                ║
║   └─ Analytics:    /api/v1/analytics                           ║
║                                                                ║
║   ✅  All modules loaded successfully!                         ║
║   📚  Database: PostgreSQL with Prisma ORM                     ║
║   🔐  Security: JWT, Helmet, Rate Limiting, CORS               ║
║   🏢  Multi-Tenancy: Row-Level Isolation                       ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

module.exports = app;

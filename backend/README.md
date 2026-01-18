# 🎓 School SaaS Enterprise - Multi-Tenant School Management System

> **World-Class, Production-Ready, Enterprise-Grade Multi-Tenant SaaS Platform**

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.9-blueviolet.svg)](https://www.prisma.io/)
[![Express](https://img.shields.io/badge/Express-4.18-lightgrey.svg)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🌟 Overview

A **fully-featured**, **production-ready**, **multi-tenant SaaS** school management system built with modern technologies. Designed to support **2000+ subscribing schools**, **100+ teachers per school**, and **thousands of students per school** with enterprise-grade security, scalability, and performance.

### ✨ Key Features

- ✅ **True Multi-Tenancy** - Complete tenant isolation at row level
- ✅ **Role-Based Access Control (RBAC)** - Super Admin, School Admin, Teacher, Student, Parent
- ✅ **Enterprise Authentication** - JWT-based with refresh tokens
- ✅ **Student Management** - Complete student lifecycle
- ✅ **Teacher Management** - Staff administration and tracking
- ✅ **Academic Management** - Classes, Subjects, Academic Years, Terms
- ✅ **Attendance System** - Daily attendance tracking
- ✅ **Examination System** - Exams, grading, and results
- ✅ **Learning Management System (LMS)** - Courses, lessons, assignments
- ✅ **Finance Management** - Fees, payments, billing
- ✅ **Communication Hub** - Announcements and notifications
- ✅ **Analytics & Reports** - Comprehensive school analytics
- ✅ **Timetable Management** - Class schedules
- ✅ **Audit Logging** - Complete activity tracking
- ✅ **Production Hardened** - Rate limiting, compression, security headers
- ✅ **Render-Ready** - Optimized for FREE tier deployment

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js 18.x LTS |
| **Framework** | Express.js 4.18+ |
| **Database** | PostgreSQL 15+ |
| **ORM** | Prisma 5.9+ |
| **Authentication** | JWT (jsonwebtoken) |
| **Validation** | express-validator |
| **Security** | Helmet, CORS, bcryptjs |
| **Performance** | Compression, Rate Limiting |

### Multi-Tenancy Model

```
┌─────────────────────────────────────────┐
│         Tenant (School)                 │
│  • Complete data isolation              │
│  • Row-level security                   │
│  • Subscription-based access            │
└─────────────────────────────────────────┘
           │
           ├─── Users (Admins, Teachers, Students)
           ├─── Students (with admission numbers)
           ├─── Teachers (with employee numbers)
           ├─── Classes & Subjects
           ├─── Academic Years & Terms
           ├─── Attendance Records
           ├─── Exams & Results
           ├─── LMS (Courses, Lessons, Assignments)
           ├─── Fees & Payments
           └─── Announcements
```

---

## 📦 Installation

### Prerequisites

- Node.js 18.x LTS
- PostgreSQL 15+
- npm 9.0+

### Local Development Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd school-saas-enterprise-pro

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your configuration

# 4. Set up database
npx prisma generate
npx prisma migrate deploy

# 5. Seed initial data (optional)
npm run prisma:seed

# 6. Start development server
npm run dev
```

---

## 🚀 Deployment to Render (FREE Tier)

### Step 1: Create PostgreSQL Database

1. Log in to [Render Dashboard](https://dashboard.render.com/)
2. Click **New +** → **PostgreSQL**
3. Configure:
   - **Name**: `school-saas-db`
   - **Database**: `school_saas`
   - **User**: (auto-generated)
   - **Region**: Choose closest to your users
   - **Plan**: **Free**
4. Click **Create Database**
5. **Copy the Internal Database URL** (starts with `postgresql://`)

### Step 2: Deploy Web Service

1. Click **New +** → **Web Service**
2. Connect your Git repository
3. Configure:
   - **Name**: `school-saas-api`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Root Directory**: (leave empty)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: **Free**

### Step 3: Set Environment Variables

Add these environment variables in Render:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_ENV` | `production` | Required |
| `DATABASE_URL` | `<Your Internal DB URL>` | From Step 1 |
| `JWT_SECRET` | `<Random 64-char string>` | Generate securely |
| `JWT_REFRESH_SECRET` | `<Random 64-char string>` | Generate securely |
| `JWT_EXPIRE` | `1h` | Token expiry |
| `JWT_REFRESH_EXPIRE` | `7d` | Refresh token expiry |
| `CORS_ORIGIN` | `*` | Or your frontend URL |

**Generate Secure Secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Step 4: Deploy

1. Click **Create Web Service**
2. Render will automatically:
   - Install dependencies (`npm install`)
   - Generate Prisma Client (`postinstall` hook)
   - Run migrations (`npm start` triggers checks)
   - Start the server
3. Wait for deployment (2-3 minutes)
4. Your API will be live at: `https://school-saas-api.onrender.com`

---

## 🔧 Configuration

### Environment Variables

See `.env.example` for all configuration options.

**Critical Settings for Production:**
- Generate strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Set appropriate `CORS_ORIGIN` for your frontend
- Use `NODE_ENV=production`
- Configure rate limiting based on expected traffic

---

## 📚 API Documentation

### Base URL
- **Production**: `https://your-app.onrender.com`
- **Development**: `http://localhost:3000`

### Endpoints Overview

| Module | Base Path | Description |
|--------|-----------|-------------|
| Health Check | `/health` | Server status |
| Authentication | `/api/v1/auth` | Login, register, refresh |
| Tenants | `/api/v1/tenants` | School management |
| Students | `/api/v1/students` | Student CRUD |
| Teachers | `/api/v1/teachers` | Teacher CRUD |
| Academic | `/api/v1/academic` | Classes, subjects, terms |
| LMS | `/api/v1/lms` | Courses, lessons, assignments |
| Finance | `/api/v1/finance` | Fees, payments |
| Communication | `/api/v1/communication` | Announcements |
| Exam | `/api/v1/exam` | Exams, results |
| Analytics | `/api/v1/analytics` | Reports, statistics |

### Authentication Flow

```bash
# 1. Register a school (creates tenant)
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "admin@school.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "SCHOOL_ADMIN",
  "schoolName": "ABC Academy",
  "schoolSlug": "abc-academy"
}

# 2. Login
POST /api/v1/auth/login
{
  "email": "admin@school.com",
  "password": "SecurePass123!"
}

# Response includes:
# - accessToken (1h expiry)
# - refreshToken (7d expiry)

# 3. Use accessToken in headers
GET /api/v1/students
Authorization: Bearer <accessToken>

# 4. Refresh when token expires
POST /api/v1/auth/refresh
{
  "refreshToken": "<refreshToken>"
}
```

---

## 🔐 Security Features

- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Password Hashing** - bcrypt with 10 rounds
- ✅ **Rate Limiting** - 100 requests per 15 minutes
- ✅ **Helmet** - Security headers
- ✅ **CORS** - Configurable origins
- ✅ **Input Validation** - express-validator
- ✅ **SQL Injection Prevention** - Prisma ORM
- ✅ **Tenant Isolation** - Middleware-enforced
- ✅ **Audit Logging** - All actions tracked

---

## 🧪 Testing

### Health Check

```bash
curl https://your-app.onrender.com/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-09T12:00:00.000Z",
  "environment": "production"
}
```

### Create Test Tenant

```bash
curl -X POST https://your-app.onrender.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@school.com",
    "password": "TestPass123!",
    "firstName": "Test",
    "lastName": "Admin",
    "role": "SCHOOL_ADMIN",
    "schoolName": "Test School",
    "schoolSlug": "test-school"
  }'
```

---

## 📊 Database Schema

### Core Entities

- **Tenant** - School/organization
- **User** - System users (admins, teachers, students)
- **Student** - Student profiles with admission details
- **Teacher** - Teacher profiles with employment details
- **Class** - Grade levels and sections
- **Subject** - Academic subjects
- **AcademicYear** - School years
- **Term** - Academic terms
- **Attendance** - Daily attendance records
- **Exam** - Examination definitions
- **ExamResult** - Student exam scores
- **Course** - LMS courses
- **Lesson** - Course content
- **Assignment** - Student assignments
- **Fee** - Fee structures
- **Payment** - Payment records
- **Announcement** - School communications

### Relationships

All entities are **tenant-scoped** with cascading deletes for data integrity.

---

## 🎯 Render FREE Tier Optimizations

This system is specifically optimized for Render's FREE tier constraints:

| Constraint | Optimization |
|------------|--------------|
| **512MB RAM** | Lightweight dependencies, no caching layers |
| **0.1 CPU** | Efficient queries, indexed database |
| **No background workers** | Synchronous operations only |
| **Sleep after inactivity** | Fast cold starts (<30s) |
| **Monthly restarts** | Stateless design, persistent DB |

---

## 🔄 Maintenance

### Running Migrations

```bash
# Generate migration
npx prisma migrate dev --name description

# Deploy to production
npx prisma migrate deploy
```

### Prisma Studio (Database GUI)

```bash
npm run prisma:studio
```

Access at: `http://localhost:5555`

---

## 📈 Scaling Considerations

### For 2000+ Schools

- **Database Indexing** - All tenant queries indexed
- **Connection Pooling** - Prisma manages connections
- **Query Optimization** - Select only required fields
- **Pagination** - All list endpoints paginated
- **Caching** - Add Redis when scaling beyond free tier

### Performance Tips

1. Use pagination on all list endpoints
2. Filter by tenantId at query level
3. Use Prisma's `select` to limit fields
4. Monitor slow queries with Prisma logging
5. Upgrade to paid Render plan for high traffic

---

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start with nodemon

# Production
npm start                # Start production server

# Database
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed database
npm run prisma:studio    # Open Prisma Studio

# Setup
npm run setup            # Complete setup (install + migrate + seed)
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue**: `TypeError: next is not a function`
- **Fixed**: Validation middleware properly implemented
- Validators are spread as arrays, not wrapped in function calls

**Issue**: Database connection fails
- Check `DATABASE_URL` format
- Ensure PostgreSQL is running
- Verify network access

**Issue**: Render deployment fails
- Verify Node version is `18.x`
- Check build logs for errors
- Ensure `postinstall` runs Prisma generate

**Issue**: CORS errors
- Set `CORS_ORIGIN` to your frontend URL
- Or use `*` for development

---

## 📄 License

MIT License - See LICENSE file for details

---

## 👥 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact: support@schoolsaas.com

---

## 🎉 Ready for Production!

This system is **fully production-ready** and can be deployed immediately to Render's FREE tier. All critical bugs have been fixed, security hardened, and optimized for enterprise use.

**Deploy with confidence! 🚀**

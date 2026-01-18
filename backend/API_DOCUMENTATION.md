# 📖 API Documentation - School SaaS Enterprise

Complete REST API documentation for all endpoints.

---

## Base URL

- **Production**: `https://your-app.onrender.com`
- **Development**: `http://localhost:3000`

---

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <access_token>
```

### Token Lifecycle

- **Access Token**: Expires in 1 hour
- **Refresh Token**: Expires in 7 days
- Use refresh token to get new access token without re-login

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

---

## Endpoints

## 1. Health & System

### GET /health
Check server status (public)

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-09T12:00:00.000Z",
  "environment": "production"
}
```

---

## 2. Authentication (`/api/v1/auth`)

### POST /api/v1/auth/register
Register new user and create tenant (public)

**Request Body:**
```json
{
  "email": "admin@school.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "SCHOOL_ADMIN",
  "phone": "+1234567890",
  "tenantId": null
}
```

**Validation:**
- Email: valid email format
- Password: min 8 chars, must contain uppercase, lowercase, number, special char
- Role: SCHOOL_ADMIN, TEACHER, STUDENT, PARENT

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@school.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "SCHOOL_ADMIN"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token"
    }
  }
}
```

---

### POST /api/v1/auth/login
User login (public)

**Request Body:**
```json
{
  "email": "admin@school.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@school.com",
      "role": "SCHOOL_ADMIN",
      "tenantId": "tenant_uuid"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token"
    }
  }
}
```

---

### POST /api/v1/auth/refresh
Refresh access token (public)

**Request Body:**
```json
{
  "refreshToken": "your_refresh_token"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new_jwt_token",
    "refreshToken": "new_refresh_token"
  }
}
```

---

### POST /api/v1/auth/logout
Logout user (protected)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### GET /api/v1/auth/profile
Get current user profile (protected)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "admin@school.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SCHOOL_ADMIN",
    "tenantId": "tenant_uuid",
    "tenant": {
      "id": "tenant_uuid",
      "name": "ABC School",
      "slug": "abc-school"
    }
  }
}
```

---

## 3. Tenants (`/api/v1/tenants`)

All tenant endpoints require authentication.

### POST /api/v1/tenants
Create new tenant (SUPER_ADMIN only)

**Request Body:**
```json
{
  "name": "ABC Academy",
  "slug": "abc-academy",
  "email": "contact@abc-academy.com",
  "phone": "+1234567890",
  "address": "123 Education St",
  "subscriptionPlan": "BASIC",
  "maxStudents": 500,
  "maxTeachers": 50
}
```

---

### GET /api/v1/tenants
List all tenants (SUPER_ADMIN only)

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `search`: Search by name or email

**Response:**
```json
{
  "success": true,
  "data": {
    "tenants": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

### GET /api/v1/tenants/:id
Get tenant details

---

### PUT /api/v1/tenants/:id
Update tenant (SUPER_ADMIN or SCHOOL_ADMIN)

---

### DELETE /api/v1/tenants/:id
Delete tenant (SUPER_ADMIN only)

---

## 4. Students (`/api/v1/students`)

All endpoints require authentication and tenant isolation.

### POST /api/v1/students
Create new student (SCHOOL_ADMIN only)

**Request Body:**
```json
{
  "admissionNumber": "STU2024001",
  "email": "student@example.com",
  "password": "Student123!",
  "firstName": "Jane",
  "lastName": "Smith",
  "classId": "class_uuid",
  "dateOfBirth": "2010-01-15",
  "gender": "Female",
  "bloodGroup": "O+",
  "address": "456 Student Ave",
  "guardianName": "Mr. Smith",
  "guardianPhone": "+1234567890",
  "guardianEmail": "parent@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "id": "uuid",
    "admissionNumber": "STU2024001",
    "user": {
      "email": "student@example.com",
      "firstName": "Jane",
      "lastName": "Smith"
    }
  }
}
```

---

### GET /api/v1/students
List all students (paginated)

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `classId`: Filter by class
- `status`: ACTIVE, GRADUATED, SUSPENDED, WITHDRAWN
- `search`: Search by name or admission number

---

### GET /api/v1/students/:id
Get student details

---

### PUT /api/v1/students/:id
Update student (SCHOOL_ADMIN only)

---

### DELETE /api/v1/students/:id
Delete student (SCHOOL_ADMIN only)

---

### GET /api/v1/students/:id/attendance
Get student attendance records

---

### GET /api/v1/students/:id/results
Get student exam results

---

### GET /api/v1/students/:id/fees
Get student fee status

---

## 5. Teachers (`/api/v1/teachers`)

### POST /api/v1/teachers
Create new teacher (SCHOOL_ADMIN only)

**Request Body:**
```json
{
  "employeeNumber": "TCHR001",
  "email": "teacher@example.com",
  "password": "Teacher123!",
  "firstName": "Robert",
  "lastName": "Johnson",
  "phone": "+1234567890",
  "qualification": "M.Ed",
  "specialization": "Mathematics"
}
```

---

### GET /api/v1/teachers
List all teachers

---

### GET /api/v1/teachers/:id
Get teacher details

---

### PUT /api/v1/teachers/:id
Update teacher

---

### DELETE /api/v1/teachers/:id
Delete teacher

---

### POST /api/v1/teachers/:id/assign-subject
Assign subject to teacher

**Request Body:**
```json
{
  "classSubjectId": "class_subject_uuid"
}
```

---

### GET /api/v1/teachers/:id/stats
Get teacher statistics

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSubjects": 3,
    "totalClasses": 2,
    "totalStudents": 85
  }
}
```

---

## 6. Academic (`/api/v1/academic`)

### Academic Years

#### POST /api/v1/academic/years
Create academic year

**Request Body:**
```json
{
  "name": "2024/2025",
  "startDate": "2024-09-01",
  "endDate": "2025-06-30",
  "isCurrent": true
}
```

#### GET /api/v1/academic/years
List academic years

#### PUT /api/v1/academic/years/:id
Update academic year

#### DELETE /api/v1/academic/years/:id
Delete academic year

---

### Terms

#### POST /api/v1/academic/terms
Create term

**Request Body:**
```json
{
  "academicYearId": "year_uuid",
  "name": "First Term",
  "startDate": "2024-09-01",
  "endDate": "2024-12-20",
  "isCurrent": true
}
```

#### GET /api/v1/academic/terms
List terms

---

### Classes

#### POST /api/v1/academic/classes
Create class

**Request Body:**
```json
{
  "academicYearId": "year_uuid",
  "name": "Grade 1",
  "arm": "A",
  "capacity": 40
}
```

#### GET /api/v1/academic/classes
List classes

---

### Subjects

#### POST /api/v1/academic/subjects
Create subject

**Request Body:**
```json
{
  "name": "Mathematics",
  "code": "MATH101",
  "description": "Basic mathematics"
}
```

#### GET /api/v1/academic/subjects
List subjects

---

### Timetable

#### POST /api/v1/academic/timetable
Create timetable entry

**Request Body:**
```json
{
  "classId": "class_uuid",
  "classSubjectId": "class_subject_uuid",
  "teacherId": "teacher_uuid",
  "dayOfWeek": "MONDAY",
  "startTime": "09:00",
  "endTime": "10:00",
  "room": "Room 101"
}
```

#### GET /api/v1/academic/timetable
Get timetable

**Query Parameters:**
- `classId`: Required
- `dayOfWeek`: Optional (MONDAY, TUESDAY, etc.)

---

## 7. Attendance

#### POST /api/v1/academic/attendance
Mark attendance

**Request Body:**
```json
{
  "studentId": "student_uuid",
  "termId": "term_uuid",
  "date": "2024-01-15",
  "status": "PRESENT",
  "remarks": "On time"
}
```

**Status Values:**
- PRESENT
- ABSENT
- LATE
- EXCUSED

---

## 8. Exams (`/api/v1/exam`)

### POST /api/v1/exam/exams
Create exam

**Request Body:**
```json
{
  "termId": "term_uuid",
  "classSubjectId": "class_subject_uuid",
  "name": "Mid-Term Mathematics",
  "type": "MIDTERM",
  "totalMarks": 100,
  "passingMarks": 40,
  "date": "2024-03-15"
}
```

**Exam Types:**
- CA1, CA2
- MIDTERM
- FINAL
- PRACTICAL

---

### POST /api/v1/exam/results
Submit exam result

**Request Body:**
```json
{
  "examId": "exam_uuid",
  "studentId": "student_uuid",
  "marksObtained": 85,
  "grade": "A",
  "remarks": "Excellent performance"
}
```

---

### GET /api/v1/exam/results
Get exam results

**Query Parameters:**
- `examId`: Filter by exam
- `studentId`: Filter by student
- `classId`: Filter by class

---

## 9. LMS (`/api/v1/lms`)

### Courses

#### POST /api/v1/lms/courses
Create course

**Request Body:**
```json
{
  "subjectId": "subject_uuid",
  "teacherId": "teacher_uuid",
  "title": "Introduction to Algebra",
  "description": "Basic algebra concepts",
  "thumbnail": "https://example.com/image.jpg",
  "isPublished": true
}
```

---

### Lessons

#### POST /api/v1/lms/lessons
Create lesson

**Request Body:**
```json
{
  "courseId": "course_uuid",
  "title": "Variables and Constants",
  "content": "Lesson content...",
  "type": "VIDEO",
  "fileUrl": "https://example.com/video.mp4",
  "duration": 30,
  "order": 1
}
```

**Lesson Types:**
- VIDEO
- PDF
- TEXT
- LINK

---

### Assignments

#### POST /api/v1/lms/assignments
Create assignment

**Request Body:**
```json
{
  "courseId": "course_uuid",
  "title": "Solve Equations",
  "description": "Solve the given equations",
  "dueDate": "2024-02-01",
  "totalMarks": 50,
  "fileUrl": "https://example.com/assignment.pdf"
}
```

---

#### POST /api/v1/lms/assignments/:id/submit
Submit assignment (STUDENT only)

**Request Body:**
```json
{
  "content": "My solution...",
  "fileUrl": "https://example.com/submission.pdf"
}
```

---

#### POST /api/v1/lms/assignments/:id/grade
Grade assignment (TEACHER only)

**Request Body:**
```json
{
  "submissionId": "submission_uuid",
  "marksObtained": 45,
  "feedback": "Good work, minor errors in question 3"
}
```

---

## 10. Finance (`/api/v1/finance`)

### Fees

#### POST /api/v1/finance/fees
Create fee structure

**Request Body:**
```json
{
  "name": "Tuition Fee",
  "type": "TUITION",
  "amount": 50000,
  "description": "Annual tuition",
  "isActive": true
}
```

**Fee Types:**
- TUITION
- TRANSPORT
- LIBRARY
- SPORTS
- EXAM
- OTHER

---

#### POST /api/v1/finance/fees/:id/assign
Assign fee to students

**Request Body:**
```json
{
  "studentIds": ["uuid1", "uuid2"],
  "amountDue": 50000,
  "dueDate": "2024-03-01"
}
```

---

### Payments

#### POST /api/v1/finance/payments
Record payment

**Request Body:**
```json
{
  "studentId": "student_uuid",
  "amount": 50000,
  "method": "BANK_TRANSFER",
  "referenceNumber": "PAY20240001",
  "description": "Tuition fee payment"
}
```

**Payment Methods:**
- CASH
- BANK_TRANSFER
- CARD
- WALLET
- OTHER

---

#### GET /api/v1/finance/reports
Get financial reports

**Query Parameters:**
- `startDate`: ISO date
- `endDate`: ISO date
- `type`: REVENUE, EXPENSES, OUTSTANDING

---

## 11. Communication (`/api/v1/communication`)

### POST /api/v1/communication/announcements
Create announcement

**Request Body:**
```json
{
  "title": "School Closure Notice",
  "content": "School will be closed on Monday due to public holiday",
  "target": "ALL",
  "targetId": null,
  "isPublished": true
}
```

**Target Types:**
- ALL
- STUDENTS
- TEACHERS
- PARENTS
- SPECIFIC_CLASS (provide targetId as classId)

---

### GET /api/v1/communication/announcements
List announcements

**Query Parameters:**
- `target`: Filter by target
- `isPublished`: true/false

---

## 12. Analytics (`/api/v1/analytics`)

### GET /api/v1/analytics/dashboard
Get dashboard statistics (SCHOOL_ADMIN)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalStudents": 850,
    "totalTeachers": 45,
    "totalClasses": 24,
    "activeStudents": 840,
    "attendanceToday": {
      "present": 820,
      "absent": 20,
      "rate": 97.6
    },
    "revenueThisMonth": 2500000,
    "outstandingFees": 350000
  }
}
```

---

### GET /api/v1/analytics/attendance
Attendance analytics

**Query Parameters:**
- `startDate`: ISO date
- `endDate`: ISO date
- `classId`: Optional

---

### GET /api/v1/analytics/academic
Academic performance analytics

**Query Parameters:**
- `termId`: Required
- `classId`: Optional

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (no token or invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate entry) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |

---

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100
- **Header**: `X-RateLimit-Remaining`

When limit exceeded:
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
```
?page=1&limit=20
```

**Response Format:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8,
      "hasMore": true
    }
  }
}
```

---

## Testing with cURL

### Example: Complete Flow

```bash
# 1. Register
curl -X POST https://your-app.onrender.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "Test123!@#",
    "firstName": "Admin",
    "lastName": "User",
    "role": "SCHOOL_ADMIN"
  }'

# 2. Login
TOKEN=$(curl -X POST https://your-app.onrender.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com", "password": "Test123!@#"}' \
  | jq -r '.data.tokens.accessToken')

# 3. Get Profile
curl https://your-app.onrender.com/api/v1/auth/profile \
  -H "Authorization: Bearer $TOKEN"

# 4. List Students
curl https://your-app.onrender.com/api/v1/students?page=1&limit=10 \
  -H "Authorization: Bearer $TOKEN"
```

---

## Postman Collection

Import this base URL as environment variable:
```
base_url = https://your-app.onrender.com
```

Set authorization to Bearer Token with `{{accessToken}}` variable.

---

## WebSocket Support

Currently not implemented. All operations are REST-based.

Future versions may include:
- Real-time notifications
- Live attendance updates
- Chat functionality

---

## Versioning

Current version: **v1**

All endpoints prefixed with `/api/v1/`

Future versions will use `/api/v2/`, etc.

---

## Support

For API issues:
- Email: api-support@schoolsaas.com
- GitHub Issues: <repo-url>
- Response time: 24-48 hours

---

**Last Updated**: January 2024
**Version**: 1.0.0

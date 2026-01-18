const prisma = require('../../config/database');
const AppError = require('../../utils/AppError');
const bcrypt = require('bcryptjs');
const config = require('../../config');

class StudentService {
  async createStudent(data, tenantId) {
    const { email, password, firstName, lastName, classId, dateOfBirth, gender, guardianName, guardianPhone, guardianEmail } = data;

    // Generate admission number
    const count = await prisma.student.count({ where: { tenantId } });
    const admissionNumber = `ADM${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;

    // Create user account
    const hashedPassword = await bcrypt.hash(password, config.BCRYPT_ROUNDS);
    
    const user = await prisma.user.create({
      data: {
        tenantId,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'STUDENT',
      },
    });

    // Create student profile
    const student = await prisma.student.create({
      data: {
        tenantId,
        userId: user.id,
        classId,
        admissionNumber,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        guardianName,
        guardianPhone,
        guardianEmail,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        class: true,
      },
    });

    return student;
  }

  async getAllStudents(tenantId, filters, page, pageSize) {
    const skip = (page - 1) * pageSize;
    const where = { tenantId };

    if (filters.classId) where.classId = filters.classId;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { admissionNumber: { contains: filters.search, mode: 'insensitive' } },
        { user: { firstName: { contains: filters.search, mode: 'insensitive' } } },
        { user: { lastName: { contains: filters.search, mode: 'insensitive' } } },
      ];
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          class: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.student.count({ where }),
    ]);

    return { students, total };
  }

  async getStudentById(studentId, tenantId) {
    const student = await prisma.student.findFirst({
      where: { id: studentId, tenantId },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true } },
        class: true,
        fees: { include: { fee: true } },
      },
    });

    if (!student) throw new AppError('Student not found', 404);
    return student;
  }

  async updateStudent(studentId, tenantId, data) {
    const student = await prisma.student.findFirst({
      where: { id: studentId, tenantId },
    });

    if (!student) throw new AppError('Student not found', 404);

    const updated = await prisma.student.update({
      where: { id: studentId },
      data,
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        class: true,
      },
    });

    return updated;
  }

  async deleteStudent(studentId, tenantId) {
    const student = await prisma.student.findFirst({
      where: { id: studentId, tenantId },
    });

    if (!student) throw new AppError('Student not found', 404);

    await prisma.user.delete({ where: { id: student.userId } });
    return true;
  }
}

module.exports = new StudentService();

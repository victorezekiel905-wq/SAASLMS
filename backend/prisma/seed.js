const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // ==============================================
  // 1. CREATE SUPER ADMIN (SaaS Owner)
  // ==============================================
  console.log('👤 Creating Super Admin...');
  
  const superAdminPassword = await bcrypt.hash('SuperAdmin@123', 10);
  
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@schoolsaas.com' },
    update: {},
    create: {
      email: 'admin@schoolsaas.com',
      password: superAdminPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true,
    },
  });
  
  console.log('✅ Super Admin created:', superAdmin.email);

  // ==============================================
  // 2. CREATE DEMO TENANT (Greenfield International School)
  // ==============================================
  console.log('\n🏫 Creating demo tenant...');
  
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'greenfield-international' },
    update: {},
    create: {
      name: 'Greenfield International School',
      slug: 'greenfield-international',
      email: 'info@greenfield.edu',
      phone: '+1-234-567-8900',
      address: '123 Education Street, Knowledge City, ST 12345',
      subscriptionPlan: 'PRO',
      subscriptionStatus: 'ACTIVE',
      maxStudents: 500,
      maxTeachers: 100,
      maxStorage: 10485760, // 10GB
      isActive: true,
    },
  });
  
  console.log('✅ Tenant created:', tenant.name);

  // ==============================================
  // 3. CREATE ACADEMIC YEAR & TERMS
  // ==============================================
  console.log('\n📅 Creating academic year and terms...');
  
  const academicYear = await prisma.academicYear.create({
    data: {
      tenantId: tenant.id,
      name: '2024/2025',
      startDate: new Date('2024-09-01'),
      endDate: new Date('2025-06-30'),
      isCurrent: true,
    },
  });

  const term1 = await prisma.term.create({
    data: {
      tenantId: tenant.id,
      academicYearId: academicYear.id,
      name: 'First Term',
      startDate: new Date('2024-09-01'),
      endDate: new Date('2024-12-15'),
      isCurrent: true,
    },
  });

  await prisma.term.create({
    data: {
      tenantId: tenant.id,
      academicYearId: academicYear.id,
      name: 'Second Term',
      startDate: new Date('2025-01-07'),
      endDate: new Date('2025-04-15'),
      isCurrent: false,
    },
  });

  await prisma.term.create({
    data: {
      tenantId: tenant.id,
      academicYearId: academicYear.id,
      name: 'Third Term',
      startDate: new Date('2025-04-20'),
      endDate: new Date('2025-06-30'),
      isCurrent: false,
    },
  });
  
  console.log('✅ Academic year and terms created');

  // ==============================================
  // 4. CREATE CLASSES
  // ==============================================
  console.log('\n🎓 Creating classes...');
  
  const classes = await Promise.all([
    prisma.class.create({
      data: {
        tenantId: tenant.id,
        academicYearId: academicYear.id,
        name: 'Grade 1',
        arm: 'A',
        capacity: 30,
      },
    }),
    prisma.class.create({
      data: {
        tenantId: tenant.id,
        academicYearId: academicYear.id,
        name: 'Grade 2',
        arm: 'A',
        capacity: 30,
      },
    }),
    prisma.class.create({
      data: {
        tenantId: tenant.id,
        academicYearId: academicYear.id,
        name: 'Grade 3',
        arm: 'A',
        capacity: 35,
      },
    }),
  ]);
  
  console.log(`✅ ${classes.length} classes created`);

  // ==============================================
  // 5. CREATE SUBJECTS
  // ==============================================
  console.log('\n📚 Creating subjects...');
  
  const subjects = await Promise.all([
    prisma.subject.create({
      data: {
        tenantId: tenant.id,
        name: 'Mathematics',
        code: 'MATH101',
        description: 'Elementary Mathematics',
      },
    }),
    prisma.subject.create({
      data: {
        tenantId: tenant.id,
        name: 'English Language',
        code: 'ENG101',
        description: 'English Language and Literature',
      },
    }),
    prisma.subject.create({
      data: {
        tenantId: tenant.id,
        name: 'Science',
        code: 'SCI101',
        description: 'General Science',
      },
    }),
    prisma.subject.create({
      data: {
        tenantId: tenant.id,
        name: 'Social Studies',
        code: 'SOC101',
        description: 'Social Studies and History',
      },
    }),
  ]);
  
  console.log(`✅ ${subjects.length} subjects created`);

  // ==============================================
  // 6. CREATE SCHOOL ADMIN
  // ==============================================
  console.log('\n👨‍💼 Creating school admin...');
  
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  
  const schoolAdmin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'schooladmin@greenfield.edu',
      password: adminPassword,
      firstName: 'John',
      lastName: 'Administrator',
      phone: '+1-234-567-8901',
      role: 'SCHOOL_ADMIN',
      isActive: true,
      isVerified: true,
    },
  });
  
  console.log('✅ School Admin created:', schoolAdmin.email);

  // ==============================================
  // 7. CREATE TEACHERS
  // ==============================================
  console.log('\n👩‍🏫 Creating teachers...');
  
  const teacherPassword = await bcrypt.hash('Teacher@123', 10);
  
  const teacher1User = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'teacher1@greenfield.edu',
      password: teacherPassword,
      firstName: 'Emily',
      lastName: 'Johnson',
      phone: '+1-234-567-8902',
      role: 'TEACHER',
      isActive: true,
      isVerified: true,
    },
  });

  const teacher1 = await prisma.teacher.create({
    data: {
      tenantId: tenant.id,
      userId: teacher1User.id,
      employeeNumber: 'TCH001',
      qualification: 'B.Ed in Mathematics',
      specialization: 'Mathematics',
      status: 'ACTIVE',
    },
  });

  const teacher2User = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'teacher2@greenfield.edu',
      password: teacherPassword,
      firstName: 'Michael',
      lastName: 'Brown',
      phone: '+1-234-567-8903',
      role: 'TEACHER',
      isActive: true,
      isVerified: true,
    },
  });

  const teacher2 = await prisma.teacher.create({
    data: {
      tenantId: tenant.id,
      userId: teacher2User.id,
      employeeNumber: 'TCH002',
      qualification: 'M.A. in English',
      specialization: 'English Language',
      status: 'ACTIVE',
    },
  });
  
  console.log(`✅ 2 teachers created`);

  // ==============================================
  // 8. ASSIGN SUBJECTS TO CLASSES
  // ==============================================
  console.log('\n📝 Assigning subjects to classes...');
  
  const classSubjects = [];
  for (const cls of classes) {
    for (const subject of subjects) {
      const teacher = subject.code === 'MATH101' ? teacher1.id : teacher2.id;
      const cs = await prisma.classSubject.create({
        data: {
          tenantId: tenant.id,
          classId: cls.id,
          subjectId: subject.id,
          teacherId: teacher,
        },
      });
      classSubjects.push(cs);
    }
  }
  
  console.log(`✅ ${classSubjects.length} subject assignments created`);

  // ==============================================
  // 9. CREATE STUDENTS
  // ==============================================
  console.log('\n👦 Creating students...');
  
  const studentPassword = await bcrypt.hash('Student@123', 10);
  
  const students = [];
  for (let i = 1; i <= 10; i++) {
    const studentUser = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: `student${i}@greenfield.edu`,
        password: studentPassword,
        firstName: `Student${i}`,
        lastName: 'Demo',
        role: 'STUDENT',
        isActive: true,
        isVerified: true,
      },
    });

    const student = await prisma.student.create({
      data: {
        tenantId: tenant.id,
        userId: studentUser.id,
        classId: classes[i % 3].id,
        admissionNumber: `ADM2024${String(i).padStart(3, '0')}`,
        rollNumber: String(i),
        dateOfBirth: new Date('2015-01-01'),
        gender: i % 2 === 0 ? 'Male' : 'Female',
        guardianName: `Guardian ${i}`,
        guardianPhone: `+1-234-567-89${10 + i}`,
        guardianEmail: `guardian${i}@example.com`,
        status: 'ACTIVE',
      },
    });

    students.push(student);
  }
  
  console.log(`✅ ${students.length} students created`);

  // ==============================================
  // 10. CREATE LMS COURSES
  // ==============================================
  console.log('\n💻 Creating LMS courses...');
  
  const course = await prisma.course.create({
    data: {
      tenantId: tenant.id,
      subjectId: subjects[0].id, // Mathematics
      teacherId: teacher1.id,
      title: 'Introduction to Mathematics',
      description: 'Basic mathematics concepts for beginners',
      isPublished: true,
    },
  });

  await prisma.lesson.create({
    data: {
      tenantId: tenant.id,
      courseId: course.id,
      title: 'Numbers and Counting',
      content: 'Learn basic numbers from 1 to 100',
      type: 'TEXT',
      order: 1,
      isPublished: true,
    },
  });

  const assignment = await prisma.assignment.create({
    data: {
      tenantId: tenant.id,
      courseId: course.id,
      title: 'Basic Addition Practice',
      description: 'Complete 20 addition problems',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      totalMarks: 20,
    },
  });
  
  console.log('✅ Course, lesson, and assignment created');

  // ==============================================
  // 11. CREATE FEES
  // ==============================================
  console.log('\n💰 Creating fees...');
  
  const fees = await Promise.all([
    prisma.fee.create({
      data: {
        tenantId: tenant.id,
        name: 'Tuition Fee',
        type: 'TUITION',
        amount: 5000,
        description: 'Annual tuition fee',
        isActive: true,
      },
    }),
    prisma.fee.create({
      data: {
        tenantId: tenant.id,
        name: 'Library Fee',
        type: 'LIBRARY',
        amount: 500,
        description: 'Annual library access fee',
        isActive: true,
      },
    }),
  ]);

  // Assign fees to first 3 students
  for (let i = 0; i < 3; i++) {
    await prisma.studentFee.create({
      data: {
        tenantId: tenant.id,
        studentId: students[i].id,
        feeId: fees[0].id,
        amountDue: 5000,
        amountPaid: 0,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'PENDING',
      },
    });
  }
  
  console.log('✅ Fees created and assigned');

  // ==============================================
  // 12. CREATE ANNOUNCEMENTS
  // ==============================================
  console.log('\n📢 Creating announcements...');
  
  await prisma.announcement.create({
    data: {
      tenantId: tenant.id,
      title: 'Welcome to the New Academic Year!',
      content: 'We are excited to welcome all students and staff to the 2024/2025 academic year.',
      target: 'ALL',
      isPublished: true,
      publishedAt: new Date(),
    },
  });
  
  console.log('✅ Announcement created');

  // ==============================================
  // 13. CREATE EXAMS AND RESULTS (Sample)
  // ==============================================
  console.log('\n📊 Creating sample exams and results...');
  
  const exam = await prisma.exam.create({
    data: {
      tenantId: tenant.id,
      termId: term1.id,
      classSubjectId: classSubjects[0].id, // Math for first class
      name: 'Mid-Term Mathematics Exam',
      type: 'MIDTERM',
      totalMarks: 100,
      passingMarks: 50,
      date: new Date('2024-10-15'),
    },
  });

  // Create results for first 3 students
  for (let i = 0; i < 3; i++) {
    const marks = 60 + Math.floor(Math.random() * 30); // Random marks between 60-90
    const percentage = marks;
    let grade = 'F';
    if (percentage >= 90) grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';
    else if (percentage >= 50) grade = 'E';

    await prisma.examResult.create({
      data: {
        tenantId: tenant.id,
        examId: exam.id,
        studentId: students[i].id,
        marksObtained: marks,
        grade,
        remarks: 'Good performance',
      },
    });
  }
  
  console.log('✅ Exam and results created');

  // ==============================================
  // 14. CREATE AUDIT LOG SAMPLE
  // ==============================================
  console.log('\n📝 Creating audit log entry...');
  
  await prisma.auditLog.create({
    data: {
      tenantId: tenant.id,
      userId: superAdmin.id,
      action: 'SEED_DATABASE',
      entity: 'System',
      changes: {
        message: 'Database seeded with demo data',
        timestamp: new Date().toISOString(),
      },
    },
  });
  
  console.log('✅ Audit log entry created');

  // ==============================================
  // SUMMARY
  // ==============================================
  console.log('\n' + '='.repeat(60));
  console.log('✨ DATABASE SEEDING COMPLETED SUCCESSFULLY! ✨');
  console.log('='.repeat(60));
  console.log('\n📊 Summary:');
  console.log(`   ✓ 1 Super Admin`);
  console.log(`   ✓ 1 Tenant (School)`);
  console.log(`   ✓ 1 School Admin`);
  console.log(`   ✓ 2 Teachers`);
  console.log(`   ✓ ${students.length} Students`);
  console.log(`   ✓ ${classes.length} Classes`);
  console.log(`   ✓ ${subjects.length} Subjects`);
  console.log(`   ✓ 1 Academic Year with 3 Terms`);
  console.log(`   ✓ ${classSubjects.length} Subject Assignments`);
  console.log(`   ✓ 1 LMS Course with Lesson & Assignment`);
  console.log(`   ✓ 2 Fee Types`);
  console.log(`   ✓ 1 Announcement`);
  console.log(`   ✓ 1 Exam with Sample Results`);
  
  console.log('\n🔑 Default Login Credentials:');
  console.log('\n   Super Admin:');
  console.log('   Email: admin@schoolsaas.com');
  console.log('   Password: SuperAdmin@123');
  
  console.log('\n   School Admin:');
  console.log('   Email: schooladmin@greenfield.edu');
  console.log('   Password: Admin@123');
  
  console.log('\n   Teacher:');
  console.log('   Email: teacher1@greenfield.edu');
  console.log('   Password: Teacher@123');
  
  console.log('\n   Student:');
  console.log('   Email: student1@greenfield.edu');
  console.log('   Password: Student@123');
  
  console.log('\n' + '='.repeat(60));
  console.log('🚀 Your School SaaS is ready to use!');
  console.log('='.repeat(60) + '\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

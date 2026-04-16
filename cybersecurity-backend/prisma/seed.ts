import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

// Helper function to hash password
const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

async function main() {
  console.log('🌱 Starting database seeding...');

  // Get admin credentials from environment or use defaults
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@cybersecurity.dev';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeThisPassword123!';

  // Check if admin user already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
  });

  if (existingAdmin) {
    console.log('✅ Admin user already exists');
    return;
  }

  // Create admin user
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  
  const adminUser = await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: 'System Administrator',
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Admin user created:', {
    id: adminUser.id,
    email: adminUser.email,
    role: adminUser.role,
  });

  // Create some sample resources for testing
  const sampleResources = [
    {
      title: 'Ethical Hacking Fundamentals',
      description: 'Introduction to ethical hacking concepts and methodologies',
      type: 'VIDEO',
      fileUrl: '/uploads/videos/ethical-hacking-intro.mp4',
      fileName: 'ethical-hacking-intro.mp4',
      fileSize: 10240000, // 10MB
      fileType: 'video/mp4',
      category: 'Ethical Hacking',
      tags: 'beginner,fundamentals,hacking', // Comma-separated string for SQLite
      isPublished: true,
      isProtected: false,
      uploadedById: adminUser.id,
    },
    {
      title: 'Linux Security Cheat Sheet',
      description: 'Essential Linux commands for security professionals',
      type: 'PDF',
      fileUrl: '/uploads/pdfs/linux-security-cheatsheet.pdf',
      fileName: 'linux-security-cheatsheet.pdf',
      fileSize: 2048000, // 2MB
      fileType: 'application/pdf',
      category: 'Linux Security',
      tags: 'linux,cheatsheet,security', // Comma-separated string for SQLite
      isPublished: true,
      isProtected: false,
      uploadedById: adminUser.id,
    },
    {
      title: 'Network Penetration Testing Guide',
      description: 'Comprehensive guide to network penetration testing',
      type: 'PDF',
      fileUrl: '/uploads/pdfs/network-pentest-guide.pdf',
      fileName: 'network-pentest-guide.pdf',
      fileSize: 5120000, // 5MB
      fileType: 'application/pdf',
      category: 'Network Security',
      tags: 'network,pentesting,guide', // Comma-separated string for SQLite
      isPublished: true,
      isProtected: true,
      uploadedById: adminUser.id,
    },
  ];

  for (const resourceData of sampleResources) {
    const resource = await prisma.resource.create({
      data: resourceData,
    });
    console.log(`✅ Sample resource created: ${resource.title}`);
  }

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((error) => {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
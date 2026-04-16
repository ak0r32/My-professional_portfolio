// Check if admin user exists in the database
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAdminUser() {
  try {
    console.log('Checking database for admin user...\n');
    
    // Check all users
    const users = await prisma.user.findMany();
    console.log('All users in database:');
    console.log(JSON.stringify(users, null, 2));
    
    // Check specific admin user
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@cybersecurity.dev' }
    });
    
    console.log('\nAdmin user details:');
    console.log(JSON.stringify(adminUser, null, 2));
    
    if (adminUser) {
      console.log('\n✅ Admin user exists in database');
      console.log(`Email: ${adminUser.email}`);
      console.log(`Role: ${adminUser.role}`);
      console.log(`Active: ${adminUser.isActive}`);
    } else {
      console.log('\n❌ Admin user NOT found in database');
      console.log('You need to run the database seed:');
      console.log('cd cybersecurity-backend');
      console.log('npx prisma db seed');
    }
    
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdminUser();
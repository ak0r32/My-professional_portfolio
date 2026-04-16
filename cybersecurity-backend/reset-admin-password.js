// Reset admin password to something simpler
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function resetAdminPassword() {
  try {
    console.log('Resetting admin password...\n');
    
    // Find admin user
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@cybersecurity.dev' }
    });
    
    if (!adminUser) {
      console.log('❌ Admin user not found');
      return;
    }
    
    console.log('Current admin user:', {
      id: adminUser.id,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive,
    });
    
    // New password
    const newPassword = 'Admin123!';
    console.log(`\nNew password: ${newPassword}`);
    
    // Hash the new password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);
    
    // Update the password
    await prisma.user.update({
      where: { id: adminUser.id },
      data: { passwordHash }
    });
    
    console.log('\n✅ Admin password reset successfully!');
    console.log('New credentials:');
    console.log('Email: admin@cybersecurity.dev');
    console.log('Password: Admin123!');
    
    // Test the new password
    console.log('\nTesting new password...');
    const isValid = await bcrypt.compare(newPassword, passwordHash);
    console.log(`Password verification: ${isValid ? '✅' : '❌'}`);
    
  } catch (error) {
    console.error('Error resetting password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdminPassword();
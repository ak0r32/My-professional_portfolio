// Check database contents
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  console.log('🔍 Checking database contents...\n');

  try {
    // Check users
    const users = await prisma.user.findMany();
    console.log(`👥 Users: ${users.length}`);
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.role}) - Active: ${user.isActive}`);
    });

    // Check resources
    const resources = await prisma.resource.findMany({
      include: {
        uploadedBy: {
          select: {
            email: true,
            name: true,
          }
        }
      }
    });
    
    console.log(`\n📚 Resources: ${resources.length}`);
    resources.forEach(resource => {
      console.log(`   - ${resource.title} (${resource.type})`);
      console.log(`     Category: ${resource.category}, Published: ${resource.isPublished}`);
      console.log(`     Uploaded by: ${resource.uploadedBy?.email || 'Unknown'}`);
      console.log(`     Created: ${new Date(resource.createdAt).toLocaleDateString()}`);
    });

    // Check resources with different filters
    console.log('\n🔎 Resource filters:');
    
    const publishedResources = await prisma.resource.findMany({
      where: { isPublished: true }
    });
    console.log(`   Published resources: ${publishedResources.length}`);

    const videoResources = await prisma.resource.findMany({
      where: { type: 'VIDEO' }
    });
    console.log(`   Video resources: ${videoResources.length}`);

    const pdfResources = await prisma.resource.findMany({
      where: { type: 'PDF' }
    });
    console.log(`   PDF resources: ${pdfResources.length}`);

    console.log('\n📊 Database check complete!');

  } catch (error) {
    console.error('❌ Database check error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
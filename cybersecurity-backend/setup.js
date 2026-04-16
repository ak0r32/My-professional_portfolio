const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('========================================');
console.log('Cybersecurity Backend Setup Script');
console.log('========================================\n');

try {
  console.log('Step 1: Checking Node.js version...');
  const nodeVersion = execSync('node --version').toString().trim();
  console.log(nodeVersion);
  
  console.log('\nStep 2: Installing dependencies (if needed)...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('\nStep 3: Generating Prisma client...');
  // Try to run prisma generate using the local node_modules
  const prismaPath = path.join(__dirname, 'node_modules', '.bin', 'prisma');
  if (fs.existsSync(prismaPath + '.cmd') || fs.existsSync(prismaPath)) {
    execSync(`"${prismaPath}" generate`, { stdio: 'inherit' });
  } else {
    console.log('Prisma not found in node_modules/.bin, trying npx...');
    execSync('npx prisma generate', { stdio: 'inherit' });
  }
  
  console.log('\nStep 4: Setting up environment...');
  const envExamplePath = path.join(__dirname, '.env.example');
  const envPath = path.join(__dirname, '.env');
  
  if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
    console.log('Creating .env file from .env.example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('\n⚠️  IMPORTANT: Please edit .env file with your configuration:');
    console.log('  1. DATABASE_URL - Your PostgreSQL connection string');
    console.log('  2. JWT_SECRET - Random 32+ character string');
    console.log('  3. JWT_REFRESH_SECRET - Another random 32+ character string');
    console.log('\nPress Enter after editing .env file...');
    process.stdin.read();
  }
  
  console.log('\nStep 5: Running database migrations...');
  console.log('Note: You need PostgreSQL running and DATABASE_URL configured in .env');
  
  // Check if we should use SQLite instead for easier setup
  const envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const useSqlite = envContent.includes('sqlite') || !envContent.includes('postgresql');
  
  if (useSqlite) {
    console.log('Using SQLite database (simpler setup)...');
    // Update schema to use SQLite
    const schemaPath = path.join(__dirname, 'prisma', 'schema.prisma');
    let schemaContent = fs.readFileSync(schemaPath, 'utf8');
    schemaContent = schemaContent.replace(
      'provider = "postgresql"',
      'provider = "sqlite"'
    ).replace(
      'url      = env("DATABASE_URL")',
      'url      = "file:./dev.db"'
    );
    fs.writeFileSync(schemaPath, schemaContent);
    
    // Regenerate client
    console.log('Regenerating Prisma client for SQLite...');
    if (fs.existsSync(prismaPath + '.cmd') || fs.existsSync(prismaPath)) {
      execSync(`"${prismaPath}" generate`, { stdio: 'inherit' });
    } else {
      execSync('npx prisma generate', { stdio: 'inherit' });
    }
  }
  
  // Run migrations
  if (fs.existsSync(prismaPath + '.cmd') || fs.existsSync(prismaPath)) {
    execSync(`"${prismaPath}" migrate dev --name init`, { stdio: 'inherit' });
  } else {
    execSync('npx prisma migrate dev --name init', { stdio: 'inherit' });
  }
  
  console.log('\nStep 6: Seeding database with admin user...');
  execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' });
  
  console.log('\nStep 7: Starting development server...');
  console.log('\n✅ Setup completed successfully!');
  console.log('\nNext steps:');
  console.log('1. Backend will run on: http://localhost:5000');
  console.log('2. Check health endpoint: http://localhost:5000/health');
  console.log('3. Use admin credentials from .env file to login');
  console.log('4. Start frontend in another terminal: cd ../portfolio-website && npm run dev');
  console.log('\nPress Ctrl+C to stop the server\n');
  
  execSync('npm run dev', { stdio: 'inherit' });
  
} catch (error) {
  console.error('\n❌ Setup failed:', error.message);
  console.log('\nTroubleshooting tips:');
  console.log('1. If using PostgreSQL, make sure it\'s running');
  console.log('2. Check DATABASE_URL in .env file');
  console.log('3. Try using SQLite for simpler setup (edit .env)');
  console.log('4. Run commands manually in Command Prompt (not PowerShell)');
  process.exit(1);
}
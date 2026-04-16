const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('========================================');
console.log('Simple Cybersecurity Backend Setup');
console.log('========================================\n');

// Function to run command and capture output
function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    console.log(`Running: ${command} ${args.join(' ')}`);
    const proc = spawn(command, args, { 
      stdio: 'inherit',
      shell: true,
      ...options 
    });
    
    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
    
    proc.on('error', reject);
  });
}

async function setup() {
  try {
    console.log('Step 1: Checking setup...');
    
    // Check if .env exists, create from example if not
    if (!fs.existsSync('.env') && fs.existsSync('.env.example')) {
      console.log('Creating .env file from .env.example...');
      fs.copyFileSync('.env.example', '.env');
      console.log('✅ .env file created');
      console.log('\nNote: Using SQLite database for simpler setup');
      console.log('Edit .env if you want to use PostgreSQL instead\n');
    }
    
    console.log('\nStep 2: Generating Prisma client...');
    // Try to run prisma using the local binary
    const prismaBin = path.join('node_modules', '.bin', 'prisma');
    
    if (fs.existsSync(prismaBin) || fs.existsSync(prismaBin + '.cmd')) {
      await runCommand('node', [prismaBin, 'generate']);
    } else {
      console.log('Using npx to run prisma...');
      await runCommand('npx.cmd', ['prisma', 'generate']);
    }
    
    console.log('\nStep 3: Creating database and running migrations...');
    if (fs.existsSync(prismaBin) || fs.existsSync(prismaBin + '.cmd')) {
      await runCommand('node', [prismaBin, 'migrate', 'dev', '--name', 'init']);
    } else {
      await runCommand('npx.cmd', ['prisma', 'migrate', 'dev', '--name', 'init']);
    }
    
    console.log('\nStep 4: Seeding database...');
    await runCommand('npx.cmd', ['tsx', 'prisma/seed.ts']);
    
    console.log('\n✅ Setup completed successfully!');
    console.log('\n========================================');
    console.log('READY TO START');
    console.log('========================================');
    console.log('\nTo start the backend server:');
    console.log('1. Open Command Prompt (not PowerShell)');
    console.log('2. Navigate to this directory:');
    console.log('   cd "C:\\Users\\Pc\\Desktop\\my project\\cybersecurity-backend"');
    console.log('3. Run: npm run dev');
    console.log('\nTo start the frontend:');
    console.log('1. Open another Command Prompt');
    console.log('2. Navigate to:');
    console.log('   cd "C:\\Users\\Pc\\Desktop\\my project\\portfolio-website"');
    console.log('3. Run: npm run dev');
    console.log('\nAccess URLs:');
    console.log('- Backend: http://localhost:5000');
    console.log('- Frontend: http://localhost:3000');
    console.log('- Admin login: Use credentials from .env file');
    console.log('\n========================================\n');
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\nAlternative setup method:');
    console.log('1. Open Command Prompt (Win + R, type "cmd", press Enter)');
    console.log('2. Run these commands one by one:');
    console.log('   cd "C:\\Users\\Pc\\Desktop\\my project\\cybersecurity-backend"');
    console.log('   npx prisma generate');
    console.log('   npx prisma migrate dev --name init');
    console.log('   npx tsx prisma/seed.ts');
    console.log('   npm run dev');
    process.exit(1);
  }
}

setup();
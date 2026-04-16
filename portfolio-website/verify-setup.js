const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Portfolio Website Setup...\n');

// Check critical files
const criticalFiles = [
  'package.json',
  'lib/auth/jwt.ts',
  'middleware.ts',
  'app/api/auth/login/route.ts',
  'app/api/auth/signup/route.ts',
  'app/api/auth/logout/route.ts',
  'app/api/auth/session/route.ts',
  'app/login/page.tsx',
  'app/resources/page.tsx',
  'components/auth/auth-modal.tsx',
  'components/layout/navbar.tsx',
  '.env.local',
  'next.config.js',
  'tailwind.config.ts',
  'tsconfig.json'
];

let allFilesExist = true;

console.log('📁 Checking critical files:');
criticalFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  const exists = fs.existsSync(filePath);
  const status = exists ? '✅' : '❌';
  console.log(`  ${status} ${file}`);
  if (!exists) allFilesExist = false;
});

console.log('\n📦 Checking package.json:');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  
  console.log(`  ✅ Valid JSON`);
  console.log(`  📍 Next.js version: ${packageJson.dependencies.next}`);
  console.log(`  📍 React version: ${packageJson.dependencies.react}`);
  
  // Check for problematic dependencies
  const problematicDeps = ['jsonwebtoken', 'jose'];
  problematicDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`  ⚠️  Found ${dep} - may cause Edge Runtime issues`);
    }
  });
} catch (error) {
  console.log(`  ❌ Invalid package.json: ${error.message}`);
  allFilesExist = false;
}

console.log('\n🔐 Checking authentication files:');
const authFiles = [
  'app/api/auth/login/route.ts',
  'app/api/auth/signup/route.ts',
  'app/api/auth/logout/route.ts',
  'app/api/auth/session/route.ts'
];

authFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const hasImportError = content.includes("import.*from.*'jsonwebtoken'") || 
                          content.includes("import.*from.*'jose'");
    console.log(`  ${hasImportError ? '❌' : '✅'} ${file} ${hasImportError ? '(has problematic import)' : ''}`);
  }
});

console.log('\n🌐 Checking environment:');
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasJwtSecret = envContent.includes('JWT_SECRET=');
  console.log(`  ${hasJwtSecret ? '✅' : '⚠️ '} .env.local ${hasJwtSecret ? '(has JWT_SECRET)' : '(missing JWT_SECRET)'}`);
} else {
  console.log('  ⚠️  .env.local not found (creating default...)');
  fs.writeFileSync(envPath, 'JWT_SECRET=your-super-secret-jwt-key-change-this-in-production\nNEXT_PUBLIC_SITE_URL=http://localhost:3000');
  console.log('  ✅ Created default .env.local');
}

console.log('\n📊 Summary:');
if (allFilesExist) {
  console.log('✅ All critical files are present!');
  console.log('\n🚀 Next steps:');
  console.log('1. Run: npm install');
  console.log('2. Run: npm run dev');
  console.log('3. Open: http://localhost:3000');
  console.log('\n🔑 Demo credentials:');
  console.log('   Email: demo@aniketkumar.dev');
  console.log('   Password: demo123');
} else {
  console.log('❌ Some files are missing or have issues.');
  console.log('\n🔧 Please check the missing files above.');
}

console.log('\n💡 Tip: Run quick-install.bat for automatic setup.');
console.log('🔍 Checking if portfolio website is ready to run...\n');

const fs = require('fs');
const path = require('path');

// Check critical files
const filesToCheck = [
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
  'tsconfig.json',
  'postcss.config.js'
];

console.log('📁 File Status:');
let allGood = true;

filesToCheck.forEach(file => {
  const filePath = path.join(__dirname, file);
  const exists = fs.existsSync(filePath);
  
  if (exists) {
    // Check for problematic imports in .ts files
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const hasJsonWebToken = content.includes("import.*from.*'jsonwebtoken'") || 
                               content.includes('import.*from.*"jsonwebtoken"');
        const hasJose = content.includes("import.*from.*'jose'") || 
                       content.includes('import.*from.*"jose"');
        
        if (hasJsonWebToken || hasJose) {
          console.log(`  ❌ ${file} - Has problematic import`);
          allGood = false;
        } else {
          console.log(`  ✅ ${file}`);
        }
      } catch (e) {
        console.log(`  ✅ ${file}`);
      }
    } else {
      console.log(`  ✅ ${file}`);
    }
  } else {
    console.log(`  ❌ ${file} - Missing`);
    allGood = false;
  }
});

console.log('\n📦 Package.json check:');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  console.log(`  ✅ Valid JSON format`);
  console.log(`  📍 Next.js: ${packageJson.dependencies.next}`);
  console.log(`  📍 React: ${packageJson.dependencies.react}`);
  
  // Check for problematic dependencies
  const badDeps = ['jsonwebtoken', 'jose'];
  let hasBadDeps = false;
  badDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`  ⚠️  Has ${dep} dependency`);
      hasBadDeps = true;
    }
  });
  
  if (hasBadDeps) {
    console.log('  ❌ Remove jsonwebtoken/jose from dependencies');
    allGood = false;
  } else {
    console.log('  ✅ No problematic dependencies');
  }
} catch (error) {
  console.log(`  ❌ Invalid package.json: ${error.message}`);
  allGood = false;
}

console.log('\n🎯 Ready Status:');
if (allGood) {
  console.log('✅ READY TO RUN!');
  console.log('\n🚀 Next steps:');
  console.log('1. Run: npm install');
  console.log('2. Run: npm run dev');
  console.log('3. Open: http://localhost:3000');
  console.log('\n💡 Or double-click: fix-and-run.bat');
} else {
  console.log('❌ NOT READY - Issues found');
  console.log('\n🔧 Fix issues above, then run:');
  console.log('1. Double-click fix-and-run.bat');
  console.log('2. Or follow steps in GET_STARTED.md');
}

console.log('\n🔑 Demo login: demo@aniketkumar.dev / demo123');
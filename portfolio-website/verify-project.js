// Simple verification script to check project structure
const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying portfolio website project structure...\n');

const requiredFiles = [
  'package.json',
  'tsconfig.json',
  'next.config.js',
  'tailwind.config.ts',
  'postcss.config.js',
  'app/layout.tsx',
  'app/page.tsx',
  'app/globals.css',
  'components/layout/navbar.tsx',
  'components/layout/footer.tsx',
  'components/sections/hero-section.tsx',
  'components/sections/about-section.tsx',
  'components/sections/projects-section.tsx',
  'components/sections/contact-section.tsx',
  'components/ui/button.tsx',
  'lib/utils.ts',
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allFilesExist) {
  console.log('🎉 All required files are present!');
  console.log('\nNext steps:');
  console.log('1. Install dependencies: npm install');
  console.log('2. Start dev server: npm run dev');
  console.log('3. Open http://localhost:3000');
} else {
  console.log('⚠️  Some files are missing. Please check the project structure.');
}

console.log('\nProject structure check complete.');
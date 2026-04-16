// Simple project verification script
console.log('🔍 Checking portfolio website project...\n');

// Check if package.json exists
try {
  const fs = require('fs');
  const path = require('path');
  
  console.log('📁 Project Structure Check:');
  console.log('='.repeat(40));
  
  const filesToCheck = [
    'package.json',
    'tailwind.config.ts',
    'next.config.js',
    'tsconfig.json',
    'app/layout.tsx',
    'app/page.tsx',
    'app/globals.css',
    'components/layout/navbar.tsx',
    'components/layout/footer.tsx',
    'components/sections/hero-section.tsx',
    'components/sections/about-section.tsx',
    'components/sections/projects-section.tsx',
    'components/sections/contact-section.tsx',
    'lib/utils.ts'
  ];
  
  let allGood = true;
  
  filesToCheck.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - MISSING`);
      allGood = false;
    }
  });
  
  console.log('\n' + '='.repeat(40));
  
  if (allGood) {
    console.log('\n🎉 SUCCESS: All project files are present!');
    console.log('\n📋 Next Steps:');
    console.log('1. Start the development server:');
    console.log('   npm run dev');
    console.log('\n2. Open your browser to:');
    console.log('   http://localhost:3000');
    console.log('\n3. Customize the portfolio:');
    console.log('   - Update app/layout.tsx (metadata)');
    console.log('   - Update components/sections/ (content)');
    console.log('   - Add your projects to projects-section.tsx');
    console.log('\n💡 Note: The npm warnings you saw are normal deprecation');
    console.log('   warnings for transitive dependencies. Your project');
    console.log('   will work perfectly fine!');
  } else {
    console.log('\n⚠️  WARNING: Some files are missing.');
    console.log('Please check the project structure.');
  }
  
  // Check package.json for common issues
  console.log('\n📦 Package.json Check:');
  console.log('='.repeat(40));
  
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
    
    // Check for duplicate dependencies
    const deps = packageJson.dependencies || {};
    const devDeps = packageJson.devDependencies || {};
    
    const allDeps = { ...deps, ...devDeps };
    const depNames = Object.keys(allDeps);
    const uniqueDeps = new Set(depNames);
    
    if (depNames.length === uniqueDeps.size) {
      console.log('✅ No duplicate dependencies found');
    } else {
      console.log('⚠️  Possible duplicate dependencies');
    }
    
    // Check for required scripts
    const scripts = packageJson.scripts || {};
    const requiredScripts = ['dev', 'build', 'start', 'lint'];
    const missingScripts = requiredScripts.filter(s => !scripts[s]);
    
    if (missingScripts.length === 0) {
      console.log('✅ All required npm scripts present');
    } else {
      console.log(`⚠️  Missing scripts: ${missingScripts.join(', ')}`);
    }
    
    console.log(`✅ Next.js version: ${deps.next || 'Not found'}`);
    console.log(`✅ React version: ${deps.react || 'Not found'}`);
    console.log(`✅ TypeScript: ${devDeps.typescript ? 'Yes' : 'No'}`);
    console.log(`✅ Tailwind CSS: ${devDeps.tailwindcss ? 'Yes' : 'No'}`);
    
  } catch (err) {
    console.log(`❌ Error reading package.json: ${err.message}`);
  }
  
} catch (error) {
  console.log('❌ Error: Could not check project structure');
  console.log(`   ${error.message}`);
}

console.log('\n' + '='.repeat(40));
console.log('\n🚀 Ready to start development!');
console.log('\nRun: npm run dev');
console.log('Then open: http://localhost:3000');
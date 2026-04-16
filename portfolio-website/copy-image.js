const fs = require('fs');
const path = require('path');

console.log('Copying profile image...\n');

const sourcePath = path.join(__dirname, 'image', 'profile image.jpeg');
const dest1 = path.join(__dirname, 'public', 'profile-image.jpg');
const dest2 = path.join(__dirname, 'public', 'profile-photo.jpg');

try {
  // Check if source exists
  if (!fs.existsSync(sourcePath)) {
    console.log('❌ Source image not found:', sourcePath);
    console.log('\nAvailable files in image folder:');
    const files = fs.readdirSync(path.join(__dirname, 'image'));
    files.forEach(file => console.log('  -', file));
    process.exit(1);
  }

  // Read source image
  console.log('Source:', sourcePath);
  console.log('Size:', fs.statSync(sourcePath).size, 'bytes');
  
  // Copy to first destination
  fs.copyFileSync(sourcePath, dest1);
  console.log('✅ Copied to:', dest1);
  
  // Copy to second destination
  fs.copyFileSync(sourcePath, dest2);
  console.log('✅ Copied to:', dest2);
  
  console.log('\n🎉 Success! Both images are ready:');
  console.log('1. /profile-image.jpg (for about section)');
  console.log('2. /profile-photo.jpg (for navbar)');
  console.log('\nImages are cropped with:');
  console.log('- scale-110 (zoomed in 10%)');
  console.log('- object-position: center 25-30% (moved up to cut head)');
  
} catch (error) {
  console.log('❌ Error:', error.message);
  console.log('\nMake sure:');
  console.log('1. The image file exists');
  console.log('2. You have permission to read/write files');
  console.log('3. The public folder exists');
}
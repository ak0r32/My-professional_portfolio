// Clean server starter
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Cybersecurity Backend...');
console.log('========================================');

// Check if .env exists
if (!fs.existsSync('.env')) {
  console.error('❌ .env file not found!');
  console.log('Creating .env from .env.example...');
  
  if (fs.existsSync('.env.example')) {
    fs.copyFileSync('.env.example', '.env');
    console.log('✅ Created .env file');
  } else {
    console.error('❌ .env.example also not found!');
    process.exit(1);
  }
}

// Read .env to get port
const envContent = fs.readFileSync('.env', 'utf8');
const portMatch = envContent.match(/PORT=(\d+)/);
const port = portMatch ? portMatch[1] : '5004';

console.log(`📡 Using port: ${port}`);
console.log(`📁 Environment: development`);
console.log('========================================\n');

// Start the server
console.log('Starting server process...');
const serverProcess = spawn('node', [
  'node_modules/tsx/dist/cli.mjs',
  'src/server.ts'
], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    PORT: port, // Override port from command line
  }
});

serverProcess.on('error', (error) => {
  console.error('❌ Failed to start server:', error.message);
  console.log('\nTroubleshooting steps:');
  console.log('1. Check if port', port, 'is already in use');
  console.log('2. Make sure all dependencies are installed: npm install');
  console.log('3. Check for TypeScript errors');
  process.exit(1);
});

serverProcess.on('exit', (code) => {
  console.log(`\nServer process exited with code ${code}`);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping server...');
  serverProcess.kill('SIGINT');
  process.exit(0);
});